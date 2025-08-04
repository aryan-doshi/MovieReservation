import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function MovieShowSelection() {
  const { id } = useParams();
  const [selectedDate, setSelectedDate] = useState(null);
  const [movie, setMovie] = useState(null);
  const [movieError, setMovieError] = useState(null);
  const [shows, setShows] = useState([]);
  const [theatres, setTheatres] = useState({});
  const [showsError, setShowsError] = useState(null);
  const scrollRef = useRef(null);
  const localCityId = localStorage.getItem("selectedCityId");

  const DATES_PER_PAGE = 4;
  const [datePage, setDatePage] = useState(0);

  const transformMovie = (m) => ({
    id: m.movie_id,
    title: m.movie_name,
    description: m.movie_description,
    posterImage: m.poster_url,
    runtime: m.duration,
    genre: m.movie_genres?.join(", ") || "",
    languages: m.movie_languages || [],
    startDate: new Date(m.start_date),
    endDate: new Date(m.end_date),
    rating: m.average_rating?.toFixed(1) || "0.0",
  });

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/movies/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Movie not found");
        return res.json();
      })
      .then((data) => setMovie(transformMovie(data)))
      .catch((err) => {
        console.error("Failed to load movie:", err);
        setMovieError("Could not load movie details.");
      });
  }, [id]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/shows`)
      .then((res) => {
        if (!res.ok) throw new Error("Error fetching shows");
        return res.json();
      })
      .then((data) => {
        const allShows = Array.isArray(data.data) ? data.data : data;
        const filtered = allShows.filter(
          (show) => String(show.movie_id) === String(id)
        );
        setShows(filtered);

        const theatreIds = [...new Set(filtered.map((s) => s.theatre_id))];
        theatreIds.forEach((tId) => {
          fetch(`${import.meta.env.VITE_API_BASE_URL}/theatres/${tId}`)
            .then((res) => res.json())
            .then((tData) => {
              if (tData.theatre_status === true) {
                setTheatres((prev) => ({ ...prev, [tId]: tData }));
              }
            });
        });
      })
      .catch((err) => {
        console.error("Error:", err);
        setShowsError("Could not load shows.");
      });
  }, [id]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allDates = [];
  if (movie) {
    const adjustedEndDate = new Date(movie.endDate);
    adjustedEndDate.setDate(adjustedEndDate.getDate() - 1);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstDate = movie.startDate > today ? movie.startDate : today;

    let currentDate = new Date(firstDate);
    while (currentDate <= adjustedEndDate) {
      allDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  const totalPages = Math.ceil(allDates.length / DATES_PER_PAGE);
  const paginatedDates = allDates.slice(
    datePage * DATES_PER_PAGE,
    datePage * DATES_PER_PAGE + DATES_PER_PAGE
  );

  useEffect(() => {
    if (!scrollRef.current || !allDates.length) return;
    const todayIndex = allDates.findIndex(
      (d) => d.toDateString() === new Date().toDateString()
    );
    if (todayIndex >= 0) {
      scrollRef.current.scrollTo({
        left: todayIndex * 96,
        behavior: "auto",
      });
    }
  }, [allDates]);

  if (movieError) return <div style={{ color: "red" }}>{movieError}</div>;
  if (!movie) return <div>Loading movie details...</div>;

  const groupedShows = shows.reduce((acc, show) => {
    const key = `${show.theatre_id}_${show.date}`;
    if (!acc[key]) {
      acc[key] = {
        theatre_id: show.theatre_id,
        date: show.date,
        shows: [],
      };
    }
    acc[key].shows.push(show);
    return acc;
  }, {});

  return (
    <div style={styles.container}>
      <div style={styles.posterAndInfo}>
        <img src={movie.posterImage} alt={movie.title} style={styles.poster} />
        <div style={styles.movieInfo}>
          <h1>{movie.title}</h1>
          <p style={styles.metaText}>
            {movie.runtime} min | {movie.genre} | User Rating {movie.rating}/5 |{" "}
            {movie.languages.join(", ")}
          </p>
          <p>{movie.description}</p>

          <div style={styles.paginationControls}>
            <button
              onClick={() => {
                setDatePage((prev) => Math.max(0, prev - 1));
                setSelectedDate(null);
              }}
              disabled={datePage === 0}
              style={styles.navButton(datePage === 0)}
            >
              ← Prev
            </button>

            <button
              onClick={() => {
                setDatePage((prev) => Math.min(totalPages - 1, prev + 1));
                setSelectedDate(null);
              }}
              disabled={(datePage + 1) * DATES_PER_PAGE >= allDates.length}
              style={styles.navButton(
                (datePage + 1) * DATES_PER_PAGE >= allDates.length
              )}
            >
              Next →
            </button>
          </div>

          <div ref={scrollRef} style={styles.dateList}>
            {paginatedDates.map((dateObj, index) => {
              const dateStr = dateObj.toDateString();

              const hasShowsForDate = shows.some((show) => {
                const showDate = new Date(show.date).toDateString();
                const theatre = theatres[show.theatre_id];
                return (
                  showDate === dateStr &&
                  theatre &&
                  theatre.theatre_status === true &&
                  String(theatre.city_id) === String(localCityId) &&
                  new Date(show.start_time) > new Date()
                );
              });

              const isSelected = selectedDate?.toDateString() === dateStr;

              return (
                <div
                  key={index}
                  onClick={() => hasShowsForDate && setSelectedDate(dateObj)}
                  style={styles.dateBox(isSelected, hasShowsForDate)}
                >
                  <p style={{ margin: 0, fontWeight: "bold" }}>
                    {dateObj.toLocaleString("default", { month: "short" })}
                  </p>
                  <p style={{ margin: 0, fontSize: "1.2rem" }}>
                    {dateObj.getDate()}
                  </p>
                  <p style={{ margin: 0 }}>
                    {dateObj.toLocaleString("default", { weekday: "short" })}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedDate &&
        (() => {
          const showsForSelectedDate = Object.values(groupedShows).filter(
            (group) => {
              const groupDate = new Date(group.date);
              if (groupDate.toDateString() !== selectedDate.toDateString())
                return false;
              const theatre = theatres[group.theatre_id];
              return (
                theatre &&
                theatre.theatre_status === true &&
                String(theatre.city_id) === String(localCityId)
              );
            }
          );

          const showsWithValidTimes = showsForSelectedDate
            .map(({ theatre_id, date, shows }) => {
              const validShows = shows
                .filter((show) => new Date(show.start_time) > new Date())
                .sort(
                  (a, b) => new Date(a.start_time) - new Date(b.start_time)
                );
              if (!validShows.length) return null;

              const theatre = theatres[theatre_id];
              return (
                <div key={`${theatre_id}-${date}`} style={styles.showCard}>
                  <img
                    src={theatre?.theatre_logo || "/placeholder.jpg"}
                    alt={theatre?.theatre_name || "Theatre"}
                    style={styles.theatreImg}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                      {theatre?.theatre_name || "Unknown Theatre"}
                      {", "}
                      {theatre?.theatre_location || "Unknown Theatre"}
                    </p>
                    {/* <p>{new Date(date).toDateString()}</p> */}
                    <div
                      style={{
                        marginTop: "0.5rem",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                      }}
                    >
                      {validShows.map((show) => (
                        <Link
                          key={show.show_id}
                          to={`/seatselect/${show.show_id}`}
                          style={{ textDecoration: "none" }}
                        >
                          <button style={styles.button}>
                            {/* {show?.language}
                            <br /> */}
                            {new Date(show.start_time).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            -{" "}
                            {new Date(show.end_time).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </button>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
            .filter(Boolean);

          return (
            <div>
              <p style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                Available Shows on{" "}
                {selectedDate.toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              {showsError ? (
                <div style={{ color: "red" }}>{showsError}</div>
              ) : showsWithValidTimes.length > 0 ? (
                showsWithValidTimes
              ) : (
                <p>No shows available for this date.</p>
              )}
            </div>
          );
        })()}
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "2rem",
    padding: "1rem",
  },
  posterAndInfo: {
    display: "flex",
    flexWrap: "wrap",
    gap: "2rem",
  },
  poster: {
    width: "300px",
    height: "450px",
    objectFit: "cover",
    borderRadius: "12px",
  },
  movieInfo: {
    margin: "1rem 0",
    flex: 1,
  },
  metaText: {
    fontSize: "1.1rem",
    color: "#555",
    margin: "0.5rem 0",
  },
  dateList: {
    display: "flex",
    overflowX: "auto",
    gap: "1rem",
    marginTop: "1.5rem",
    paddingBottom: "0.5rem",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
  },
  dateBox: (isSelected, isEnabled) => ({
    width: "5rem",
    height: "7rem",
    textAlign: "center",
    borderRadius: "1rem",
    cursor: isEnabled ? "pointer" : "not-allowed",
    backgroundColor: isSelected ? "#FF5295" : isEnabled ? "#ffffff" : "#f2f2f2",
    color: isSelected ? "#ffffff" : isEnabled ? "#333" : "#bbb",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: isSelected
      ? "0 4px 12px rgba(255, 82, 149, 0.5)"
      : "0 2px 6px rgba(0, 0, 0, 0.05)",
    transition: "all 0.2s ease-in-out",
    border: isSelected
      ? "2px solid #FF5295"
      : isEnabled
      ? "1px solid #ddd"
      : "1px solid #e0e0e0",
    transform: isSelected ? "scale(1.05)" : "none",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  }),
  showCard: {
    width: "100%",
    display: "flex",
    gap: "1.25rem",
    padding: "1rem",
    border: "1px solid #ddd",
    borderRadius: "0.75rem",
    marginBottom: "1rem",
    alignItems: "center",
    backgroundColor: "#fafafa",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
  theatreImg: {
    width: "100px",
    height: "100px",
    objectFit: "cover",
    borderRadius: "0.5rem",
  },
  button: {
    width: "10.3125rem",
    height: "2.5rem",
    borderRadius: "0.9375rem",
    border: "1px solid",
    opacity: 0.7,
    color: "#4CAF50",
    backgroundColor: "white",
    fontSize: "1rem",
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  paginationControls: {
    display: "flex",
    gap: "13.5rem",
    alignItems: "center",
    marginTop: "1rem",
    marginBottom: "0.5rem",
  },
  navButton: (disabled) => ({
    padding: "0.5rem 1rem",
    backgroundColor: disabled ? "#ccc" : "#FF5295",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: disabled ? "not-allowed" : "pointer",
    fontWeight: "bold",
    transition: "all 0.2s ease-in-out",
  }),
};
