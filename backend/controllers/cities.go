package controllers

import (
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func CreateCity(c *gin.Context) {
	var city models.City

	if err := c.ShouldBindJSON(&city); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var state models.State
	if err := models.DB.First(&state, city.StateID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid StateID: State does not exist"})
		return
	}

	if err := models.DB.Create(&city).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create city"})
		return
	}

	c.JSON(http.StatusCreated, city)
}

func GetCities(c *gin.Context) {
	var cities []models.City

	if err := models.DB.Find(&cities).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve cities"})
		return
	}

	c.JSON(http.StatusOK, cities)
}

func GetCityByID(c *gin.Context) {
	id := c.Param("id")
	var city models.City

	if err := models.DB.First(&city, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "City not found"})
		return
	}

	c.JSON(http.StatusOK, city)
}

func UpdateCity(c *gin.Context) {
	id := c.Param("id")
	var city models.City

	if err := models.DB.First(&city, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "City not found"})
		return
	}

	var input models.City
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.StateID != city.StateID {
		var state models.State
		if err := models.DB.First(&state, input.StateID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid StateID: State does not exist"})
			return
		}
	}

	city.CityName = input.CityName
	city.StateID = input.StateID

	if err := models.DB.Save(&city).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update city"})
		return
	}

	c.JSON(http.StatusOK, city)
}

func DeleteCity(c *gin.Context) {
	idParam := c.Param("id")
	cityID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid city ID"})
		return
	}

	if err := SoftDeleteCity(models.DB, uint(cityID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete city and related data"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "City deleted successfully"})
}

func RestoreCity(c *gin.Context) {
	id := c.Param("id")
	var city models.City

	if err := models.DB.Unscoped().First(&city, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "City not found"})
		return
	}

	if !city.DeletedAt.Valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "City is not deleted"})
		return
	}

	if err := models.DB.Unscoped().Model(&city).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to restore city"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "City restored successfully", "city": city})
}
