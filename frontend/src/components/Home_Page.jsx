import React, { useEffect, useState } from "react";
import BookingSteps from "./BookingSteps";
import ComingSoon from "./ComingSoon";
import Footer from "./Footer";
import HeadProfile from "./HeadProfile";
import SalaarSlider from "./SalaarSlider";
import MovieCard from "./MovieCard";
import Location from "./Location";
import { Link } from "react-router-dom";

export default function Home_Page() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [movieCollection, setMovieCollection] = useState([]);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationChanged, setLocationChanged] = useState(false);

  const determineMovieStatus = (startDateStr, endDateStr) => {
    const now = new Date();
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);

    if (now >= start && now <= end) return "Now Showing";
    if (now < start) return "Coming Soon";
    return "Ended";
  };

  const transformMovie = (m) => ({
    ID: m.movie_id,
    title: m.movie_name,
    description: m.movie_description,
    duration: m.duration,
    languages: Array.isArray(m.movie_languages) ? m.movie_languages : [],
    genres: Array.isArray(m.movie_genres) ? m.movie_genres : [],
    posterImage: m.poster_url,
    startDate: m.start_date,
    endDate: m.end_date,
    rating: m.average_rating || 0,
    status: determineMovieStatus(m.start_date, m.end_date),
  });

  useEffect(() => {
    const selectedCityId = localStorage.getItem("selectedCityId");
    if (!selectedCityId) {
      setShowLocationModal(true);
    }
  }, []);

  const loc = () => {
    const selectedCityId = localStorage.getItem("selectedCityId");
    if (!selectedCityId) return;

    const apiURL = `${
      import.meta.env.VITE_API_BASE_URL
    }/movies/city/${selectedCityId}`;

    fetch(apiURL)
      .then((res) => res.json())
      .then((res) => {
        const rawMovies = Array.isArray(res) ? res : res?.data || [];
        const transformed = rawMovies.map(transformMovie);
        setMovieCollection(rawMovies);
        setMovies(transformed);
      })
      .catch((err) => console.error("Error fetching movies:", err));
  };
  useEffect(() => {
    loc();
  }, [locationChanged]);

  const filteredMovies = movieCollection?.filter((movie) =>
    movie.movie_name?.toLowerCase().includes(search.toLowerCase())
  );

  const nowShowing = movies
    .filter((m) => m.status === "Now Showing")
    .slice(0, 6);
  const comingSoon = movies
    .filter((m) => m.status === "Coming Soon")
    .slice(0, 6);

  const renderSection = (title, data) => (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "2rem",
        }}
      >
        <h2>{title}</h2>
        <Link to="/movies" style={{ textDecoration: "none", color: "#FF5295" }}>
          <p>See All</p>
        </Link>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
        {search && filteredMovies?.length > 0 ? (
          filteredMovies?.map((movie) => (
            <MovieCard
              key={movie.movie_id}
              id={movie.movie_id}
              title={movie.movie_name}
              genre={(movie.movie_genres || []).join(", ")}
              languages={movie.movie_languages || []}
              posterImage={movie.poster_url}
              rating={movie.average_rating || 0}
              status={determineMovieStatus(movie.start_date, movie.end_date)}
            />
          ))
        ) : data?.length > 0 ? (
          data.map((movie) => (
            <MovieCard
              key={movie.ID}
              id={movie.ID}
              title={movie.title}
              genre={(movie.genres || []).join(", ")}
              languages={movie.languages}
              posterImage={movie.posterImage}
              rating={movie.rating}
              status={movie.status}
            />
          ))
        ) : (
          <p>No movies to show.</p>
        )}
      </div>
    </>
  );

  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          filter: showLocationModal ? "blur(5px)" : "none",
          pointerEvents: showLocationModal ? "none" : "auto",
          transition: "filter 0.3s ease",
          padding: "1.5rem",
        }}
      >
        <HeadProfile />
        <br />
        <SalaarSlider setSearch={setSearch} />
        <br />
        {renderSection("Now Showing in Theatres", nowShowing)}
        <BookingSteps />
        {renderSection("Upcoming Movies", comingSoon)}
        <br />
        <br />
        <br />
        <ComingSoon />
        <Footer />
      </div>

      {showLocationModal && (
        <div style={overlayStyles}>
          <Location
            onSelected={() => {
              setShowLocationModal(false);
              setLocationChanged((prev) => !prev);
            }}
            loc={loc}
          />
        </div>
      )}
    </div>
  );
}

const overlayStyles = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};
