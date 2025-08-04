import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";

const MovieCard = ({
  id,
  title = "Untitled",
  genre = "Unknown",
  languages = [],
  posterImage = "/fallback.jpg",
  rating = 0,
}) => {
  const [status, setStatus] = useState("Loading...");

  const displayStars = () =>
    rating > 0 ? `${"★".repeat(Math.round(rating))} (${rating})` : "Unrated";

  const calculateStatus = (start, end) => {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (now < startDate) return "Coming Soon";
    if (now >= startDate && now <= endDate) return "Now Showing";
    return "Ended";
  };

  useEffect(() => {
    const fetchMovieStatus = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/movies/${id}`
        );
        const data = await res.json();
        const movieStatus = calculateStatus(data.start_date, data.end_date);
        setStatus(movieStatus);
      } catch (err) {
        console.error("Error fetching movie status:", err);
        setStatus("Unknown");
      }
    };

    fetchMovieStatus();
  }, [id]);

  const getStatusStyle = (status) => {
    let base = {
      position: "absolute",
      top: "0.75rem",
      right: "0.75rem",
      color: "#fff",
      padding: "0.25rem 0.75rem",
      borderRadius: "1rem",
      fontSize: "0.75rem",
      fontWeight: "bold",
    };

    switch (status) {
      case "Now Showing":
        return { ...base, backgroundColor: "#28a745" };
      case "Coming Soon":
        return { ...base, backgroundColor: "#ffc107", color: "#333" };
      case "Ended":
        return { ...base, backgroundColor: "#6c757d" };
      default:
        return { ...base, backgroundColor: "#999" };
    }
  };

  const formatList = (value) => {
    if (Array.isArray(value)) return value.join(", ");
    if (typeof value === "string") return value;
    return "";
  };

  return (
    <>
      <div className="movie-card" style={styles.card}>
        <div style={getStatusStyle(status)}>{status}</div>
        <img
          src={posterImage || "/fallback.jpg"}
          alt={title}
          style={styles.image}
        />
        <div style={styles.content}>
          <h3 style={styles.title}>{title}</h3>
          <p style={styles.subtitle}>
            {formatList(genre)} | {(languages || []).join(", ")}
          </p>
          <p style={styles.rating}>{displayStars()}</p>
        </div>
        <div style={styles.actions}>
          <Link
            to={`/description/${id}`}
            state={{
              movie: {
                id,
                title,
                genre,
                languages,
                posterImage,
                rating,
                status,
              },
            }}
            style={styles.link}
          >
            <button className="movie-button" style={styles.button}>
              Book Now
            </button>
          </Link>
        </div>
      </div>

      <style>{`
        .movie-card:hover {
          transform: scale(1.05);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
        }

        .movie-button:hover {
          background-color: #ff3b7f;
        }
      `}</style>
    </>
  );
};

MovieCard.propTypes = {
  id: PropTypes.number.isRequired,
  title: PropTypes.string,
  genre: PropTypes.string,
  languages: PropTypes.arrayOf(PropTypes.string),
  posterImage: PropTypes.string,
  rating: PropTypes.number,
};

export default MovieCard;

const styles = {
  card: {
    width: "100%",
    maxWidth: "18rem",
    borderRadius: "1rem",
    boxShadow: "0 0.25rem 0.75rem rgba(0,0,0,0.1)",
    overflow: "hidden",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
    backgroundColor: "#fff",
    fontFamily: "Arial, sans-serif",
    margin: "1rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "22rem",
    objectFit: "cover",
    transition: "transform 0.3s ease",
  },
  content: {
    padding: "0.75rem 1rem",
    flex: "1",
  },
  title: {
    fontSize: "1.125rem",
    fontWeight: "600",
    marginBottom: "0.5rem",
    color: "#333",
  },
  subtitle: {
    fontSize: "0.875rem",
    color: "#777",
    marginBottom: "0.5rem",
  },
  rating: {
    fontSize: "0.875rem",
    fontWeight: "500",
    color: "#ff5295",
  },
  actions: {
    padding: "1rem",
    backgroundColor: "#f5f5f5",
    borderTop: "1px solid #eee",
    borderBottomLeftRadius: "1rem",
    borderBottomRightRadius: "1rem",
  },
  link: {
    textDecoration: "none",
    display: "block",
  },
  button: {
    width: "100%",
    padding: "0.75rem 1rem",
    backgroundColor: "#FF5295",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    fontSize: "1rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.3s ease, transform 0.2s ease",
  },
  statusTag: {
    position: "absolute",
    top: "0.75rem",
    right: "0.75rem",
    backgroundColor: "#ff5295",
    color: "#fff",
    padding: "0.25rem 0.75rem",
    borderRadius: "1rem",
    fontSize: "0.75rem",
    fontWeight: "bold",
  },
};
