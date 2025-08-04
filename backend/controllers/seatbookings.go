package controllers

import (
	"backend/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CreateSeatBooking(c *gin.Context) {
	var seat models.SeatBooking
	if err := c.ShouldBindJSON(&seat); err != nil {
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
	seat.UserID = userID

	var show models.Show
	if err := models.DB.First(&show, seat.ShowID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ShowID"})
		return
	}

	if err := models.DB.Create(&seat).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Create failed"})
		return
	}
	c.JSON(http.StatusCreated, seat)
}

func GetSeatBookings(c *gin.Context) {
	var seats []models.SeatBooking
	if err := models.DB.Find(&seats).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Fetch failed"})
		return
	}
	c.JSON(http.StatusOK, seats)
}

func GetSeatBookingByID(c *gin.Context) {
	id := c.Param("id")
	var seat models.SeatBooking

	if err := models.DB.First(&seat, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Seat not found"})
		return
	}
	c.JSON(http.StatusOK, seat)
}

func UpdateSeatBooking(c *gin.Context) {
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
	var seat models.SeatBooking

	if err := models.DB.First(&seat, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Seat not found"})
		return
	}

	if seat.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only update your own seat booking"})
		return
	}

	var input models.SeatBooking
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.ShowID != 0 {
		var show models.Show
		if err := models.DB.First(&show, input.ShowID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ShowID"})
			return
		}
		seat.ShowID = input.ShowID
	}

	seat.SeatNumber = input.SeatNumber

	if err := models.DB.Save(&seat).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed"})
		return
	}
	c.JSON(http.StatusOK, seat)
}

func DeleteSeatBooking(c *gin.Context) {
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
	var seat models.SeatBooking

	if err := models.DB.First(&seat, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Seat not found"})
		return
	}

	if seat.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own seat booking"})
		return
	}

	if err := models.DB.Delete(&seat).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Delete failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Seat deleted"})
}

func RestoreSeatBooking(c *gin.Context) {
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
	var seat models.SeatBooking

	if err := models.DB.Unscoped().First(&seat, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Seat not found"})
		return
	}

	if seat.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only restore your own seat booking"})
		return
	}

	if !seat.DeletedAt.Valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Seat is not deleted"})
		return
	}

	if err := models.DB.Unscoped().Model(&seat).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Restore failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Seat restored", "seat": seat})
}

func GetSeatBookingsByShowID(c *gin.Context) {
	showID := c.Param("show_id")
	var seats []models.SeatBooking

	if err := models.DB.Where("show_id = ?", showID).Find(&seats).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Fetch failed"})
		return
	}

	c.JSON(http.StatusOK, seats)
}
