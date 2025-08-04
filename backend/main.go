package main

import (
	"backend/controllers"
	"backend/middlewares"
	"backend/models"
	"backend/utils"
	"log"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}
	models.ConnectDatabase()

	controllers.DB = models.DB
	models.SeedStatesAndCities()
	models.SeedAdmins()
	router := gin.Default()
	go utils.StartPendingBookingCleaner()
	frontendUrl := os.Getenv("FRONTEND_BASE_URL")

	router.POST("/api/payment/success", controllers.PaymentSuccessHandler)
	router.POST("/api/payment/failure", controllers.PaymentFailureHandler)

	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{frontendUrl},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	router.POST("/upload", utils.UploadImageHandler)
	router.POST("/deleteImage", utils.DeleteImageHandler)
	router.POST("/api/payment/initiate", middlewares.JWTMiddleware(), controllers.InitiatePayment)

	userRoutes := router.Group("/users")
	{
		userRoutes.POST("/register", controllers.RegisterUser)
		userRoutes.POST("/login", controllers.LoginUser)
		userRoutes.GET("/me", middlewares.JWTMiddleware(), controllers.GetProfile)
		userRoutes.PUT("/profile", middlewares.JWTMiddleware(), controllers.UpdateProfile)
	}

	router.PUT("/make-admin", middlewares.JWTMiddleware(), controllers.MakeAdmin)
	router.PUT("/remove-admin", middlewares.JWTMiddleware(), controllers.RemoveAdmin)

	cityRoutes := router.Group("/cities")
	{
		cityRoutes.POST("", controllers.CreateCity)
		cityRoutes.GET("", controllers.GetCities)
		cityRoutes.GET("/:id", controllers.GetCityByID)
		cityRoutes.PUT("/:id", controllers.UpdateCity)
		cityRoutes.DELETE("/:id", controllers.DeleteCity)
		cityRoutes.PUT("/:id/restore", controllers.RestoreCity)
	}

	stateRoutes := router.Group("/states")
	{
		stateRoutes.POST("", controllers.CreateState)
		stateRoutes.GET("", controllers.GetStates)
		stateRoutes.GET("/:id", controllers.GetStateByID)
		stateRoutes.PUT("/:id", controllers.UpdateState)
		stateRoutes.DELETE("/:id", controllers.DeleteState)
		stateRoutes.PUT("/restore/:id", controllers.RestoreState)
	}

	movieRoutes := router.Group("/movies")
	{
		movieRoutes.POST("", controllers.CreateMovie)
		movieRoutes.GET("", controllers.GetMovies)
		movieRoutes.GET("/:id", controllers.GetMovieByID)
		movieRoutes.PUT("/:id", controllers.UpdateMovie)
		movieRoutes.DELETE("/:id", controllers.DeleteMovie)
		movieRoutes.PUT("/restore/:id", controllers.RestoreMovie)
		movieRoutes.GET("/city/:city_id", controllers.GetMoviesByCity)
	}

	theatreRoutes := router.Group("/theatres")
	{
		theatreRoutes.POST("", controllers.CreateTheatre)
		theatreRoutes.GET("", controllers.GetTheatres)
		theatreRoutes.GET("/:id", controllers.GetTheatreByID)
		theatreRoutes.PUT("/:id", controllers.UpdateTheatre)
		theatreRoutes.DELETE("/:id", controllers.DeleteTheatre)
		theatreRoutes.PUT("/restore/:id", controllers.RestoreTheatre)
		theatreRoutes.GET("/city/:cityID", controllers.GetTheatreByCityID)
	}

	showRoutes := router.Group("/shows")
	{
		showRoutes.POST("", controllers.CreateShow)
		showRoutes.GET("", controllers.GetShows)
		showRoutes.GET("/:id", controllers.GetShowByID)
		showRoutes.PUT("/:id", controllers.UpdateShow)
		showRoutes.DELETE("/:id", controllers.DeleteShow)
		showRoutes.PUT("/restore/:id", controllers.RestoreShow)
		showRoutes.GET("/movie/:movieID", controllers.GetShowsByMovieID)
		showRoutes.GET("/theatre/:theatreID", controllers.GetShowsByTheatreID)
		showRoutes.GET("/filter", controllers.GetFilteredShows)
	}

	bookingRoutes := router.Group("/bookings")
	{
		bookingRoutes.POST("", controllers.CreateBooking)
		bookingRoutes.GET("", controllers.GetBookings)
		bookingRoutes.GET("/:id", controllers.GetBookingByID)
		bookingRoutes.PUT("/:id", controllers.UpdateBooking)
		bookingRoutes.DELETE("/:id", controllers.DeleteBooking)
		bookingRoutes.PUT("/restore/:id", controllers.RestoreBooking)
		bookingRoutes.GET("/show/:showID", controllers.GetBookingsByShowID)
		bookingRoutes.GET("/trns/:txnID", controllers.GetBookingByTxnID)
		bookingRoutes.GET("/user/:userID", controllers.GetBookingByUserID)
	}

	reviewRoutes := router.Group("/reviews")
	{
		reviewRoutes.POST("", middlewares.JWTMiddleware(), controllers.CreateReview)
		reviewRoutes.GET("", controllers.GetReviews)
		reviewRoutes.GET("/:id", controllers.GetReviewByID)
		reviewRoutes.PUT("/:id", controllers.UpdateReview)
		reviewRoutes.DELETE("/:id", controllers.DeleteReview)
		reviewRoutes.PUT("/restore/:id", controllers.RestoreReview)
	}

	seatRoutes := router.Group("/seatbookings")
	{
		seatRoutes.POST("", middlewares.JWTMiddleware(), controllers.CreateSeatBooking)
		seatRoutes.GET("", controllers.GetSeatBookings)
		seatRoutes.GET("/:id", controllers.GetSeatBookingByID)
		seatRoutes.PUT("/:id", controllers.UpdateSeatBooking)
		seatRoutes.DELETE("/:id", controllers.DeleteSeatBooking)
		seatRoutes.PUT("/restore/:id", controllers.RestoreSeatBooking)
		seatRoutes.GET("/show/:show_id", controllers.GetSeatBookingsByShowID)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running on port %s", port)

	if err := router.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
