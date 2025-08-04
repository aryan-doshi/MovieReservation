import { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import { useNavigate, useLocation } from "react-router";

export default function Location({ onSelected, loc }) {
  const location = useLocation();
  const isLocationPage = location.pathname.split("/")[1] === "location";

  const styles = {
    pageWrapper: isLocationPage
      ? {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#ffeaf4",
          marginLeft: "38rem",
          marginTop: "8rem",
          borderRadius: "1rem",
          maxWidth: "40rem",
          height: "40rem",
        }
      : {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#ffeaf4",
          padding: "1.25rem",
          borderRadius: "1rem",
          maxWidth: "90vw",
        },
    card: {
      backgroundColor: "#ffcce0",
      borderRadius: "1rem",
      boxShadow: "0 0.5rem 1rem rgba(255, 105, 180, 0.2)",
      display: "flex",
      flexDirection: "column",
      gap: "1.5rem",
      padding: "2rem",
      minWidth: "20rem",
      maxWidth: "25rem",
      width: "100%",
    },
    input: {
      border: "1px solid #ffb3d9",
      borderRadius: "0.5rem",
      backgroundColor: "#ffe6f0",
      color: "#333",
      padding: "0.75rem 0.9375rem",
      fontSize: "1rem",
      fontWeight: "500",
      transition: "border-color 0.3s ease",
      cursor: "not-allowed",
    },
  };
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedCityId, setSelectedCityId] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [citiesRes, statesRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/cities`),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/states`),
        ]);
        setCities(citiesRes.data);
        setStates(statesRes.data);
      } catch (error) {
        console.error("Failed to fetch cities or states:", error);
      }
    };
    fetchData();
  }, []);

  const handleCityChange = (selectedOption) => {
    const cityId = selectedOption.value;
    setSelectedCityId(cityId);
    localStorage.setItem("selectedCityId", cityId);
    if (isLocationPage) {
      navigate("/");
    } else {
      loc();
    }
    if (onSelected) onSelected();
  };

  const selectedCity = cities.find(
    (c) => c.city_id.toString() === selectedCityId
  );
  const selectedState = selectedCity
    ? states.find((s) => s.state_id === selectedCity.state_id)
    : null;

  const cityOptions = cities.map((city) => ({
    value: city.city_id.toString(),
    label: city.city_name,
  }));

  return (
    <div style={styles.pageWrapper}>
      <div style={styles.card}>
        <h2 style={{ marginBottom: "1rem", textAlign: "center" }}>
          Select Your City
        </h2>
        <Select
          name="city_id"
          value={
            cityOptions.find((option) => option.value === selectedCityId) ||
            null
          }
          onChange={handleCityChange}
          options={cityOptions}
          placeholder="Choose a city"
          isSearchable
          styles={{
            control: (base) => ({
              ...base,
              borderRadius: "0.5rem",
              backgroundColor: "#ffe6f0",
              borderColor: "#ffb3d9",
              boxShadow: "none",
              padding: "0.625rem",
              minHeight: "3.125rem",
              fontSize: "1rem",
              transition: "all 0.3s ease",
              "&:hover": {
                borderColor: "#ff66b3",
              },
            }),
            menuList: (base) => ({
              ...base,
              backgroundColor: "#fff0f5",
              borderRadius: "0.5rem",
            }),
            option: (base, state) => ({
              ...base,
              backgroundColor: state.isSelected
                ? "#ffb3d9"
                : state.isFocused
                ? "#ffd9e6"
                : "#fff0f5",
              color: state.isSelected ? "#fff" : "#333",
              padding: "0.625rem",
              fontSize: "1rem",
            }),
          }}
        />

        {/* <input
          type="text"
          value={selectedState ? selectedState.state_name : ""}
          placeholder="State"
          disabled
          style={styles.input}
        /> */}
      </div>
    </div>
  );
}
