package controllers

import (
	"backend/models"
	"crypto/sha512"
	"encoding/hex"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type PaymentRequest struct {
	Amount float64 `json:"amount"`
	ShowID int     `json:"show_id"`
	Seats  string  `json:"seats"`
}

func GenerateTransactionID() string {
	rand.Seed(time.Now().UnixNano())
	return fmt.Sprintf("TXN%v", rand.Intn(100000000))
}

func GenerateHash(data string) string {
	hash := sha512.New()
	hash.Write([]byte(data))
	return hex.EncodeToString(hash.Sum(nil))
}

func InitiatePayment(c *gin.Context) {
	userRaw, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}
	userID, ok := userRaw.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user ID type"})
		return
	}

	var user models.User
	if err := models.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	var request PaymentRequest
	if err := c.BindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
		return
	}

	merchantKey := os.Getenv("PAYU_MERCHANT_KEY")
	merchantSalt := os.Getenv("PAYU_MERCHANT_SALT")
	payuBaseURL := os.Getenv("PAYU_BASE_URL")
	baseURL := os.Getenv("BASE_URL")

	if merchantKey == "" || merchantSalt == "" || payuBaseURL == "" || baseURL == "" {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "PayU configuration missing"})
		return
	}

	transactionID := GenerateTransactionID()
	amountStr := fmt.Sprintf("%.2f", request.Amount)
	productInfo := "MovieTickets"
	name := user.Name
	email := user.Email

	successURL := fmt.Sprintf("%s/api/payment/success", baseURL)
	failureURL := fmt.Sprintf("%s/api/payment/failure", baseURL)

	hashString := fmt.Sprintf("%s|%s|%s|%s|%s|%s|||||||||||%s",
		merchantKey, transactionID, amountStr, productInfo, name, email, merchantSalt)
	hash := GenerateHash(hashString)

	seatsArray := strings.Split(request.Seats, ",")

	booking := models.Booking{
		UserID:      userID,
		TxnID:       transactionID,
		Amount:      request.Amount,
		Status:      "pending",
		Seats:       seatsArray,
		ShowID:      uint(request.ShowID),
		BookingTime: time.Now(),
	}

	if err := models.DB.Create(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create booking"})
		return
	}

	payuForm := fmt.Sprintf(`
		<form id="payuForm" method="post" action="%s/_payment">
			<input type="hidden" name="key" value="%s" />
			<input type="hidden" name="txnid" value="%s" />
			<input type="hidden" name="amount" value="%s" />
			<input type="hidden" name="productinfo" value="%s" />
			<input type="hidden" name="firstname" value="%s" />
			<input type="hidden" name="email" value="%s" />
			<input type="hidden" name="surl" value="%s" />
			<input type="hidden" name="furl" value="%s" />
			<input type="hidden" name="hash" value="%s" />
		</form>
		<script type="text/javascript">
			document.getElementById("payuForm").submit();
		</script>
	`, payuBaseURL, merchantKey, transactionID, amountStr, productInfo, name, email, successURL, failureURL, hash)

	c.Data(http.StatusOK, "text/html; charset=utf-8", []byte(payuForm))
}

func PaymentSuccessHandler(c *gin.Context) {
	if err := c.Request.ParseForm(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid form data"})
		return
	}

	params := map[string]string{}
	for k, v := range c.Request.PostForm {
		if len(v) > 0 {
			params[k] = v[0]
		}
	}

	log.Println("Payment Success Params:", params)

	txnID := params["txnid"]
	postedHash := params["hash"]
	status := params["status"]
	email := params["email"]
	amount := params["amount"]
	productInfo := params["productinfo"]
	name := params["firstname"]

	merchantSalt := os.Getenv("PAYU_MERCHANT_SALT")
	merchantKey := os.Getenv("PAYU_MERCHANT_KEY")

	hashParts := []string{
		merchantSalt,
		status,
		"", "", "", "", "", "", "", "", "", "",
		email,
		name,
		productInfo,
		amount,
		txnID,
		merchantKey,
	}
	hashString := strings.Join(hashParts, "|")
	computedHash := GenerateHash(hashString)

	if computedHash != postedHash {
		log.Printf("Hash mismatch: computed=%s, posted=%s", computedHash, postedHash)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hash from PayU"})
		return
	}

	frontendBaseURL := os.Getenv("FRONTEND_BASE_URL")
	if frontendBaseURL == "" {
		log.Fatal("FRONTEND_BASE_URL is not set")
	}

	err := models.DB.Transaction(func(tx *gorm.DB) error {
		var booking models.Booking
		if err := tx.Where("txn_id = ?", txnID).First(&booking).Error; err != nil {
			return err
		}

		if booking.Status == "failed" {
			return fmt.Errorf("booking already marked as failed")
		}

		var existingBookings []models.Booking
		if err := tx.
			Where("show_id = ? AND status IN ? AND booking_id < ?", booking.ShowID, []string{"pending", "success"}, booking.BookingID).
			Find(&existingBookings).Error; err != nil {
			return err
		}

		takenSeats := make(map[string]bool)
		for _, b := range existingBookings {
			if b.TxnID == txnID {
				continue
			}
			for _, s := range b.Seats {
				takenSeats[s] = true
			}
		}

		for _, s := range booking.Seats {
			if takenSeats[s] {
				return fmt.Errorf("seat %s already booked", s)
			}
		}

		if err := tx.Model(&models.Booking{}).
			Where("txn_id = ?", txnID).
			Update("status", "success").Error; err != nil {
			return err
		}

		for _, seat := range booking.Seats {
			seatBooking := models.SeatBooking{
				ShowID:     booking.ShowID,
				UserID:     booking.UserID,
				SeatNumber: seat,
				CreatedAt:  time.Now(),
				UpdatedAt:  time.Now(),
			}
			if err := tx.Create(&seatBooking).Error; err != nil {
				return err
			}
		}
		return nil
	})

	if err != nil {
		log.Printf("Transaction error: %v", err)

		models.DB.Model(&models.Booking{}).
			Where("txn_id = ?", txnID).
			Update("status", "failed")

		c.Redirect(http.StatusFound, frontendBaseURL+"/payment-failure")
		return
	}

	c.Redirect(http.StatusFound, fmt.Sprintf("%s/payment-success?txnid=%s", frontendBaseURL, txnID))
}

func PaymentFailureHandler(c *gin.Context) {
	if err := c.Request.ParseForm(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid form data"})
		return
	}

	params := map[string]string{}
	for k, v := range c.Request.PostForm {
		if len(v) > 0 {
			params[k] = v[0]
		}
	}

	log.Println("Payment Failure Params:", params)

	txnID := params["txnid"]

	if err := models.DB.Model(&models.Booking{}).
		Where("txn_id = ?", txnID).
		Update("status", "failed").Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update booking"})
		return
	}

	frontendBaseURL := os.Getenv("FRONTEND_BASE_URL")
	if frontendBaseURL == "" {
		log.Fatal("FRONTEND_BASE_URL is not set")
	}

	c.Redirect(http.StatusFound, frontendBaseURL+"/payment-failure")
}
