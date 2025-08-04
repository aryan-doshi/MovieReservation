package models

import (
	"log"
	"os"

	"golang.org/x/crypto/bcrypt"
)

func SeedAdmins() {

	users := []User{
		{
			Name:    "Boss",
			Email:   "admin@gmail.com",
			IsAdmin: true,
		},
	}

	var password = []byte(os.Getenv("A1_PASSWORD"))

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)

	if err != nil {
		log.Fatalf("Failed to hash password : %v", err)
	}

	for _, user := range users {

		var count int64

		DB.Model(&User{}).Where("email = ?", user.Email).Count(&count)

		if count > 0 {
			log.Printf("User %s already exists, skipping...", user.Email)
			continue
		}

		user.Password = string(hashedPassword)

		if err := DB.Create(&user).Error; err != nil {
			log.Fatalf("Failed to create user %s: %v", user.Email, err)
		}

		log.Printf("Created admin user: %s (email: %s)", user.Name, user.Email)
	}

	log.Println("Admin user seeding completed successfully.")
}

func SeedStatesAndCities() {

	states := []State{
		{StateName: "Maharashtra"},
		{StateName: "Karnataka"},
		{StateName: "Tamil Nadu"},
		{StateName: "Telangana"},
		{StateName: "West Bengal"},
	}

	for i, state := range states {
		var existing State

		if err := DB.Where("state_name = ?", state.StateName).First(&existing).Error; err == nil {
			log.Printf("State '%s' already exists, skipping...", state.StateName)
			states[i].StateID = existing.StateID
			continue
		}

		if err := DB.Create(&state).Error; err != nil {
			log.Fatalf("Failed to create state '%s': %v", state.StateName, err)
		}

		log.Printf("Inserted state: %s", state.StateName)

		states[i].StateID = state.StateID
	}

	cities := []City{
		{CityName: "Mumbai", StateID: states[0].StateID},
		{CityName: "Bangalore", StateID: states[1].StateID},
		{CityName: "Chennai", StateID: states[2].StateID},
		{CityName: "Hyderabad", StateID: states[3].StateID},
		{CityName: "Kolkata", StateID: states[4].StateID},
	}

	for _, city := range cities {
		var existing City

		if err := DB.Where("city_name = ? AND state_id = ?", city.CityName, city.StateID).First(&existing).Error; err == nil {
			log.Printf("City '%s' already exists in state ID %d, skipping...", city.CityName, city.StateID)
			continue
		}

		if err := DB.Create(&city).Error; err != nil {
			log.Fatalf("Failed to create city '%s': %v", city.CityName, err)
		}

		log.Printf("Inserted city: %s", city.CityName)
	}

	log.Println("State and city seeding completed successfully.")
}
