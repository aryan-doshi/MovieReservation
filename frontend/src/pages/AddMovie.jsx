import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Head2 from "../components/Head2";
import LanguageDropdown from "../components/LanguageDropdown";
import GenreDropdown from "../components/GenreDropdown";

export default function AddMovie() {
  const navigate = useNavigate();
  const location = useLocation();
  const editMovie = location.state?.movie;

  const [title, setTitle] = useState(editMovie?.movie_name || "");
  const [description, setDescription] = useState(
    editMovie?.movie_description || ""
  );
  const [genre, setGenre] = useState(editMovie?.movie_genres || []);
  const [languages, setLanguages] = useState(editMovie?.movie_languages || []);

  const [posterImage, setPosterImage] = useState(editMovie?.poster_url || "");
  const [duration, setDuration] = useState(
    editMovie?.duration?.toString() || ""
  );
  const [intervalTime, setIntervalTime] = useState(
    editMovie?.interval_time?.toString() || ""
  );
  const [pricing, setPricing] = useState(editMovie?.pricing?.toString() || "");

  const formatDate = (isoString) => {
    return isoString ? new Date(isoString).toLocaleDateString("en-CA") : "";
  };

  const [startDate, setStartDate] = useState(formatDate(editMovie?.start_date));
  const [endDate, setEndDate] = useState(formatDate(editMovie?.end_date));

  const [posterFileName, setPosterFileName] = useState("");

  const handlePosterUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to upload image.");
      }

      const data = await res.json();
      setPosterImage(data.url);
      setPosterFileName(file.name);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload image. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!genre || genre.length === 0) {
      alert("Please select at least one genre.");
      return;
    }

    if (!languages || languages.length === 0) {
      alert("Please select at least one language.");
      return;
    }

    if (!posterImage) {
      alert("Please upload a poster image.");
      return;
    }

    if (!startDate || !endDate) {
      alert("Please select both start and end dates.");
      return;
    }

    const durationNumber = Number(duration);
    if (isNaN(durationNumber) || durationNumber < 60 || durationNumber > 300) {
      alert("Duration must be a number between 60 and 300 minutes.");
      return;
    }

    const intervalNumber = Number(intervalTime);
    if (isNaN(intervalNumber) || intervalNumber < 0 || intervalNumber > 60) {
      alert("Interval time must be a number between 0 and 60 minutes.");
      return;
    }

    const pricingNumber = Number(pricing);
    if (isNaN(pricingNumber) || pricingNumber <= 0) {
      alert("Pricing must be a valid positive number.");
      return;
    }

    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);

    if (end < start) {
      alert("End date cannot be before start date.");
      return;
    }

    const movieData = {
      movie_name: title,
      movie_description: description,
      movie_genres: genre,
      movie_languages: languages,
      poster_url: posterImage,
      duration: durationNumber,
      interval_time: intervalNumber,
      pricing: pricingNumber,
      start_date: start.toISOString(),
      end_date: end.toISOString(),
    };

    try {
      const method = editMovie ? "PUT" : "POST";
      const url = editMovie
        ? `${import.meta.env.VITE_API_BASE_URL}/movies/${editMovie.movie_id}`
        : `${import.meta.env.VITE_API_BASE_URL}/movies`;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movieData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save movie");
      }

      const result = await response.json();
      console.log(`${editMovie ? "Movie updated" : "Movie created"}:`, result);
      navigate("/listM");
    } catch (error) {
      console.error("Error:", error.message);
    }
  };

  const cancelClick = async () => {
    if (posterFileName) {
      try {
        await fetch(`${import.meta.env.VITE_API_BASE_URL}/deleteImage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: posterFileName }),
        });
      } catch (err) {
        console.warn("Failed to delete image:", err);
      }
    }
    navigate("/listM");
  };

  const today = new Date();
  var yyyy = today.getFullYear();
  var mm = String(today.getMonth() + 1).padStart(2, "0");
  var dd = String(today.getDate()).padStart(2, "0");
  var todayStr = `${yyyy}-${mm}-${dd}`;

  const getEndDateMin = () => {
    if (startDate) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + 1);
      return date.toISOString().split("T")[0];
    }
    return todayStr;
  };

  return (
    <div>
      <Head2 />
      <nav style={styles.breadcrumb}>
        <p
          style={{
            ...styles.breadcrumbLink,
            cursor: "pointer",
            display: "inline",
          }}
          onClick={() => navigate("/home")}
        >
          Home
        </p>
        <span>/</span>
        <p
          style={{
            ...styles.breadcrumbLink,
            cursor: "pointer",
            display: "inline",
          }}
          onClick={() => navigate("/listM")}
        >
          Movie Management
        </p>
        <span>/</span>
        <span style={styles.currentBreadcrumb}>
          {editMovie ? "Edit Movie" : "Add New Movie"}
        </span>
      </nav>

      <form onSubmit={handleSubmit} style={styles.container}>
        <div style={styles.formWrapper}>
          <div style={styles.formBox}>
            <h2 style={styles.label}>Movie Details</h2>

            <input
              type="text"
              placeholder="Movie Title *"
              style={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Movie Description *"
              style={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <div style={styles.selectRow}>
              <GenreDropdown selected={genre} setSelected={setGenre} />
              <LanguageDropdown
                selected={languages}
                setSelected={setLanguages}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <input
                type="text"
                placeholder="Duration (minutes) *"
                style={styles.input}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Interval Time (minutes) *"
                style={styles.input}
                value={intervalTime}
                onChange={(e) => setIntervalTime(e.target.value)}
                required
              />
            </div>

            <input
              type="text"
              placeholder="Pricing (INR)"
              style={styles.input}
              value={pricing}
              onChange={(e) => setPricing(e.target.value)}
              required
            />

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <input
                type="date"
                style={styles.input2}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                min={todayStr}
              />
              <input
                type="date"
                style={styles.input2}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                min={getEndDateMin()}
              />
            </div>

            <p style={styles.posterSection}>Upload Poster:</p>
            <div style={styles.posterUpload}>
              <input
                type="file"
                accept="image/*"
                onChange={handlePosterUpload}
                style={styles.fileInput}
                // required
              />
              {posterImage ? (
                <img
                  src={posterImage}
                  alt="Poster"
                  style={styles.posterImage}
                />
              ) : (
                <>
                  <img
                    src="/images/upload.png"
                    alt="Upload"
                    style={{ width: "2rem" }}
                  />
                  <p style={styles.uploadText}>Upload Movie Poster</p>
                </>
              )}
            </div>

            <div style={styles.buttonsRow}>
              <button type="submit" style={styles.addButton}>
                {editMovie ? "Update" : "Add"}
              </button>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={cancelClick}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    padding: "2rem",
  },
  breadcrumb: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    margin: "1rem 2rem",
    fontSize: "0.95rem",
  },
  breadcrumbLink: { color: "grey", textDecoration: "none" },
  currentBreadcrumb: { color: "#000", fontWeight: "500" },
  formWrapper: { width: "100%", maxWidth: "600px" },
  formBox: {
    display: "flex",
    flexDirection: "column",
    gap: "1.2rem",
    background: "#f9f9f9",
    padding: "2rem",
    borderRadius: "0.5rem",
    border: "1px solid #e5e7eb",
  },
  label: { fontWeight: "600", fontSize: "1.4rem", marginBottom: "0.5rem" },
  input: {
    height: "2.5rem",
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
  },
  input2: {
    height: "2.5rem",
    width: "13rem",
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
  },
  textarea: {
    minHeight: "6rem",
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
  },
  selectRow: { display: "flex", gap: "1rem", flexWrap: "wrap" },
  posterSection: { fontWeight: "600" },
  posterUpload: {
    width: "9rem",
    height: "6rem",
    border: "0.1rem #5A5A61 dotted",
    borderRadius: "1rem",
    paddingTop: "1rem",
    textAlign: "center",
    position: "relative",
    overflow: "hidden",
  },
  posterImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "1rem",
  },
  fileInput: {
    opacity: 0,
    position: "absolute",
    width: "100%",
    height: "100%",
    cursor: "pointer",
  },
  uploadText: { fontSize: "12px", color: "#6B7280" },
  buttonsRow: {
    display: "flex",
    gap: "1rem",
    justifyContent: "flex-end",
    marginTop: "1rem",
  },
  addButton: {
    backgroundColor: "#FF5295",
    color: "#fff",
    fontWeight: "600",
    width: "6rem",
    height: "2.5rem",
    border: "none",
    borderRadius: "0.3rem",
    cursor: "pointer",
  },
  cancelButton: {
    backgroundColor: "#fff",
    color: "black",
    fontWeight: "600",
    width: "6rem",
    height: "2.5rem",
    border: "0.1rem solid #FF5295",
    borderRadius: "0.3rem",
    cursor: "pointer",
  },
};
