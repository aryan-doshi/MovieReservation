package utils

import (
	"backend/models"
	"log"
	"time"
)

func StartPendingBookingCleaner() {
	ticker := time.NewTicker(1 * time.Second)
	for range ticker.C {
		cutoff := time.Now().Add(-1 * 10 * time.Minute)
		result := models.DB.Model(&models.Booking{}).
			Where("status = ? AND booking_time < ?", "pending", cutoff).
			Update("status", "failed")

		if result.Error != nil {
			log.Printf("Error updating expired bookings: %v", result.Error)
		} else if result.RowsAffected > 0 {
			log.Printf("Updated %d pending bookings to failed", result.RowsAffected)
		}
	}
}
