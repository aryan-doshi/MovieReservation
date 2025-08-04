package controllers

import (
	"backend/models"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

func CreateMovie(c *gin.Context) {
	var movie models.Movie

	if err := c.ShouldBindJSON(&movie); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := models.DB.Create(&movie).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create movie"})
		return
	}

	c.JSON(http.StatusCreated, movie)
}

func GetMovies(c *gin.Context) {
	var movies []models.Movie

	if err := models.DB.Find(&movies).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve movies"})
		return
	}

	c.JSON(http.StatusOK, movies)
}

func GetMovieByID(c *gin.Context) {
	id := c.Param("id")
	var movie models.Movie

	if err := models.DB.First(&movie, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Movie not found"})
		return
	}

	c.JSON(http.StatusOK, movie)
}

func UpdateMovie(c *gin.Context) {
	id := c.Param("id")
	var movie models.Movie

	if err := models.DB.First(&movie, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Movie not found"})
		return
	}

	var input models.Movie
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	movie.MovieName = input.MovieName
	movie.MovieDescription = input.MovieDescription
	movie.Duration = input.Duration
	movie.MovieLanguages = input.MovieLanguages
	movie.MovieGenres = input.MovieGenres
	movie.PosterURL = input.PosterURL
	movie.StartDate = input.StartDate
	movie.EndDate = input.EndDate
	movie.AverageRating = input.AverageRating
	movie.IntervalTime = input.IntervalTime
	movie.Pricing = input.Pricing

	if err := models.DB.Save(&movie).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update movie"})
		return
	}

	c.JSON(http.StatusOK, movie)
}

func DeleteMovie(c *gin.Context) {
	idParam := c.Param("id")
	movieID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid movie ID"})
		return
	}

	if err := SoftDeleteMovie(models.DB, uint(movieID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete movie and related records"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Movie deleted successfully"})
}

func RestoreMovie(c *gin.Context) {
	id := c.Param("id")
	var movie models.Movie

	if err := models.DB.Unscoped().First(&movie, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Movie not found"})
		return
	}

	if !movie.DeletedAt.Valid {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Movie is not deleted"})
		return
	}

	if err := models.DB.Unscoped().Model(&movie).Update("deleted_at", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to restore movie"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Movie restored successfully", "movie": movie})
}

func GetMoviesByCity(c *gin.Context) {
	cityIDParam := c.Param("city_id")
	cityID, err := strconv.ParseUint(cityIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid city ID"})
		return
	}

	var movies []models.Movie

	currentTime := time.Now()

	err = models.DB.
		Model(&models.Movie{}).
		Joins("JOIN shows ON shows.movie_id = movies.movie_id").
		Joins("JOIN theatres ON shows.theatre_id = theatres.theatre_id").
		Where("theatres.city_id = ?", cityID).
		Where("movies.deleted_at IS NULL AND shows.deleted_at IS NULL AND theatres.deleted_at IS NULL").
		Where("movies.end_date >= ?", currentTime).
		Where("shows.start_time >= ?", currentTime).
		Where("shows.start_time BETWEEN movies.start_date AND movies.end_date").
		Where("theatres.theatre_status IS TRUE").
		Distinct().
		Find(&movies).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch movies for the city"})
		return
	}

	c.JSON(http.StatusOK, movies)
}
