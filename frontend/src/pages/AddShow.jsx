import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Head2 from "../components/Head2";
import Select from "react-select";
import axios from "axios";

export default function AddShow() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingShow = location.state?.show;

  const [movieID, setMovieID] = useState("");
  const [theatreID, setTheatreID] = useState("");
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [date, setDate] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [movieLanguages, setMovieLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateLimits, setDateLimits] = useState({ minDate: "", maxDate: "" });
  const [selectedMovieDuration, setSelectedMovieDuration] = useState(0);
  const [selectedMovieInterval, setSelectedMovieInterval] = useState(0);

  const [showTimes, setShowTimes] = useState([
    { start_time: "", end_time: "" },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesRes, citiesRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/movies`),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/cities`),
        ]);

        const currentDate = new Date();
        const validMovies = (moviesRes.data || []).filter(
          (m) => new Date(m.end_date) >= currentDate
        );

        setMovies(validMovies);
        setCities(citiesRes.data || []);
      } catch (err) {
        console.error("Failed to load movies or cities:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedCity) {
      setTheatres([]);
      setTheatreID("");
      return;
    }

    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/theatres/city/${selectedCity}`)
      .then((res) => setTheatres(res.data || []))
      .catch((err) => console.error("Failed to load theatres:", err));
  }, [selectedCity]);

  const toHHMM = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  useEffect(() => {
    if (editingShow) {
      setMovieID(editingShow.movie_id || "");
      setTheatreID(editingShow.theatre_id || "");
      setDate(editingShow.date ? editingShow.date.slice(0, 10) : "");
      setSelectedLanguage(editingShow.language || "");
      setShowTimes([
        {
          start_time: toHHMM(editingShow.startTime),
          end_time: toHHMM(editingShow.endTime),
        },
      ]);
      fetchMovieDates(editingShow.movie_id);
    }
  }, [editingShow]);

  const fetchMovieDates = async (movieId) => {
    if (!movieId) return;
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/movies/${movieId}`
      );
      const m = res.data;
      if (m.start_date && m.end_date) {
        const offsetDateOnly = (d) => {
          const local = new Date(d);
          const yyyy = local.getFullYear();
          const mm = String(local.getMonth() + 1).padStart(2, "0");
          const dd = String(local.getDate()).padStart(2, "0");
          return `${yyyy}-${mm}-${dd}`;
        };

        const min = offsetDateOnly(m.start_date);
        const maxDateObj = new Date(m.end_date);
        maxDateObj.setDate(maxDateObj.getDate() - 1);
        const max = offsetDateOnly(maxDateObj);
        setDateLimits({ minDate: min, maxDate: max });
      }
      setSelectedMovieDuration(m.duration || 0);
      setSelectedMovieInterval(m.interval_time || 0);
      setMovieLanguages(m.movie_languages || []);
    } catch (err) {
      console.error("Failed to fetch movie dates:", err);
    }
  };

  const handleAddShow = async () => {
    if (!movieID || !theatreID || !date || !selectedLanguage) {
      alert("Please fill all required fields.");
      return;
    }

    const now = new Date();
    const selectedDate = new Date(date);

    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/shows/theatre/${theatreID}`
      );

      const existingShows = res.data.filter(
        (show) =>
          new Date(show.date).toISOString().slice(0, 10) === date &&
          show.show_id !== editingShow?.show_id
      );

      const newShowRanges = showTimes
        .filter((st) => st.start_time && st.end_time)
        .map((st, idx) => {
          const start = new Date(`${date}T${st.start_time}:00`);
          let end = new Date(`${date}T${st.end_time}:00`);
          if (end <= start) {
            end.setDate(end.getDate() + 1);
          }
          return { start, end, index: idx };
        });

      for (const show of newShowRanges) {
        if (show.start <= now) {
          alert(`Show ${show.index + 1} starts in the past. Please adjust.`);
          return;
        }

        const local = new Date(show.start);
        if (
          local.getFullYear() !== selectedDate.getFullYear() ||
          local.getMonth() !== selectedDate.getMonth() ||
          local.getDate() !== selectedDate.getDate()
        ) {
          alert(`Show ${show.index + 1} does not fall on the selected date.`);
          return;
        }
      }

      for (let i = 0; i < newShowRanges.length; i++) {
        for (let j = i + 1; j < newShowRanges.length; j++) {
          const a = newShowRanges[i];
          const b = newShowRanges[j];
          if (a.start < b.end && a.end > b.start) {
            alert(
              `Show ${a.index + 1} conflicts with Show ${
                b.index + 1
              }. Please adjust timings.`
            );
            return;
          }
        }
      }

      for (const show of newShowRanges) {
        const hasConflict = existingShows.some((existing) => {
          const sStart = new Date(existing.start_time);
          const sEnd = new Date(existing.end_time);
          return show.start < sEnd && show.end > sStart;
        });

        if (hasConflict) {
          alert(
            `Show ${
              show.index + 1
            } conflicts with an existing show in this theatre.`
          );
          return;
        }
      }

      for (const showTime of showTimes) {
        if (!showTime.start_time || !showTime.end_time) continue;

        const startDateTime = new Date(`${date}T${showTime.start_time}:00`);
        let endDateTime = new Date(`${date}T${showTime.end_time}:00`);
        if (endDateTime <= startDateTime) {
          endDateTime.setDate(endDateTime.getDate() + 1);
        }

        const payload = {
          movie_id: Number(movieID),
          theatre_id: Number(theatreID),
          date: startDateTime.toISOString(),
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          language: selectedLanguage,
        };

        if (editingShow) {
          await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/shows/${editingShow.show_id}`,
            payload
          );
        } else {
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/shows`,
            payload
          );
        }
      }

      navigate("/listS");
    } catch (err) {
      console.error("Failed to add/update show(s):", err);
      if (err.response) {
        alert(
          `Server error: ${err.response.status}\n${JSON.stringify(
            err.response.data
          )}`
        );
      } else {
        alert("Unexpected error. Check console.");
      }
    }
  };

  const cancelClick = () => navigate("/listS");

  const addShowTime = () => {
    if (editingShow) return;
    setShowTimes([...showTimes, { start_time: "", end_time: "" }]);
  };

  const removeShowTime = (index) => {
    if (editingShow) return;
    if (showTimes.length === 1) return;
    setShowTimes(showTimes.filter((_, i) => i !== index));
  };

  const updateShowTime = (index, field, value) => {
    const updated = [...showTimes];
    updated[index][field] = value;

    if (field === "start_time" && value && selectedMovieDuration) {
      const [hours, minutes] = value.split(":").map(Number);
      const totalMinutes =
        hours * 60 + minutes + selectedMovieDuration + selectedMovieInterval;
      const endHours = Math.floor(totalMinutes / 60) % 24;
      const endMinutes = totalMinutes % 60;
      updated[index]["end_time"] = `${String(endHours).padStart(
        2,
        "0"
      )}:${String(endMinutes).padStart(2, "0")}`;
    }

    setShowTimes(updated);
  };

  if (loading) {
    return (
      <div>
        <Head2 />
        <p style={{ padding: "2rem", textAlign: "center" }}>Loading data...</p>
      </div>
    );
  }

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  return (
    <div>
      <Head2 />
      <div style={styles.container}>
        <div style={styles.formWrapper}>
          <div style={styles.formBox}>
            <p style={styles.label}>Basic Info</p>

            <Select
              styles={reactSelectStyle}
              options={movies.map((m) => ({
                value: m.movie_id,
                label: m.movie_name,
              }))}
              value={
                movies
                  .filter((m) => m.movie_id === movieID)
                  .map((m) => ({ value: m.movie_id, label: m.movie_name }))[0]
              }
              onChange={(selected) => {
                setMovieID(selected.value);
                setSelectedLanguage("");
                setDate("");
                setShowTimes([{ start_time: "", end_time: "" }]);
                setDateLimits({ minDate: "", maxDate: "" });
                setMovieLanguages([]);
                setSelectedMovieDuration(0);
                setSelectedMovieInterval(0);
                fetchMovieDates(selected.value);
              }}
              placeholder="Select Movie"
            />

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Select
                styles={reactSelectStyle2}
                options={cities.map((c) => ({
                  value: c.city_id,
                  label: c.city_name,
                }))}
                value={
                  selectedCity
                    ? {
                        value: selectedCity,
                        label: cities.find((c) => c.city_id === selectedCity)
                          ?.city_name,
                      }
                    : null
                }
                onChange={(selected) => {
                  setSelectedCity(selected.value);
                  setTheatreID("");
                }}
                placeholder="Select City"
              />

              {selectedCity && (
                <Select
                  styles={reactSelectStyle2}
                  options={theatres.map((t) => ({
                    value: t.theatre_id,
                    label: t.theatre_name,
                  }))}
                  value={
                    theatreID
                      ? {
                          value: theatreID,
                          label: theatres.find(
                            (t) => t.theatre_id === theatreID
                          )?.theatre_name,
                        }
                      : null
                  }
                  onChange={(selected) => setTheatreID(selected.value)}
                  placeholder="Select Theatre"
                />
              )}
            </div>

            {movieID && (
              <input
                type="date"
                style={styles.input}
                value={date}
                min={
                  new Date(todayStr) > new Date(dateLimits.minDate)
                    ? todayStr
                    : dateLimits.minDate
                }
                max={dateLimits.maxDate}
                onChange={(e) => {
                  setDate(e.target.value);
                  setShowTimes([{ start_time: "", end_time: "" }]);
                }}
              />
            )}

            {movieID && (
              <Select
                styles={reactSelectStyle}
                options={movieLanguages.map((lang) => ({
                  value: lang,
                  label: lang,
                }))}
                value={
                  selectedLanguage
                    ? { value: selectedLanguage, label: selectedLanguage }
                    : null
                }
                onChange={(selected) => setSelectedLanguage(selected.value)}
                placeholder="Select Language"
              />
            )}

            {movieID && date && (
              <div style={styles.showtimeBox}>
                <p style={styles.subLabel}>Showtimes</p>
                <br />
                {showTimes.map((t, idx) => (
                  <div key={idx} style={styles.showtimeItem}>
                    <input
                      type="time"
                      value={t.start_time}
                      onChange={(e) =>
                        updateShowTime(idx, "start_time", e.target.value)
                      }
                      style={styles.input}
                    />
                    <span style={styles.toText}>---</span>
                    <input
                      type="time"
                      value={t.end_time}
                      readOnly
                      style={{
                        ...styles.input,
                        backgroundColor: "#eee",
                        cursor: "not-allowed",
                      }}
                    />
                    {!editingShow && (
                      <button
                        type="button"
                        onClick={() => removeShowTime(idx)}
                        style={styles.removeButton}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                {!editingShow && (
                  <button
                    type="button"
                    onClick={addShowTime}
                    style={styles.addTimingButton}
                  >
                    + Add Another Showtime
                  </button>
                )}
              </div>
            )}

            <div style={styles.buttonsRow}>
              <button style={styles.addButton} onClick={handleAddShow}>
                {editingShow ? "Update" : "Add"}
              </button>
              <button style={styles.cancelButton} onClick={cancelClick}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const reactSelectStyle = {
  control: (base) => ({
    ...base,
    marginBottom: "1rem",
    borderRadius: "5px",
    padding: "2px",
  }),
};

const reactSelectStyle2 = {
  control: (base) => ({
    ...base,
    marginBottom: "1rem",
    borderRadius: "5px",
    padding: "2px",
    width: "16rem",
  }),
};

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
  breadcrumbLink: {
    color: "grey",
    textDecoration: "none",
  },
  currentBreadcrumb: {
    color: "#000",
    fontWeight: "500",
  },
  formWrapper: {
    width: "100%",
    maxWidth: "600px",
  },
  formBox: {
    display: "flex",
    flexDirection: "column",
    gap: "1.2rem",
    background: "#f9f9f9",
    padding: "2rem",
    borderRadius: "0.5rem",
    border: "1px solid #e5e7eb",
  },
  label: {
    fontWeight: "600",
    fontSize: "1.4rem",
  },
  subLabel: {
    // fontWeight: "600",
    fontSize: "1.2rem",
  },
  input: {
    height: "2.5rem",
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
    flex: "1",
  },
  showtimeBox: {
    border: "0.1rem #A1A2A4 solid",
    padding: "1rem",
    borderRadius: "0.3rem",
    background: "#fff",
  },
  timingRow: {
    display: "flex",
    gap: "1rem",
    marginBottom: "0.5rem",
    flexWrap: "wrap",
  },
  timingItem: {
    fontSize: "0.95rem",
    marginTop: "0.2rem",
  },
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
  showtimesContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: "1rem",
    // marginBottom: "1rem",
    alignItems: "center",
  },

  showtimeItem: {
    display: "flex",
    alignItems: "center",
    gap: "2rem",
    marginBottom: "0.5rem",
  },

  toText: {
    fontSize: "1.5rem",
    color: "#333",
  },

  removeButton: {
    backgroundColor: "#FF5295",
    color: "#fff",
    fontWeight: "600",
    padding: "0.3rem 0.5rem",
    border: "none",
    borderRadius: "0.3rem",
    cursor: "pointer",
    fontSize: "1.1rem",
  },

  addTimingButton: {
    backgroundColor: "#FF5295",
    color: "#fff",
    border: "none",
    borderRadius: "0.3rem",
    padding: "0.5rem 1rem",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "1rem",
    marginTop: "1rem",
  },
};
