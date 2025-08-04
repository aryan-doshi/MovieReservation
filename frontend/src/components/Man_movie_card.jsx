import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Man_movie_card({ movie, getMoviesList }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showEditConfirm, setShowEditConfirm] = useState(false);
  const navigate = useNavigate();

  const toggleDropdown = () => setShowDropdown(!showDropdown);

  const handleEditClick = () => {
    setShowEditConfirm(true);
    setShowDropdown(false);
  };

  const confirmEdit = () => {
    navigate("/addM", { state: { movie } });
  };

  const confirmDelete = () => {
    setShowConfirm(true);
    setShowDropdown(false);
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/movies/${id}`,
        { method: "DELETE" }
      );
      if (!response.ok) throw new Error("Failed to delete movie");
      getMoviesList();
      setShowConfirm(false);
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "now showing":
        return {
          backgroundColor: "#BCFFCB",
          color: "#065F46",
          padding: "0.4rem",
          borderRadius: "1rem",
          fontSize: "0.7rem",
          fontWeight: 600,
        };
      case "upcoming":
        return {
          backgroundColor: "#FEF3C7",
          color: "#92400E",
          padding: "0.4rem",
          borderRadius: "1rem",
          fontSize: "0.7rem",
          fontWeight: 600,
        };
      case "expired":
        return {
          backgroundColor: "#FECACA",
          color: "#991B1B",
          padding: "0.4rem",
          borderRadius: "1rem",
          fontSize: "0.7rem",
          fontWeight: 600,
        };
      default:
        return {
          backgroundColor: "#E5E7EB",
          color: "#374151",
          padding: "0.4rem",
          borderRadius: "1rem",
          fontSize: "0.7rem",
          fontWeight: 600,
        };
    }
  };

  const today = new Date();
  const start = new Date(movie?.start_date);
  const end = new Date(movie?.end_date);
  let status = "Upcoming";
  if (today >= start && today <= end) status = "Now Showing";
  else if (today > end) status = "Expired";

  return (
    <>
      <div style={styles.cardContainer}>
        <div style={styles.card}>
          <div style={styles.imageWrapper}>
            <img
              src={movie?.poster_url || "/images/inception.png"}
              alt="Movie Poster"
              style={styles.image}
            />
          </div>
          <div style={styles.content}>
            <div style={styles.details}>
              <div style={styles.tagsRow}>
                <span style={getStatusStyle(status)}>{status}</span>
              </div>
              <p style={styles.title}>{movie?.movie_name}</p>
              <div style={styles.languageTags}>
                {movie?.movie_languages?.map((lang, idx) => (
                  <span key={idx} style={styles.languageTag}>
                    {lang}
                  </span>
                ))}
              </div>
              <div style={styles.genreTags}>
                {(movie?.movie_genres || []).map((genre, idx) => (
                  <span key={idx} style={styles.gT}>
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            <div style={styles.menuWrapper}>
              <img
                src="/images/dots_icon.png"
                alt="Options"
                onClick={toggleDropdown}
                style={styles.menuIcon}
              />
              {showDropdown && (
                <div style={styles.dropdown}>
                  <div style={styles.dropdownItem} onClick={handleEditClick}>
                    <img
                      src="/images/pencil_icon.png"
                      alt="Edit"
                      style={styles.dropdownIcon}
                    />
                    <span style={styles.dropdownText}>Edit</span>
                  </div>
                  <div style={styles.dropdownItem} onClick={confirmDelete}>
                    <img
                      src="/images/delete_icon.png"
                      alt="Delete"
                      style={styles.dropdownIcon}
                    />
                    <span style={styles.dropdownText}>Delete</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div style={styles.confirmOverlay}>
          <div style={styles.confirmModal}>
            <p>
              This movie may have shows assigned. Are you sure you want to
              delete this movie?
            </p>
            <div style={styles.confirmButtons}>
              <button
                style={styles.confirmYes}
                onClick={() => handleDelete(movie?.movie_id)}
              >
                Yes
              </button>
              <button
                style={styles.confirmNo}
                onClick={() => setShowConfirm(false)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditConfirm && (
        <div style={styles.confirmOverlay}>
          <div style={styles.confirmModal}>
            <p>
              This movie may have shows assigned. Are you sure you want to edit
              this movie?
            </p>
            <div style={styles.confirmButtons}>
              <button style={styles.confirmYes} onClick={confirmEdit}>
                Yes
              </button>
              <button
                style={styles.confirmNo}
                onClick={() => setShowEditConfirm(false)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  cardContainer: {
    border: "1px solid #E0DFDF",
    borderRadius: "1rem",
    marginBottom: "1rem",
    backgroundColor: "#fff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  card: {
    display: "flex",
    alignItems: "center",
    height: "8rem",
    cursor: "pointer",
  },
  imageWrapper: {
    height: "8rem",
    width: "8rem",
    flexShrink: 0,
  },
  image: {
    height: "100%",
    width: "100%",
    objectFit: "cover",
    borderTopLeftRadius: "1rem",
    borderBottomLeftRadius: "1rem",
  },
  content: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flex: 1,
    padding: "1rem",
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    flex: 1,
  },
  tagsRow: {
    display: "flex",
    gap: "0.4rem",
  },
  title: {
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#111827",
    margin: 0,
  },
  languageTags: {
    display: "flex",
    gap: "0.4rem",
    flexWrap: "wrap",
  },
  languageTag: {
    backgroundColor: "#e5e7eb",
    color: "black",
    fontSize: "0.75rem",
    padding: "0.2rem 0.8rem",
    borderRadius: "0.5rem",
    fontWeight: 500,
  },
  gT: {
    backgroundColor: "lightgrey",
    color: "black",
    fontSize: "0.75rem",
    padding: "0.2rem 0.8rem",
    borderRadius: "0.5rem",
    fontWeight: 500,
  },
  genre: {
    fontSize: "0.8rem",
    color: "#4B5563",
    marginTop: "0.2rem",
    fontWeight: 500,
  },
  genreTags: {
    display: "flex",
    gap: "0.4rem",
    flexWrap: "wrap",
    marginTop: "0.3rem",
  },
  menuWrapper: {
    top: "2.5rem",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingRight: "0.5rem",
  },
  menuIcon: {
    width: "1.5rem",
    cursor: "pointer",
    padding: "0.3rem",
    borderRadius: "0.3rem",
    transition: "background-color 0.2s ease",
  },
  dropdown: {
    position: "absolute",
    top: "2rem",
    right: 0,
    backgroundColor: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: "0.5rem",
    padding: "0.5rem 0",
    width: "10rem",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    zIndex: 10,
  },
  dropdownItem: {
    display: "flex",
    alignItems: "center",
    padding: "0.6rem 1rem",
    fontSize: "0.9rem",
    fontWeight: 500,
    color: "#111827",
    cursor: "pointer",
    transition: "background-color 0.2s ease",
  },
  dropdownIcon: {
    width: "1rem",
    height: "1rem",
    marginRight: "0.75rem",
  },
  dropdownText: {
    fontSize: "1rem",
    fontWeight: 500,
  },
  confirmOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  confirmModal: {
    backgroundColor: "#fff",
    padding: "1.5rem",
    borderRadius: "0.75rem",
    textAlign: "center",
    width: "300px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
  },
  confirmButtons: {
    display: "flex",
    justifyContent: "space-around",
    marginTop: "1rem",
  },
  confirmYes: {
    backgroundColor: "#EF4444",
    color: "white",
    border: "none",
    padding: "0.5rem 1.2rem",
    borderRadius: "0.4rem",
    cursor: "pointer",
    fontWeight: 600,
    transition: "background 0.2s ease",
  },
  confirmNo: {
    backgroundColor: "#9CA3AF",
    color: "white",
    border: "none",
    padding: "0.5rem 1.2rem",
    borderRadius: "0.4rem",
    cursor: "pointer",
    fontWeight: 600,
    transition: "background 0.2s ease",
  },
};
