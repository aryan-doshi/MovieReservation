import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Head2 from "../components/Head2";
import Man_theatre_card from "../components/Man_theatre_card";
import Select from "react-select";

export default function ListTheatre() {
  const navigate = useNavigate();
  const location = useLocation();
  const [theatres, setTheatres] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [searchTheatre, setSearchTheatre] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const theatresPerPage = 10;

  const getCities = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/cities`);
      const data = await res.json();
      if (Array.isArray(data)) setCities(data);
    } catch (error) {
      console.error("Error fetching cities:", error);
    }
  };

  const getTheatresList = async () => {
    try {
      let url = `${import.meta.env.VITE_API_BASE_URL}/theatres`;
      if (selectedCity) {
        url += `/city/${selectedCity}`;
      }

      const res = await fetch(url);
      let data = await res.json();
      if (!Array.isArray(data)) return;

      if (searchTheatre) {
        data = data.filter((t) => t.theatre_id === searchTheatre.value);
      }
      const sortedData = data.sort((a, b) => b.theatre_id - a.theatre_id);
      setTheatres(sortedData);
      setCurrentPage(1); // Reset pagination when filters change
    } catch (error) {
      console.error("Error fetching theatres:", error);
    }
  };

  useEffect(() => {
    getCities();
  }, []);

  useEffect(() => {
    getTheatresList();
  }, [selectedCity, searchTheatre, location]);

  const handleAddTheatreClick = () => navigate("/addT");

  const handleClearFilters = () => {
    setSelectedCity("");
    setSearchTheatre(null);
  };

  const indexOfLastTheatre = currentPage * theatresPerPage;
  const indexOfFirstTheatre = indexOfLastTheatre - theatresPerPage;
  const currentTheatres = theatres.slice(
    indexOfFirstTheatre,
    indexOfLastTheatre
  );
  const totalPages = Math.ceil(theatres.length / theatresPerPage);

  const renderPagination = () => {
    const pageButtons = [];
    const maxVisible = 5;

    const createButton = (page) => (
      <button
        key={page}
        onClick={() => setCurrentPage(page)}
        style={pageButtonStyle(currentPage === page)}
      >
        {page}
      </button>
    );

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pageButtons.push(createButton(i));
      }
    } else {
      pageButtons.push(createButton(1));
      if (currentPage > 3)
        pageButtons.push(<span key="start-ellipsis">...</span>);

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pageButtons.push(createButton(i));
      }

      if (currentPage < totalPages - 2) {
        pageButtons.push(<span key="end-ellipsis">...</span>);
      }

      pageButtons.push(createButton(totalPages));
    }

    return <div style={paginationStyle}>{pageButtons}</div>;
  };

  return (
    <div>
      <Head2 />
      <div style={{ margin: "0 2rem" }}>
        {/* Breadcrumb */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
          <div
            style={{ color: "grey", textDecoration: "none", cursor: "pointer" }}
            onClick={() => navigate("/home")}
          >
            <p>Home</p>
          </div>
          <p>/</p>
          <div
            style={{
              color: "black",
              textDecoration: "none",
              cursor: "pointer",
            }}
            onClick={() => navigate("/listT")}
          >
            <p>Theatre Management</p>
          </div>
        </div>

        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h1 style={{ fontSize: "2rem", fontWeight: "bold" }}>
            Manage Theatres
          </h1>
          <button
            style={{
              padding: "1rem",
              backgroundColor: "#fff",
              color: "#FF5295",
              border: "2px solid #FF5295",
              borderRadius: "0.4rem",
              fontSize: "1rem",
              cursor: "pointer",
            }}
            onClick={handleAddTheatreClick}
          >
            + Add New Theatre
          </button>
        </div>

        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            marginBottom: "1rem",
            flexWrap: "wrap",
          }}
        >
          <Select
            options={[
              { value: "", label: "All Cities" },
              ...cities.map((city) => ({
                value: city.city_id,
                label: city.city_name,
              })),
            ]}
            value={
              selectedCity
                ? {
                    value: selectedCity,
                    label:
                      cities.find((c) => c.city_id === selectedCity)
                        ?.city_name || "Unknown",
                  }
                : { value: "", label: "All Cities" }
            }
            onChange={(selected) => setSelectedCity(selected?.value || "")}
            styles={selectStyles}
          />

          <Select
            options={theatres.map((t) => ({
              value: t.theatre_id,
              label: t.theatre_name,
            }))}
            placeholder="Search Theatre"
            isClearable
            value={searchTheatre}
            onChange={(selected) => setSearchTheatre(selected)}
            styles={selectStyles}
          />

          <button onClick={handleClearFilters} style={clearBtnStyle}>
            Clear Filters
          </button>
        </div>

        {/* Theatre Cards */}
        {currentTheatres.length === 0 ? (
          <p>No theatres found.</p>
        ) : (
          currentTheatres.map((theatre) => (
            <Man_theatre_card
              key={theatre.theatre_id}
              theatre={theatre}
              getTheatresList={getTheatresList}
            />
          ))
        )}

        {totalPages > 1 && renderPagination()}
      </div>
    </div>
  );
}

const selectStyles = {
  control: (base) => ({
    ...base,
    minWidth: 200,
    borderRadius: "0.5rem",
    padding: "2px 4px",
    fontSize: "1rem",
  }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
  }),
};

const clearBtnStyle = {
  padding: "0.5rem 1rem",
  backgroundColor: "#eee",
  color: "#333",
  border: "none",
  borderRadius: "0.4rem",
  cursor: "pointer",
};

const paginationStyle = {
  display: "flex",
  justifyContent: "center",
  marginTop: "2rem",
  gap: "0.5rem",
  flexWrap: "wrap",
};

const pageButtonStyle = (active) => ({
  padding: "0.5rem 0.75rem",
  border: "1px solid #ccc",
  backgroundColor: active ? "#FF5295" : "#fff",
  color: active ? "#fff" : "#000",
  borderRadius: "0.3rem",
  cursor: "pointer",
});
