package controllers

import (
	"backend/models"
	"errors"

	"gorm.io/gorm"
)

func SoftDeleteUser(db *gorm.DB, userID uint) error {
	var user models.User
	if err := db.Unscoped().First(&user, userID).Error; err != nil {
		return err
	}
	if user.DeletedAt.Valid {
		return errors.New("user already soft deleted")
	}

	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("user_id = ?", userID).Delete(&models.Booking{}).Error; err != nil {
			return err
		}
		if err := tx.Where("user_id = ?", userID).Delete(&models.SeatBooking{}).Error; err != nil {
			return err
		}
		if err := tx.Where("user_id = ?", userID).Delete(&models.Review{}).Error; err != nil {
			return err
		}
		if err := tx.Where("user_id = ?", userID).Delete(&models.User{}).Error; err != nil {
			return err
		}
		return nil
	})
}

func SoftDeleteMovie(db *gorm.DB, movieID uint) error {
	var movie models.Movie
	if err := db.Unscoped().First(&movie, movieID).Error; err != nil {
		return err
	}
	if movie.DeletedAt.Valid {
		return errors.New("movie already soft deleted")
	}

	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("movie_id = ?", movieID).Delete(&models.Review{}).Error; err != nil {
			return err
		}
		var shows []models.Show
		if err := tx.Where("movie_id = ?", movieID).Find(&shows).Error; err != nil {
			return err
		}
		for _, show := range shows {
			if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.Booking{}).Error; err != nil {
				return err
			}
			if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.SeatBooking{}).Error; err != nil {
				return err
			}
		}
		if err := tx.Where("movie_id = ?", movieID).Delete(&models.Show{}).Error; err != nil {
			return err
		}
		if err := tx.Where("movie_id = ?", movieID).Delete(&models.Movie{}).Error; err != nil {
			return err
		}
		return nil
	})
}

func SoftDeleteState(db *gorm.DB, stateID uint) error {
	var state models.State
	if err := db.Unscoped().First(&state, stateID).Error; err != nil {
		return err
	}
	if state.DeletedAt.Valid {
		return errors.New("state already soft deleted")
	}

	return db.Transaction(func(tx *gorm.DB) error {
		var cities []models.City
		if err := tx.Where("state_id = ?", stateID).Find(&cities).Error; err != nil {
			return err
		}
		for _, city := range cities {
			var theatres []models.Theatre
			if err := tx.Where("city_id = ?", city.CityID).Find(&theatres).Error; err != nil {
				return err
			}
			for _, theatre := range theatres {
				var shows []models.Show
				if err := tx.Where("theatre_id = ?", theatre.TheatreID).Find(&shows).Error; err != nil {
					return err
				}
				for _, show := range shows {
					if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.Booking{}).Error; err != nil {
						return err
					}
					if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.SeatBooking{}).Error; err != nil {
						return err
					}
				}
				if err := tx.Where("theatre_id = ?", theatre.TheatreID).Delete(&models.Show{}).Error; err != nil {
					return err
				}
			}
			if err := tx.Where("city_id = ?", city.CityID).Delete(&models.Theatre{}).Error; err != nil {
				return err
			}
		}
		if err := tx.Where("state_id = ?", stateID).Delete(&models.City{}).Error; err != nil {
			return err
		}
		if err := tx.Where("state_id = ?", stateID).Delete(&models.State{}).Error; err != nil {
			return err
		}
		return nil
	})
}

func SoftDeleteCity(db *gorm.DB, cityID uint) error {
	var city models.City
	if err := db.Unscoped().First(&city, cityID).Error; err != nil {
		return err
	}
	if city.DeletedAt.Valid {
		return errors.New("city already soft deleted")
	}

	return db.Transaction(func(tx *gorm.DB) error {
		var theatres []models.Theatre
		if err := tx.Where("city_id = ?", cityID).Find(&theatres).Error; err != nil {
			return err
		}
		for _, theatre := range theatres {
			var shows []models.Show
			if err := tx.Where("theatre_id = ?", theatre.TheatreID).Find(&shows).Error; err != nil {
				return err
			}
			for _, show := range shows {
				if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.Booking{}).Error; err != nil {
					return err
				}
				if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.SeatBooking{}).Error; err != nil {
					return err
				}
			}
			if err := tx.Where("theatre_id = ?", theatre.TheatreID).Delete(&models.Show{}).Error; err != nil {
				return err
			}
		}
		if err := tx.Where("city_id = ?", cityID).Delete(&models.Theatre{}).Error; err != nil {
			return err
		}
		if err := tx.Where("city_id = ?", cityID).Delete(&models.City{}).Error; err != nil {
			return err
		}
		return nil
	})
}

func SoftDeleteTheatre(db *gorm.DB, theatreID uint) error {
	var theatre models.Theatre
	if err := db.Unscoped().First(&theatre, theatreID).Error; err != nil {
		return err
	}
	if theatre.DeletedAt.Valid {
		return errors.New("theatre already soft deleted")
	}

	return db.Transaction(func(tx *gorm.DB) error {
		var shows []models.Show
		if err := tx.Where("theatre_id = ?", theatreID).Find(&shows).Error; err != nil {
			return err
		}
		for _, show := range shows {
			if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.Booking{}).Error; err != nil {
				return err
			}
			if err := tx.Where("show_id = ?", show.ShowID).Delete(&models.SeatBooking{}).Error; err != nil {
				return err
			}
		}
		if err := tx.Where("theatre_id = ?", theatreID).Delete(&models.Show{}).Error; err != nil {
			return err
		}
		if err := tx.Where("theatre_id = ?", theatreID).Delete(&models.Theatre{}).Error; err != nil {
			return err
		}
		return nil
	})
}

