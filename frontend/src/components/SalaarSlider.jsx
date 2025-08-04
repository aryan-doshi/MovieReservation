import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import axios from "axios";

export default function SalaarSlider() {
  const selectedCityId = localStorage.getItem("selectedCityId");

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [allMovies, setAllMovies] = useState([]);

  const [movies, setMovies] = useState([]);
  const navigate = useNavigate();

  const fetchTopMovies = async () => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const reviewsResponse = await axios.get(`${API_BASE_URL}/reviews`);
    const reviews = reviewsResponse.data;

    const ratingMap = {};
    reviews.forEach((r) => {
      if (!ratingMap[r.movie_id]) {
        ratingMap[r.movie_id] = { sum: 0, count: 0 };
      }
      ratingMap[r.movie_id].sum += r.rating;
      ratingMap[r.movie_id].count += 1;
    });

    const avgRatings = Object.keys(ratingMap).map((movieId) => ({
      movieId: parseInt(movieId, 10),
      avg: ratingMap[movieId].sum / ratingMap[movieId].count,
    }));

    avgRatings.sort((a, b) => b.avg - a.avg);

    let topMovieIds;

    if (
      avgRatings?.length < 3 ||
      (avgRatings[0] &&
        avgRatings[1] &&
        avgRatings[0].avg === avgRatings[1].avg)
    ) {
      const moviesRes = await axios.get(
        `${API_BASE_URL}/movies/city/${selectedCityId}`
      );
      const movies = moviesRes.data;
      topMovieIds = movies?.slice(0, 3).map((m) => m.movie_id);
    } else {
      topMovieIds = avgRatings?.slice(0, 3).map((x) => x.movieId);
    }

    const moviesRes = await axios.get(
      `${API_BASE_URL}/movies/city/${selectedCityId}`
    );
    const allMovies = moviesRes.data;
    const selectedMovies = allMovies?.filter((m) =>
      topMovieIds.includes(m.movie_id)
    );

    return selectedMovies;
  };

  useEffect(() => {
    if (!selectedCityId) return;
    const fetchData = async () => {
      try {
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const moviesRes = await axios.get(
          `${API_BASE_URL}/movies/city/${selectedCityId}`
        );
        const allMoviesData = moviesRes.data;
        setAllMovies(allMoviesData);

        const selectedMovies = await fetchTopMovies(allMoviesData);
        if (selectedMovies && selectedMovies?.length > 0) {
          setMovies(selectedMovies);
          setSelectedMovie(selectedMovies[0]);
        } else {
          setMovies([]);
          setSelectedMovie(null);
        }
      } catch (err) {
        console.error(
          "Failed to load movies:",
          err.response?.data || err.message || err
        );
      }
    };
    fetchData();
  }, [selectedCityId]);

  const movieOptions = allMovies?.map((movie) => ({
    value: movie.movie_id.toString(),
    label: movie.title || movie.movie_name,
  }));

  const handleMovieSelect = (selectedOption) => {
    if (!selectedOption) return;
    const movieId = selectedOption.value;
    const movie = allMovies.find((m) => m.movie_id.toString() === movieId);
    if (movie) {
      setSelectedMovie(movie);
      navigate(`/description/${movieId}`);
    }
  };

  const getImageStyle = (movie, rightPercent) => {
    const isSelected = selectedMovie?.movie_id === movie.movie_id;
    return {
      ...styles.thumbnailBase,
      right: `${rightPercent}%`,
      height: isSelected
        ? "clamp(12rem, 20vh, 18rem)"
        : "clamp(8rem, 10vh, 12rem)",
      width: isSelected
        ? "clamp(16rem, 24vw, 28rem)"
        : "clamp(8rem, 12vw, 12rem)",
      zIndex: isSelected ? 2 : 1,
      border: isSelected ? "3px solid #ff5295" : "2px solid transparent",
      transform: isSelected ? "scale(1.05)" : "scale(1)",
    };
  };

  return (
    <div style={{ position: "relative" }}>
      {movies.length === 0 ? (
        <div
          style={{ textAlign: "center", padding: "2rem", fontSize: "1.5rem" }}
        >
          Coming Soon....
        </div>
      ) : (
        <>
          {selectedMovie && (
            <img
              src={selectedMovie.poster_url}
              alt={selectedMovie.title || selectedMovie.movie_name}
              style={styles.mainImage}
            />
          )}

          <div style={styles.searchWrapper}>
            <Select
              name="movie_id"
              options={movieOptions}
              placeholder="Select Movie..."
              onChange={handleMovieSelect}
              isSearchable
              styles={{
                control: (base) => ({
                  ...base,
                  width: "60rem",
                  height: "3rem",
                  borderRadius: "1.6rem",
                  fontSize: "1.2rem",
                }),
                menuList: (base) => ({
                  ...base,
                  maxHeight: "200px",
                }),
              }}
            />
          </div>

          <div style={styles.textContainer}>
            <h1 style={{ fontSize: "clamp(2rem, 5vw, 4.5rem)", margin: 0 }}>
              Redefined Movie Experience!
            </h1>
            <h2 style={{ fontSize: "clamp(1.2rem, 2vw, 2.2rem)", margin: 0 }}>
              At your nearest theatre...
            </h2>
            <br />
            {selectedMovie && (
              <h3
                style={{
                  fontSize: "clamp(1rem, 2vw, 1.8rem)",
                  margin: "0.5rem 0 0 0",
                }}
              >
                {selectedMovie?.title || selectedMovie?.movie_name}
              </h3>
            )}
          </div>

          <button
            style={styles.bookButton}
            onClick={() => {
              if (selectedMovie) {
                navigate(`/description/${selectedMovie?.movie_id}`);
              }
            }}
          >
            Book Now
          </button>

          {movies?.map((movie, index) => (
            <img
              key={movie?.movie_id}
              src={movie?.poster_url}
              alt={movie?.title || movie?.movie_name}
              style={getImageStyle(movie, 30 - index * 14)}
              onClick={() => setSelectedMovie(movie)}
            />
          ))}
        </>
      )}
    </div>
  );
}

const styles = {
  mainImage: {
    width: "100%",
    height: "80vh",
    objectFit: "cover",
    borderRadius: "0.4rem",
  },
  textContainer: {
    position: "absolute",
    top: "17vh",
    left: "5vw",
    color: "white",
    padding: "1rem 2rem",
    borderRadius: "1rem",
    fontWeight: "bold",
    backgroundColor: "rgba(0,0,0,0.5)",
    backdropFilter: "blur(4px)",
    maxWidth: "90vw",
  },
  bookButton: {
    fontSize: "clamp(1rem, 2vw, 1.6rem)",
    position: "absolute",
    top: "45vh",
    left: "6vw",
    padding: "1rem 2rem",
    borderRadius: "0.8rem",
    fontWeight: "bold",
    backgroundColor: "#ff5295",
    color: "white",
    height: "4.5rem",
    minWidth: "12rem",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    border: "none",
    transition: "all 0.3s ease",
  },
  thumbnailBase: {
    position: "absolute",
    bottom: "2rem",
    cursor: "pointer",
    transition: "all 0.3s ease",
    borderRadius: "0.8rem",
    boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
    objectFit: "cover",
  },
  searchWrapper: {
    display: "flex",
    position: "absolute",
    backgroundColor: "#ffffff",
    height: "3rem",
    width: "60rem",
    top: "0rem",
    right: "0rem",
    borderBottomLeftRadius: "2rem",
    padding: "0.8rem",
  },
};
