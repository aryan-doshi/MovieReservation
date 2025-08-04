package controllers

import (
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func CreateState(c *gin.Context) {
	var state models.State

	if err := c.ShouldBindJSON(&state); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := models.DB.Create(&state).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create state"})
		return
	}

	c.JSON(http.StatusCreated, state)
}

func GetStates(c *gin.Context) {
	var states []models.State

	if err := models.DB.Find(&states).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve states"})
		return
	}

	c.JSON(http.StatusOK, states)
}

func GetStateByID(c *gin.Context) {
	id := c.Param("id")
	var state models.State

	if err := models.DB.First(&state, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "State not found"})
		return
	}

	c.JSON(http.StatusOK, state)
}

func UpdateState(c *gin.Context) {
	id := c.Param("id")
	var state models.State

	if err := models.DB.First(&state, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "State not found"})
		return
	}

	var input models.State
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	state.StateName = input.StateName

	if err := models.DB.Save(&state).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update state"})
		return
	}

	c.JSON(http.StatusOK, state)
}

func DeleteState(c *gin.Context) {
	idParam := c.Param("id")
	stateID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid state ID"})
		return
	}

	if err := SoftDeleteState(models.DB, uint(stateID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete state and related records"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "State deleted successfully"})
}

func RestoreState(c *gin.Context) {
	id := c.Param("id")
	var state models.State

	if err := models.DB.Unscoped().First(&state, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "State not found"})
		return
	}

	state.DeletedAt.Valid = false

	if err := models.DB.Unscoped().Model(&state).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to restore state"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "State restored successfully", "state": state})
}
