import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import HeadProfile from "./HeadProfile";
import Footer from "./Footer";
import PostRating from "./PostRating";
import MovieCard from "./MovieCard";

export default function Movie_Description_Page() {
  const selectedCityId = localStorage.getItem("selectedCityId");

  const navigate = useNavigate();
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [relatedMovies, setRelatedMovies] = useState([]);
  const [error, setError] = useState(null);

  const formatDate = (rawDate) => {
    if (!rawDate) return "N/A";

    const date = new Date(rawDate);
    const day = date.getDate();
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();

    const getOrdinal = (d) => {
      if (d > 3 && d < 21) return `${d}th`;
      switch (d % 10) {
        case 1:
          return `${d}st`;
        case 2:
          return `${d}nd`;
        case 3:
          return `${d}rd`;
        default:
          return `${d}th`;
      }
    };

    return `${getOrdinal(day)} ${month}, ${year}`;
  };

  const getStatusFromDates = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return "Upcoming";
    if (now >= start && now <= end) return "Now Showing";
    return "Expired";
  };

  const transformMovie = (m) => ({
    ID: m.movie_id,
    title: m.movie_name,
    description: m.movie_description,
    genre: (m.movie_genres || []).join(", "),
    languages: m.movie_languages || [],
    posterImage: m.poster_url,
    startDate: formatDate(m.start_date),
    endDate: formatDate(
      m.end_date
        ? new Date(
            new Date(m.end_date).setDate(new Date(m.end_date).getDate() - 1)
          )
        : null
    ),
    rating: m.average_rating || 0,
    status: getStatusFromDates(m.start_date, m.end_date),
    rawGenres: m.movie_genres || [],
    duration: m.duration,
    pricing: m.pricing,
  });

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/movies/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Movie not found");
        return res.json();
      })
      .then((data) => {
        const transformedMovie = transformMovie(data);
        setMovie(transformedMovie);

        fetch(
          `${import.meta.env.VITE_API_BASE_URL}/movies/city/${selectedCityId}`
        )
          .then((res) => res.json())
          .then((res) => {
            const movies = (res || []).map(transformMovie);
            const filtered = movies.filter((m) => {
              if (m.ID === transformedMovie.ID) return false;
              return m.rawGenres.some((genre) =>
                transformedMovie.rawGenres.includes(genre)
              );
            });
            setRelatedMovies(filtered);
          })
          .catch((err) => console.error("Failed to load related movies:", err));
      })
      .catch((err) => {
        console.error("Failed to load movie:", err);
        setError("Could not load movie details.");
      });
  }, [id]);

  if (error) return <div style={{ color: "red" }}>{error}</div>;
  if (!movie) return <div>Loading movie details...</div>;

  return (
    <div style={{ padding: "1.5rem" }}>
      <HeadProfile />

      <div style={{ display: "flex" }}>
        <div
          style={{ color: "black", textDecoration: "none", cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          <p>Home</p>
        </div>
        &nbsp;<p>/ {movie.title}</p>
      </div>

      <div style={{ display: "flex", gap: "2rem", marginTop: "2rem" }}>
        <img
          src={movie.posterImage}
          alt={movie.title}
          style={{
            width: "300px",
            height: "450px",
            objectFit: "cover",
            borderRadius: "12px",
          }}
        />
        <div>
          <h2>{movie.title}</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <span>
              <strong>Genre(s):</strong> {movie.genre}
            </span>{" "}
            |
            <span>
              <strong>Language(s):</strong> {movie.languages.join(", ")}
            </span>{" "}
            |
            <span>
              <strong>Status:</strong> {movie.status}
            </span>{" "}
            |
            <span>
              <strong>Average Rating:</strong> {movie.rating}
            </span>{" "}
            |
            <span>
              <strong>Movie Duration:</strong> {movie.duration}
            </span>{" "}
            |
            <span>
              <strong>Ticket Price (INR):</strong> {movie.pricing}{" "}
              <strong>/-</strong>
            </span>{" "}
            |
            <span>
              <strong>Dates:</strong> {movie.startDate} -- {movie.endDate}
            </span>
          </div>
          <p>
            <strong>Movie Description:</strong> {movie.description}
          </p>

          <Link to={`/theatre/${movie.ID}`}>
            <button
              style={{
                marginLeft: "4rem",
                marginTop: "2rem",
                width: "12rem",
                height: "3rem",
                padding: "10px 20px",
                fontSize: "1.3rem",
                cursor: "pointer",
                backgroundColor: "#FF5295",
                color: "white",
                border: "none",
                borderRadius: "0.25rem",
              }}
            >
              Book Now
            </button>
          </Link>
        </div>
      </div>

      <PostRating />

      {relatedMovies.length > 0 && (
        <>
          <h2 style={{ marginTop: "3rem" }}>You might also like</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "3rem" }}>
            {relatedMovies.slice(0, 6).map((m) => (
              <MovieCard
                key={m.ID}
                id={m.ID}
                title={m.title}
                genre={m.genre}
                languages={m.languages}
                posterImage={m.posterImage}
                rating={m.rating}
                status={m.status}
              />
            ))}
          </div>
        </>
      )}

      <Footer />
    </div>
  );
}
