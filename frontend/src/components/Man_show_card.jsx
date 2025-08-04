import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Man_show_card({
  show,
  getShowsList,
  movies,
  theatres,
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmEdit, setConfirmEdit] = useState(false);
  const navigate = useNavigate();

  const toggleDropdown = () => setShowDropdown((prev) => !prev);

  const movie = movies.find((m) => m.movie_id === show.movie_id);
  const theatre = theatres.find((t) => t.theatre_id === show.theatre_id);

  const handleDelete = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/shows/${show?.show_id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete show");
      } else {
        getShowsList();
      }
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setConfirmDelete(false);
    }
  };

  const handleEdit = () => {
    navigate("/addS", {
      state: {
        show: {
          show_id: show.show_id,
          movie_id: show.movie_id,
          theatre_id: show.theatre_id,
          date: show.date,
          language: show.language,
          startTime: show.start_time,
          endTime: show.end_time,
          movie_name: movie?.movie_name || "",
          theatre_name: theatre?.theatre_name || "",
          poster_url: movie?.poster_url || "",
        },
      },
    });
  };

  const formatDate = (isoString) => {
    const dateObj = new Date(isoString);
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString("default", { month: "long" });

    const getSuffix = (d) => {
      if (d >= 11 && d <= 13) return "th";
      const last = d % 10;
      return last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th";
    };

    return `${day}${getSuffix(day)} ${month}`;
  };

  const formatTime = (start, end) => {
    const opts = { hour: "2-digit", minute: "2-digit" };
    const s = new Date(start).toLocaleTimeString([], opts);
    return `${s}`;
  };

  return (
    <div style={styles.cardContainer}>
      <div style={styles.card}>
        <div style={styles.imageWrapper}>
          <img
            src={movie?.poster_url || "/images/default_poster.png"}
            alt="Movie Poster"
            style={styles.image}
          />
        </div>
        <div style={styles.content}>
          <div style={styles.details}>
            <div style={{ display: "flex", gap: "1rem" }}>
              <p style={styles.title}>{movie?.movie_name || "Unknown Movie"}</p>
              <p style={styles.date}>{formatDate(show.date)}</p>
            </div>
            <p style={styles.genre}>
              {theatre?.theatre_name || "Unknown Theatre"}
            </p>
            <div style={styles.languageTags}>
              <span style={styles.languageTag}>
                {formatTime(show.start_time)} - {formatTime(show.end_time)}
              </span>
            </div>
            <p style={styles.genre}>{show.language}</p>
          </div>

          <div style={styles.menuWrapper}>
            <img
              src="/images/dots_icon.png"
              alt="Options"
              style={styles.dotIcon}
              onClick={toggleDropdown}
            />
            {showDropdown && (
              <div style={styles.dropdown}>
                <div
                  style={styles.dropdownItem}
                  // onClick={() => {
                  //   setConfirmEdit(true);
                  //   setShowDropdown(false);
                  // }}
                  onClick={() => {
                    const now = new Date();

                    const isMovieDeleted = !movie;
                    const isTheatreInactive =
                      !theatre || theatre?.theatre_status === false;
                    const isMovieExpired =
                      movie?.end_date && new Date(movie.end_date) < now;
                    const isShowOver = new Date(show.end_time) < now;

                    let alertMsg = "";

                    if (isMovieDeleted || isMovieExpired) {
                      alertMsg = "Movie is no longer active.";
                    } else if (isTheatreInactive) {
                      alertMsg = "Theatre is no longer active.";
                    } else if (isShowOver) {
                      alertMsg = "Show is no longer active.";
                    }

                    if (alertMsg) {
                      alert(alertMsg);
                    } else {
                      setConfirmEdit(true);
                    }

                    setShowDropdown(false);
                  }}
                >
                  <img
                    src="/images/pencil_icon.png"
                    alt="Edit"
                    style={styles.dropdownIcon}
                  />
                  <span style={styles.dropdownText}>Edit</span>
                </div>
                <div
                  style={styles.dropdownItem}
                  onClick={() => {
                    setConfirmDelete(true);
                    setShowDropdown(false);
                  }}
                >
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

      {confirmDelete && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <p>Are you sure you want to delete this show?</p>
            <div style={styles.modalActions}>
              <button onClick={handleDelete} style={styles.confirmButton}>
                Yes
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                style={styles.cancelButton}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmEdit && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <p>Are you sure you want to edit this show?</p>
            <div style={styles.modalActions}>
              <button onClick={handleEdit} style={styles.confirmButton}>
                Yes
              </button>
              <button
                onClick={() => setConfirmEdit(false)}
                style={styles.cancelButton}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  cardContainer: {
    border: "#E0DFDF solid 0.05rem",
    borderRadius: "1rem",
    marginBottom: "1rem",
  },
  card: {
    display: "flex",
    alignItems: "center",
    height: "8rem",
  },
  imageWrapper: {
    height: "8rem",
    display: "flex",
    alignItems: "center",
  },
  image: {
    height: "100%",
    borderTopLeftRadius: "0.6rem",
    borderBottomLeftRadius: "0.6rem",
    width: "10rem",
  },
  content: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flex: 1,
    marginLeft: "1rem",
    marginTop: "1rem",
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: "0.2rem",
    flex: 1,
  },
  title: {
    fontSize: "1.3rem",
    fontWeight: 700,
    color: "black",
    margin: 0,
  },
  date: {
    fontSize: "1.3rem",
    fontWeight: 400,
    color: "black",
    margin: 0,
  },
  languageTags: {
    display: "flex",
    gap: "0.5rem",
    flexWrap: "wrap",
    marginTop: "0.1rem",
  },
  languageTag: {
    backgroundColor: "#fef2f2",
    color: "#9b2c2c",
    fontSize: "0.8rem",
    padding: "0.3rem 0.75rem",
    borderRadius: "0.75rem",
    fontWeight: 600,
    border: "1px solid #fbd5d5",
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
  },

  genre: {
    fontSize: "0.8rem",
    color: "black",
    marginTop: "0.1rem",
    fontWeight: 500,
  },
  menuWrapper: {
    position: "relative",
    cursor: "pointer",
    right: "1rem",
  },
  dotIcon: {
    width: "1.5rem",
    height: "1.5rem",
  },
  dropdown: {
    position: "absolute",
    right: 0,
    backgroundColor: "#fff",
    border: "#E0DFDF solid 0.05rem",
    borderRadius: "0.75rem",
    padding: "0.5rem",
    width: "12rem",
    zIndex: 10,
  },
  dropdownItem: {
    display: "flex",
    alignItems: "center",
    padding: "0.6rem 1rem",
    borderRadius: "0.5rem",
    cursor: "pointer",
  },
  dropdownIcon: {
    width: "1rem",
    height: "1rem",
    marginRight: "0.75rem",
  },
  dropdownText: {
    fontSize: "1rem",
    color: "black",
    fontWeight: 500,
  },

  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    backgroundColor: "#fff",
    padding: "1.5rem",
    borderRadius: "0.75rem",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    textAlign: "center",
    minWidth: "280px",
  },
  modalActions: {
    marginTop: "1rem",
    display: "flex",
    justifyContent: "center",
    gap: "1rem",
  },
  confirmButton: {
    backgroundColor: "#dc3545",
    color: "white",
    padding: "0.5rem 1rem",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
  },
  cancelButton: {
    backgroundColor: "#6c757d",
    color: "white",
    padding: "0.5rem 1rem",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
  },
};
