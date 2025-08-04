package models

import (
	"time"

	"github.com/lib/pq"
	"gorm.io/gorm"
)

type State struct {
	StateID   uint           `gorm:"column:state_id;primaryKey;autoIncrement" json:"state_id"`
	StateName string         `gorm:"column:state_name" json:"state_name"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type City struct {
	CityID   uint   `gorm:"column:city_id;primaryKey;autoIncrement" json:"city_id"`
	CityName string `gorm:"column:city_name" json:"city_name"`
	StateID  uint   `gorm:"column:state_id;not null" json:"state_id"`

	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type Movie struct {
	MovieID          uint           `gorm:"column:movie_id;primaryKey;autoIncrement" json:"movie_id"`
	MovieName        string         `gorm:"column:movie_name;type:varchar(255);not null" json:"movie_name"`
	MovieDescription string         `gorm:"column:movie_description;type:text" json:"movie_description"`
	Duration         int            `gorm:"column:duration" json:"duration"`
	IntervalTime     int            `gorm:"column:interval_time" json:"interval_time"`
	Pricing          int            `gorm:"column:pricing" json:"pricing"`
	MovieLanguages   pq.StringArray `gorm:"column:movie_languages;type:text[]" json:"movie_languages"`
	MovieGenres      pq.StringArray `gorm:"column:movie_genres;type:text[]" json:"movie_genres"`
	PosterURL        string         `gorm:"column:poster_url;type:text" json:"poster_url"`
	StartDate        time.Time      `gorm:"column:start_date" json:"start_date"`
	EndDate          time.Time      `gorm:"column:end_date" json:"end_date"`
	AverageRating    float64        `gorm:"column:average_rating;type:decimal(3,2);default:0" json:"average_rating"`
	CreatedAt        time.Time      `json:"created_at"`
	UpdatedAt        time.Time      `json:"updated_at"`
	DeletedAt        gorm.DeletedAt `gorm:"index" json:"-"`
}

type Theatre struct {
	TheatreID       uint           `gorm:"column:theatre_id;primaryKey;autoIncrement" json:"theatre_id"`
	TheatreName     string         `gorm:"column:theatre_name;type:varchar(100);not null" json:"theatre_name"`
	TheatreLocation string         `gorm:"column:theatre_location;type:varchar(255)" json:"theatre_location"`
	TotalSeats      int            `gorm:"column:total_seats" json:"total_seats"`
	TheatreLogo     string         `gorm:"column:theatre_logo;type:text" json:"theatre_logo"`
	TheatreStatus   bool           `gorm:"column:theatre_status;default:true" json:"theatre_status"`
	CityID          uint           `gorm:"column:city_id;not null" json:"city_id"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"-"`
}

type Show struct {
	ShowID    uint           `gorm:"column:show_id;primaryKey;autoIncrement" json:"show_id"`
	MovieID   uint           `gorm:"column:movie_id;not null" json:"movie_id"`
	TheatreID uint           `gorm:"column:theatre_id;not null" json:"theatre_id"`
	Date      time.Time      `gorm:"column:date;type:date" json:"date"`
	StartTime time.Time      `gorm:"column:start_time;type:time" json:"start_time"`
	EndTime   time.Time      `gorm:"column:end_time;type:time" json:"end_time"`
	Language  string         `gorm:"column:language;type:varchar(50)" json:"language"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type User struct {
	UserID    uint           `gorm:"column:user_id;primaryKey;autoIncrement" json:"user_id"`
	Name      string         `gorm:"column:name;type:varchar(100);not null" json:"name"`
	Email     string         `gorm:"column:email;type:varchar(100);uniqueIndex;not null" json:"email" binding:"required,email"`
	Password  string         `gorm:"column:password;type:varchar(255);not null" json:"password" binding:"required,min=6"`
	IsAdmin   bool           `gorm:"column:is_admin;default:false" json:"is_admin"`
	Phone     string         `gorm:"column:phone;type:varchar(50)" json:"phone"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type Booking struct {
	BookingID   uint           `gorm:"column:booking_id;primaryKey;autoIncrement" json:"booking_id"`
	UserID      uint           `gorm:"column:user_id;not null" json:"user_id"`
	ShowID      uint           `gorm:"column:show_id;not null" json:"show_id"`
	TxnID       string         `gorm:"column:txn_id;type:varchar(100);not null" json:"txn_id"`
	Amount      float64        `gorm:"column:amount;type:decimal(10,2);not null" json:"amount"`
	Status      string         `gorm:"column:status;type:varchar(50);default:'pending'" json:"status"`
	Seats       pq.StringArray `gorm:"column:seats;type:text[]" json:"seats"`
	BookingTime time.Time      `gorm:"column:booking_time;type:timestamp;not null" json:"booking_time"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type Review struct {
	ReviewID  uint           `gorm:"column:review_id;primaryKey;autoIncrement" json:"review_id"`
	UserID    uint           `gorm:"column:user_id;not null" json:"user_id"`
	MovieID   uint           `gorm:"column:movie_id;not null" json:"movie_id"`
	Rating    int            `gorm:"column:rating;check:rating >= 1 AND rating <= 5" json:"rating"`
	Review    string         `gorm:"column:review;type:text" json:"review"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type SeatBooking struct {
	SeatID     uint           `gorm:"column:seat_id;primaryKey;autoIncrement" json:"seat_id"`
	ShowID     uint           `gorm:"column:show_id;not null" json:"show_id"`
	UserID     uint           `gorm:"column:user_id;not null" json:"user_id"`
	SeatNumber string         `gorm:"column:seat_number;type:varchar(10);not null" json:"seat_number"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}
