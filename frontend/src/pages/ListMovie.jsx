// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import Head2 from "../components/Head2";
// import Man_movie_card from "../components/Man_movie_card";
// import Select from "react-select";

// export default function ListMovie() {
//   const navigate = useNavigate();
//   const [movies, setMovies] = useState([]);
//   const [filteredMovies, setFilteredMovies] = useState([]);
//   const [searchMovie, setSearchMovie] = useState(null);

//   const getMoviesList = () => {
//     fetch(`${import.meta.env.VITE_API_BASE_URL}/movies`)
//       .then((res) => {
//         if (!res.ok) throw new Error("Failed to fetch movies");
//         return res.json();
//       })
//       .then((data) => {
//         const list = Array.isArray(data)
//           ? data
//           : Array.isArray(data?.data)
//           ? data.data
//           : [];
//         const sortedList = list.sort((a, b) => b.movie_id - a.movie_id);

//         setMovies(sortedList);
//         setFilteredMovies(sortedList);
//       })
//       .catch((error) => console.error("Error fetching movies:", error));
//   };

//   useEffect(() => {
//     getMoviesList();
//   }, []);

//   useEffect(() => {
//     if (searchMovie) {
//       setFilteredMovies(movies.filter((m) => m.movie_id === searchMovie.value));
//     } else {
//       setFilteredMovies(movies);
//     }
//   }, [searchMovie, movies]);

//   const handleAddMovieClick = () => {
//     navigate("/addM");
//   };

//   const handleClearSearch = () => {
//     setSearchMovie(null);
//   };

//   return (
//     <div>
//       <Head2 />
//       <div style={styles.container}>
//         {/* Breadcrumb */}
//         <div style={styles.breadcrumb}>
//           <div
//             style={styles.breadcrumbLink}
//             onClick={() => navigate("/home")}
//             role="button"
//           >
//             <p>Home</p>
//           </div>
//           <p>/</p>
//           <div
//             style={styles.breadcrumbActiveLink}
//             onClick={() => navigate("/listM")}
//             role="button"
//           >
//             <p>Movie Management</p>
//           </div>
//         </div>

//         {/* Header */}
//         <div style={styles.header}>
//           <h1 style={styles.title}>Manage Movies</h1>
//           <button style={styles.addButton} onClick={handleAddMovieClick}>
//             + Add New Movie
//           </button>
//         </div>

//         {/* Search */}
//         <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
//           <Select
//             options={movies.map((movie) => ({
//               value: movie.movie_id,
//               label: movie.movie_name,
//             }))}
//             value={searchMovie}
//             onChange={(selected) => setSearchMovie(selected)}
//             isClearable
//             placeholder="Search Movie"
//             styles={selectStyles}
//           />
//           <button onClick={handleClearSearch} style={clearBtnStyle}>
//             Clear
//           </button>
//         </div>

//         {/* Movie Cards */}
//         {filteredMovies.length === 0 ? (
//           <p>No movies found.</p>
//         ) : (
//           filteredMovies.map((movie) => (
//             <Man_movie_card
//               key={movie.movie_id}
//               movie={movie}
//               getMoviesList={getMoviesList}
//             />
//           ))
//         )}
//       </div>
//     </div>
//   );
// }

// const styles = {
//   container: {
//     margin: "0 2rem",
//   },
//   breadcrumb: {
//     display: "flex",
//     gap: "0.5rem",
//     marginBottom: "1rem",
//   },
//   breadcrumbLink: {
//     color: "grey",
//     textDecoration: "none",
//   },
//   breadcrumbActiveLink: {
//     color: "black",
//     textDecoration: "none",
//   },
//   header: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: "1rem",
//   },
//   title: {
//     fontSize: "2rem",
//     fontWeight: "bold",
//   },
//   addButton: {
//     padding: "1rem",
//     backgroundColor: "#fff",
//     color: "#FF5295",
//     border: "2px solid #FF5295",
//     borderRadius: "0.4rem",
//     fontSize: "1rem",
//     cursor: "pointer",
//   },
// };

// const selectStyles = {
//   control: (base) => ({
//     ...base,
//     minWidth: 200,
//     borderRadius: "0.5rem",
//     padding: "2px 4px",
//     fontSize: "1rem",
//   }),
//   menu: (base) => ({
//     ...base,
//     zIndex: 9999,
//   }),
// };