func SoftDeleteShow(db *gorm.DB, showID uint) error {
	var show models.Show
	if err := db.Unscoped().First(&show, showID).Error; err != nil {
		return err
	}
	if show.DeletedAt.Valid {
		return errors.New("show already soft deleted")
	}

	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("show_id = ?", showID).Delete(&models.Booking{}).Error; err != nil {
			return err
		}
		if err := tx.Where("show_id = ?", showID).Delete(&models.SeatBooking{}).Error; err != nil {
			return err
		}
		if err := tx.Where("show_id = ?", showID).Delete(&models.Show{}).Error; err != nil {
			return err
		}
		return nil
	})
}

/*
func RUser(db *gorm.DB, userID uint) error {
	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Unscoped().Model(&models.User{}).Where("user_id = ?", userID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		if err := tx.Unscoped().Model(&models.Booking{}).Where("user_id = ?", userID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		if err := tx.Unscoped().Model(&models.SeatBooking{}).Where("user_id = ?", userID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		if err := tx.Unscoped().Model(&models.Review{}).Where("user_id = ?", userID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		return nil
	})
}

func RMovie(db *gorm.DB, movieID uint) error {
	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Unscoped().Model(&models.Movie{}).Where("movie_id = ?", movieID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		if err := tx.Unscoped().Model(&models.Review{}).Where("movie_id = ?", movieID).Update("deleted_at", nil).Error; err != nil {
			return err
		}

		var shows []models.Show
		if err := tx.Unscoped().Where("movie_id = ?", movieID).Find(&shows).Error; err != nil {
			return err
		}
		for _, show := range shows {
			if err := tx.Unscoped().Model(&models.Show{}).Where("show_id = ?", show.ShowID).Update("deleted_at", nil).Error; err != nil {
				return err
			}
			if err := tx.Unscoped().Model(&models.Booking{}).Where("show_id = ?", show.ShowID).Update("deleted_at", nil).Error; err != nil {
				return err
			}
			if err := tx.Unscoped().Model(&models.SeatBooking{}).Where("show_id = ?", show.ShowID).Update("deleted_at", nil).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

func RState(db *gorm.DB, stateID uint) error {
	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Unscoped().Model(&models.State{}).Where("state_id = ?", stateID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		var cities []models.City
		if err := tx.Unscoped().Where("state_id = ?", stateID).Find(&cities).Error; err != nil {
			return err
		}
		for _, city := range cities {
			if err := RCity(tx, city.CityID); err != nil {
				return err
			}
		}
		return nil
	})
}

func RCity(tx *gorm.DB, cityID uint) error {
	if err := tx.Unscoped().Model(&models.City{}).Where("city_id = ?", cityID).Update("deleted_at", nil).Error; err != nil {
		return err
	}
	var theatres []models.Theatre
	if err := tx.Unscoped().Where("city_id = ?", cityID).Find(&theatres).Error; err != nil {
		return err
	}
	for _, theatre := range theatres {
		if err := RTheatre(tx, theatre.TheatreID); err != nil {
			return err
		}
	}
	return nil
}

func RTheatre(tx *gorm.DB, theatreID uint) error {
	if err := tx.Unscoped().Model(&models.Theatre{}).Where("theatre_id = ?", theatreID).Update("deleted_at", nil).Error; err != nil {
		return err
	}
	var shows []models.Show
	if err := tx.Unscoped().Where("theatre_id = ?", theatreID).Find(&shows).Error; err != nil {
		return err
	}
	for _, show := range shows {
		if err := tx.Unscoped().Model(&models.Show{}).Where("show_id = ?", show.ShowID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		if err := tx.Unscoped().Model(&models.Booking{}).Where("show_id = ?", show.ShowID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
		if err := tx.Unscoped().Model(&models.SeatBooking{}).Where("show_id = ?", show.ShowID).Update("deleted_at", nil).Error; err != nil {
			return err
		}
	}
	return nil
}

func UUser(db *gorm.DB, userID uint, updates map[string]interface{}) error {
	return db.Model(&models.User{}).Where("user_id = ?", userID).Updates(updates).Error
}

func UMovie(db *gorm.DB, movieID uint, updates map[string]interface{}) error {
	return db.Model(&models.Movie{}).Where("movie_id = ?", movieID).Updates(updates).Error
}

func UTheatre(db *gorm.DB, theatreID uint, updates map[string]interface{}) error {
	return db.Model(&models.Theatre{}).Where("theatre_id = ?", theatreID).Updates(updates).Error
}

func UShow(db *gorm.DB, showID uint, updates map[string]interface{}) error {
	return db.Model(&models.Show{}).Where("show_id = ?", showID).Updates(updates).Error
}

func UCity(db *gorm.DB, cityID uint, updates map[string]interface{}) error {
	return db.Model(&models.City{}).Where("city_id = ?", cityID).Updates(updates).Error
}

func UState(db *gorm.DB, stateID uint, updates map[string]interface{}) error {
	return db.Model(&models.State{}).Where("state_id = ?", stateID).Updates(updates).Error
}

func UReview(db *gorm.DB, reviewID uint, updates map[string]interface{}) error {
	return db.Model(&models.Review{}).Where("review_id = ?", reviewID).Updates(updates).Error
}

func UBooking(db *gorm.DB, bookingID uint, updates map[string]interface{}) error {
	return db.Model(&models.Booking{}).Where("booking_id = ?", bookingID).Updates(updates).Error
}

func USeatBooking(db *gorm.DB, seatID uint, updates map[string]interface{}) error {
	return db.Model(&models.SeatBooking{}).Where("seat_id = ?", seatID).Updates(updates).Error
}
*/
