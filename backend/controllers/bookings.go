package controllers

import (
	"backend/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

func CreateBooking(c *gin.Context) {
	var booking models.Booking
	if err := c.ShouldBindJSON(&booking); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	userID, ok := userIDInterface.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user ID"})
		return
	}
	booking.UserID = userID
	booking.BookingTime = time.Now()

	var show models.Show
	if err := models.DB.First(&show, booking.ShowID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ShowID"})
		return
	}

	if err := models.DB.Create(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create booking"})
		return
	}

	c.JSON(http.StatusCreated, booking)
}

func GetBookings(c *gin.Context) {
	var bookings []models.Booking
	if err := models.DB.Find(&bookings).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch bookings"})
		return
	}
	c.JSON(http.StatusOK, bookings)
}

func GetBookingByID(c *gin.Context) {
	id := c.Param("id")
	var booking models.Booking

	if err := models.DB.First(&booking, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Booking not found"})
		return
	}
	c.JSON(http.StatusOK, booking)
}

func UpdateBooking(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	userID, ok := userIDInterface.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user ID"})
		return
	}

	id := c.Param("id")
	var booking models.Booking

	if err := models.DB.First(&booking, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Booking not found"})
		return
	}

	if booking.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only update your own booking"})
		return
	}

	var input models.Booking
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.ShowID != 0 && input.ShowID != booking.ShowID {
		var show models.Show
		if err := models.DB.First(&show, input.ShowID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ShowID"})
			return
		}
		booking.ShowID = input.ShowID
	}

	booking.Status = input.Status
	booking.TxnID = input.TxnID
	booking.Amount = input.Amount
	booking.Seats = input.Seats

	if err := models.DB.Save(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed"})
		return
	}

	c.JSON(http.StatusOK, booking)
}

func DeleteBooking(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	userID, ok := userIDInterface.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user ID"})
		return
	}

	id := c.Param("id")
	var booking models.Booking

	if err := models.DB.First(&booking, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Booking not found"})
		return
	}

	if booking.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own booking"})
		return
	}

	if err := models.DB.Delete(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete booking"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Booking deleted"})
}

func RestoreBooking(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	userID, ok := userIDInterface.(uint)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Invalid user ID"})
		return
	}

	id := c.Param("id")
	var booking models.Booking

	if err := models.DB.Unscoped().First(&booking, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Booking not found"})
		return
	}

	if booking.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only restore your own booking"})
		return
	}

	if !booking.DeletedAt.Valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Booking is not deleted"})
		return
	}

	if err := models.DB.Unscoped().Model(&booking).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Restore failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Booking restored", "booking": booking})
}

func GetBookingsByShowID(c *gin.Context) {
	showID := c.Param("showID")
	var bookings []models.Booking

	if err := models.DB.Where("show_id = ?", showID).Find(&bookings).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch bookings for the show"})
		return
	}

	c.JSON(http.StatusOK, bookings)
}

func GetBookingByTxnID(c *gin.Context) {
	txnID := c.Param("txnID")
	var bookings []models.Booking

	if err := models.DB.Where("txn_id = ?", txnID).Find(&bookings).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, bookings)
}

func GetBookingByUserID(c *gin.Context) {
	userID := c.Param("userID")
	var bookings []models.Booking

	if err := models.DB.Where("user_id = ?", userID).Find(&bookings).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, bookings)
}