// const clearBtnStyle = {
//   padding: "0.5rem 1rem",
//   backgroundColor: "#eee",
//   color: "#333",
//   border: "none",
//   borderRadius: "0.4rem",
//   cursor: "pointer",
// };

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Head2 from "../components/Head2";
import Man_movie_card from "../components/Man_movie_card";
import Select from "react-select";

export default function ListMovie() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [searchMovie, setSearchMovie] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const moviesPerPage = 10;

  const getMoviesList = () => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/movies`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch movies");
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];
        const sortedList = list.sort((a, b) => b.movie_id - a.movie_id);

        setMovies(sortedList);
        setFilteredMovies(sortedList);
        setCurrentPage(1); // reset page on load
      })
      .catch((error) => console.error("Error fetching movies:", error));
  };

  useEffect(() => {
    getMoviesList();
  }, []);

  useEffect(() => {
    if (searchMovie) {
      const result = movies.filter((m) => m.movie_id === searchMovie.value);
      setFilteredMovies(result);
      setCurrentPage(1);
    } else {
      setFilteredMovies(movies);
    }
  }, [searchMovie, movies]);

  const handleAddMovieClick = () => {
    navigate("/addM");
  };

  const handleClearSearch = () => {
    setSearchMovie(null);
    setFilteredMovies(movies);
  };

  // Pagination logic
  const indexOfLast = currentPage * moviesPerPage;
  const indexOfFirst = indexOfLast - moviesPerPage;
  const currentMovies = filteredMovies.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredMovies.length / moviesPerPage);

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

      if (currentPage < totalPages - 2)
        pageButtons.push(<span key="end-ellipsis">...</span>);

      pageButtons.push(createButton(totalPages));
    }

    return <div style={styles.pagination}>{pageButtons}</div>;
  };

  return (
    <div>
      <Head2 />
      <div style={styles.container}>
        {/* Breadcrumb */}
        <div style={styles.breadcrumb}>
          <div
            style={styles.breadcrumbLink}
            onClick={() => navigate("/home")}
            role="button"
          >
            <p>Home</p>
          </div>
          <p>/</p>
          <div
            style={styles.breadcrumbActiveLink}
            onClick={() => navigate("/listM")}
            role="button"
          >
            <p>Movie Management</p>
          </div>
        </div>

        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>Manage Movies</h1>
          <button style={styles.addButton} onClick={handleAddMovieClick}>
            + Add New Movie
          </button>
        </div>

        {/* Search */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
          <Select
            options={movies.map((movie) => ({
              value: movie.movie_id,
              label: movie.movie_name,
            }))}
            value={searchMovie}
            onChange={(selected) => setSearchMovie(selected)}
            isClearable
            placeholder="Search Movie"
            styles={selectStyles}
          />
          <button onClick={handleClearSearch} style={clearBtnStyle}>
            Clear
          </button>
        </div>

        {/* Movie Cards */}
        {currentMovies.length === 0 ? (
          <p>No movies found.</p>
        ) : (
          currentMovies.map((movie) => (
            <Man_movie_card
              key={movie.movie_id}
              movie={movie}
              getMoviesList={getMoviesList}
            />
          ))
        )}

        {totalPages > 1 && renderPagination()}
      </div>
    </div>
  );
}

const styles = {
  container: {
    margin: "0 2rem",
  },
  breadcrumb: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "1rem",
  },
  breadcrumbLink: {
    color: "grey",
    textDecoration: "none",
    cursor: "pointer",
  },
  breadcrumbActiveLink: {
    color: "black",
    textDecoration: "none",
    cursor: "pointer",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "bold",
  },
  addButton: {
    padding: "1rem",
    backgroundColor: "#fff",
    color: "#FF5295",
    border: "2px solid #FF5295",
    borderRadius: "0.4rem",
    fontSize: "1rem",
    cursor: "pointer",
  },
  pagination: {
    marginTop: "1.5rem",
    display: "flex",
    justifyContent: "center",
    gap: "0.5rem",
    flexWrap: "wrap",
  },
  pageButton: (active) => ({
    padding: "0.5rem 0.75rem",
    border: "1px solid #ccc",
    backgroundColor: active ? "#FF5295" : "#fff",
    color: active ? "#fff" : "#000",
    borderRadius: "0.3rem",
    cursor: "pointer",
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

const clearBtnStyle = {
  padding: "0.5rem 1rem",
  backgroundColor: "#eee",
  color: "#333",
  border: "none",
  borderRadius: "0.4rem",
  cursor: "pointer",
};
