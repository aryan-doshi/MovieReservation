package controllers

import (
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func CreateTheatre(c *gin.Context) {
	var theatre models.Theatre

	if err := c.ShouldBindJSON(&theatre); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var city models.City
	if err := models.DB.First(&city, theatre.CityID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid CityID"})
		return
	}

	if err := models.DB.Create(&theatre).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create theatre"})
		return
	}

	c.JSON(http.StatusCreated, theatre)
}

func GetTheatres(c *gin.Context) {
	var theatres []models.Theatre

	if err := models.DB.Find(&theatres).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve theatres"})
		return
	}

	c.JSON(http.StatusOK, theatres)
}

func GetTheatreByID(c *gin.Context) {
	id := c.Param("id")
	var theatre models.Theatre

	if err := models.DB.First(&theatre, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Theatre not found"})
		return
	}

	c.JSON(http.StatusOK, theatre)
}

func UpdateTheatre(c *gin.Context) {
	id := c.Param("id")
	var theatre models.Theatre

	if err := models.DB.First(&theatre, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Theatre not found"})
		return
	}

	var input models.Theatre
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.CityID != 0 && input.CityID != theatre.CityID {
		var city models.City
		if err := models.DB.First(&city, input.CityID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid CityID"})
			return
		}
		theatre.CityID = input.CityID
	}

	theatre.TheatreName = input.TheatreName
	theatre.TheatreLocation = input.TheatreLocation
	theatre.TotalSeats = input.TotalSeats
	theatre.TheatreLogo = input.TheatreLogo
	theatre.TheatreStatus = input.TheatreStatus

	if err := models.DB.Save(&theatre).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update theatre"})
		return
	}

	c.JSON(http.StatusOK, theatre)
}

func DeleteTheatre(c *gin.Context) {
	idParam := c.Param("id")
	theatreID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid theatre ID"})
		return
	}

	if err := SoftDeleteTheatre(models.DB, uint(theatreID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete theatre and related records"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Theatre deleted successfully"})
}

func RestoreTheatre(c *gin.Context) {
	id := c.Param("id")
	var theatre models.Theatre

	if err := models.DB.Unscoped().First(&theatre, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Theatre not found"})
		return
	}

	if !theatre.DeletedAt.Valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Theatre is not deleted"})
		return
	}

	if err := models.DB.Unscoped().Model(&theatre).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to restore theatre"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Theatre restored successfully", "theatre": theatre})
}

func GetTheatreByCityID(c *gin.Context) {
	cityID := c.Param("cityID")
	var theatres []models.Theatre

	if err := models.DB.Where("city_id = ?", cityID).Find(&theatres).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, theatres)
}
