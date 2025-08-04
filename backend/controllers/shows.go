package controllers

import (
	"backend/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

func CreateShow(c *gin.Context) {
	var show models.Show

	if err := c.ShouldBindJSON(&show); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	loc, _ := time.LoadLocation("Asia/Kolkata")

	show.Date = time.Date(
		show.Date.In(loc).Year(),
		show.Date.In(loc).Month(),
		show.Date.In(loc).Day(),
		0, 0, 0, 0,
		loc,
	)

	show.StartTime = show.StartTime.In(loc)
	show.EndTime = show.EndTime.In(loc)

	var movie models.Movie
	if err := models.DB.First(&movie, show.MovieID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid MovieID"})
		return
	}

	var theatre models.Theatre
	if err := models.DB.First(&theatre, show.TheatreID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid TheatreID"})
		return
	}

	if err := models.DB.Create(&show).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create show"})
		return
	}

	c.JSON(http.StatusCreated, show)
}

func GetShows(c *gin.Context) {
	var shows []models.Show

	if err := models.DB.Find(&shows).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve shows"})
		return
	}

	c.JSON(http.StatusOK, shows)
}

func GetShowByID(c *gin.Context) {
	id := c.Param("id")
	var show models.Show

	if err := models.DB.First(&show, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Show not found"})
		return
	}

	c.JSON(http.StatusOK, show)
}

func UpdateShow(c *gin.Context) {
	id := c.Param("id")
	var show models.Show

	if err := models.DB.First(&show, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Show not found"})
		return
	}

	var input models.Show
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	loc, _ := time.LoadLocation("Asia/Kolkata")

	input.Date = time.Date(
		input.Date.In(loc).Year(),
		input.Date.In(loc).Month(),
		input.Date.In(loc).Day(),
		0, 0, 0, 0,
		loc,
	)

	input.StartTime = input.StartTime.In(loc)
	input.EndTime = input.EndTime.In(loc)

	if input.MovieID != 0 && input.MovieID != show.MovieID {
		var movie models.Movie
		if err := models.DB.First(&movie, input.MovieID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid MovieID"})
			return
		}
		show.MovieID = input.MovieID
	}

	if input.TheatreID != 0 && input.TheatreID != show.TheatreID {
		var theatre models.Theatre
		if err := models.DB.First(&theatre, input.TheatreID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid TheatreID"})
			return
		}
		show.TheatreID = input.TheatreID
	}

	show.Date = input.Date
	show.StartTime = input.StartTime
	show.EndTime = input.EndTime
	show.Language = input.Language

	if err := models.DB.Save(&show).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update show"})
		return
	}

	c.JSON(http.StatusOK, show)
}

func DeleteShow(c *gin.Context) {
	idParam := c.Param("id")
	showID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid show ID"})
		return
	}

	if err := SoftDeleteShow(models.DB, uint(showID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete show and related data"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Show deleted successfully"})
}

func RestoreShow(c *gin.Context) {
	id := c.Param("id")
	var show models.Show

	if err := models.DB.Unscoped().First(&show, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Show not found"})
		return
	}

	if !show.DeletedAt.Valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Show is not deleted"})
		return
	}

	if err := models.DB.Unscoped().Model(&show).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to restore show"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Show restored successfully", "show": show})
}

func GetShowsByMovieID(c *gin.Context) {
	movieID := c.Param("movieID")
	var shows []models.Show

	if err := models.DB.Where("movie_id = ?", movieID).Find(&shows).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve shows"})
		return
	}

	c.JSON(http.StatusOK, shows)
}

func GetShowsByTheatreID(c *gin.Context) {
	theatreID := c.Param("theatreID")
	var shows []models.Show

	if err := models.DB.Where("theatre_id = ?", theatreID).Find(&shows).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve shows"})
		return
	}

	c.JSON(http.StatusOK, shows)
}

func GetFilteredShows(c *gin.Context) {
	movieID := c.Query("movieID")
	theatreID := c.Query("theatreID")
	date := c.Query("date")

	var shows []models.Show
	query := models.DB

	if movieID != "" {
		query = query.Where("movie_id = ?", movieID)
	}
	if theatreID != "" {
		query = query.Where("theatre_id = ?", theatreID)
	}
	if date != "" {
		query = query.Where("DATE(date) = ?", date)
	}

	if err := query.Order("show_id DESC").Find(&shows).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve filtered shows"})
		return
	}

	c.JSON(http.StatusOK, shows)
}
