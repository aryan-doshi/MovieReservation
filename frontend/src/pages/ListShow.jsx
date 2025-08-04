import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Head2 from "../components/Head2";
import Man_show_card from "../components/Man_show_card";
import Select from "react-select";

export default function ListShow() {
  const navigate = useNavigate();
  const [allShows, setAllShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState("");
  const [selectedTheatre, setSelectedTheatre] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const showsPerPage = 10;

  const getShowsList = () => {
    let url = `${import.meta.env.VITE_API_BASE_URL}/shows`;

    const params = [];

    if (selectedMovie) params.push(`movieID=${selectedMovie}`);
    if (selectedTheatre) params.push(`theatreID=${selectedTheatre}`);
    if (selectedDate) params.push(`date=${selectedDate}`);

    if (params.length > 0) {
      url += "/filter?" + params.join("&");
    }

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch shows");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          const sorted = data.sort((a, b) => b.show_id - a.show_id);
          setAllShows(sorted);
          setCurrentPage(1);
        }
      })
      .catch((err) => console.error("Error fetching shows:", err));
  };

  const getMovies = () => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/movies`)
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setMovies(data))
      .catch((err) => console.error("Error fetching movies:", err));
  };

  const getTheatres = () => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/theatres`)
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setTheatres(data))
      .catch((err) => console.error("Error fetching theatres:", err));
  };

  useEffect(() => {
    getMovies();
    getTheatres();
  }, []);

  useEffect(() => {
    getShowsList();
  }, [selectedMovie, selectedTheatre, selectedDate]);

  const handleAddShowClick = () => navigate("/addS");

  const handleClearFilters = () => {
    setSelectedMovie("");
    setSelectedTheatre("");
    setSelectedDate("");
  };

  const indexOfLastShow = currentPage * showsPerPage;
  const indexOfFirstShow = indexOfLastShow - showsPerPage;
  const currentShows = allShows.slice(indexOfFirstShow, indexOfLastShow);
  const totalPages = Math.ceil(allShows.length / showsPerPage);

  const renderPagination = () => {
    const pageButtons = [];
    const maxVisible = 5;

    const createButton = (page) => (
      <button
        key={page}
        onClick={() => setCurrentPage(page)}
        style={styles.pageButton(currentPage === page)}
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

    return <div style={styles.pagination}>{pageButtons}</div>;
  };

  return (
    <div>
      <Head2 />
      <div style={styles.container}>
        <div style={styles.breadcrumb}>
          <div style={styles.breadcrumbLink} onClick={() => navigate("/home")}>
            <p>Home</p>
          </div>
          <p>/</p>
          <div
            style={styles.breadcrumbActive}
            onClick={() => navigate("/listS")}
          >
            <p>Showtime Scheduling</p>
          </div>
        </div>

        <div style={styles.headerRow}>
          <h1 style={styles.heading}>Schedule Showtimes</h1>
          <button style={styles.addButton} onClick={handleAddShowClick}>
            + Add New Showtime
          </button>
        </div>

        <div style={styles.filterRow}>
          <Select
            options={[
              { value: "", label: "All Movies" },
              ...movies.map((m) => ({
                value: m.movie_id,
                label: m.movie_name,
              })),
            ]}
            value={
              selectedMovie
                ? {
                    value: selectedMovie,
                    label: movies.find((m) => m.movie_id === selectedMovie)
                      ?.movie_name,
                  }
                : { value: "", label: "All Movies" }
            }
            onChange={(selected) => setSelectedMovie(selected?.value || "")}
            styles={selectStyles}
          />

          <Select
            options={[
              { value: "", label: "All Theatres" },
              ...theatres.map((t) => ({
                value: t.theatre_id,
                label: t.theatre_name,
              })),
            ]}
            value={
              selectedTheatre
                ? {
                    value: selectedTheatre,
                    label: theatres.find(
                      (t) => t.theatre_id === selectedTheatre
                    )?.theatre_name,
                  }
                : { value: "", label: "All Theatres" }
            }
            onChange={(selected) => setSelectedTheatre(selected?.value || "")}
            styles={selectStyles}
          />

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{
              padding: "6px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />

          <button onClick={handleClearFilters} style={styles.clearBtn}>
            Clear Filters
          </button>
        </div>

        {currentShows.length === 0 ? (
          <p>No showtimes scheduled yet.</p>
        ) : (
          currentShows.map((show) => (
            <Man_show_card
              key={show.show_id}
              show={show}
              getShowsList={getShowsList}
              movies={movies}
              theatres={theatres}
            />
          ))
        )}

        {totalPages > 1 && renderPagination()}
      </div>
    </div>
  );
}

const styles = {
  container: { margin: "0 2rem" },
  breadcrumb: { display: "flex", gap: "0.5rem", marginBottom: "1rem" },
  breadcrumbLink: {
    color: "grey",
    textDecoration: "none",
    cursor: "pointer",
  },
  breadcrumbActive: {
    color: "black",
    textDecoration: "none",
    cursor: "pointer",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  },
  heading: { fontSize: "2rem", fontWeight: "bold" },
  addButton: {
    padding: "1rem",
    backgroundColor: "#fff",
    color: "#FF5295",
    border: "2px solid #FF5295",
    borderRadius: "0.4rem",
    fontSize: "1rem",
    cursor: "pointer",
  },
  filterRow: {
    display: "flex",
    gap: "1rem",
    marginBottom: "1rem",
  },
  select: {
    padding: "0.5rem",
    borderRadius: "0.4rem",
  },
  applyBtn: {
    padding: "0.5rem 1rem",
    backgroundColor: "#FF5295",
    color: "#fff",
    border: "none",
    borderRadius: "0.4rem",
    cursor: "pointer",
  },
  clearBtn: {
    padding: "0.5rem 1rem",
    backgroundColor: "#eee",
    color: "#333",
    border: "none",
    borderRadius: "0.4rem",
    cursor: "pointer",
  },
  pagination: {
    display: "flex",
    gap: "0.5rem",
    justifyContent: "center",
    marginTop: "1rem",
  },
  pageButton: (isActive) => ({
    padding: "0.5rem 1rem",
    border: "1px solid #ccc",
    backgroundColor: isActive ? "#FF5295" : "#fff",
    color: isActive ? "#fff" : "#000",
    cursor: "pointer",
    borderRadius: "0.4rem",
  }),
};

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
