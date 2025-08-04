import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer";
import ProfileHistory from "./ProfileHistory";
import HeadProfile from "./HeadProfile";

export default function History_Page() {
  const [bookings, setBookings] = useState([]);
  const [shows, setShows] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [cities, setCities] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("id");
    if (!userId) return;

    const fetchData = async () => {
      try {
        // Get bookings for the user
        const bookingsRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/bookings/user/${userId}`
        );
        if (!bookingsRes.ok) throw new Error("Failed to fetch bookings");
        const bookingsData = await bookingsRes.json();
        const successfulBookings = Array.isArray(bookingsData)
          ? bookingsData.filter((b) => b.status === "success")
          : [];
        setBookings(successfulBookings);

        // Get all shows
        const showsRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/shows`
        );
        if (!showsRes.ok) throw new Error("Failed to fetch shows");
        const showsData = await showsRes.json();

        // Only keep shows that match bookings
        const bookedShowIds = successfulBookings.map((b) => b.show_id);
        const relevantShows = showsData.filter((s) =>
          bookedShowIds.includes(s.show_id)
        );
        setShows(relevantShows);

        // Get all movies
        const moviesRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/movies`
        );
        if (!moviesRes.ok) throw new Error("Failed to fetch movies");
        const moviesData = await moviesRes.json();

        // Map movie_id to movie object
        const movieMap = {};
        moviesData.forEach((movie) => {
          movieMap[movie.movie_id] = movie;
        });

        // Attach movie data to shows
        relevantShows.forEach((show) => {
          show.Movie = movieMap[show.movie_id];
        });

        // Get theatres
        const theatresRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/theatres`
        );
        if (!theatresRes.ok) throw new Error("Failed to fetch theatres");
        const theatresData = await theatresRes.json();
        setTheatres(theatresData);
        const cityIds = [
          ...new Set(theatresData.map((t) => t.city_id).filter(Boolean)),
        ];

        const citiesData = await Promise.all(
          cityIds.map(async (cityId) => {
            const res = await fetch(
              `${import.meta.env.VITE_API_BASE_URL}/cities/${cityId}`
            );
            if (!res.ok) throw new Error(`Failed to fetch city ${cityId}`);
            return await res.json();
          })
        );

        setCities(citiesData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const handleViewTicket = (booking) => {
    navigate(`/ticket/${booking.txn_id}`);
  };

  return (
    <div style={{ padding: "1.5rem" }}>
      <HeadProfile />
      <br />
      <ProfileHistory />
      <h2 style={{ marginBottom: "1rem" }}>Your Bookings</h2>
      {bookings.filter((b) => b.status === "success").length === 0 ? (
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <img src="/images/no_history.png" alt="No Bookings" />
          <p style={{ marginTop: "1rem", fontSize: "1.1rem" }}>
            No successful bookings found.
          </p>
        </div>
      ) : (
        bookings
          .filter((booking) => booking.status === "success")
          .sort((a, b) => b.booking_id - a.booking_id)
          .map((booking, index) => {
            const show = shows.find((s) => s.show_id === booking.show_id);
            const movie = show?.Movie;
            const theatre = theatres.find(
              (t) => t.theatre_id === show?.theatre_id
            );

            const poster = movie?.poster_url || "/images/default_poster.jpg";
            const movieName = movie?.movie_name || "Unknown Movie";
            const theatreName = theatre?.theatre_name || "Unknown Theatre";
            const startTime = show?.start_time;
            const endTime = show?.end_time;
            const city = cities.find((c) => c.city_id === theatre?.city_id);
            const cityName = city?.city_name || "Unknown City";

            return (
              <BookingCard
                key={index}
                booking={booking}
                poster={poster}
                movieName={movieName}
                theatreName={theatreName}
                cityName={cityName}
                startTime={startTime}
                endTime={endTime}
                onViewTicket={() =>
                  handleViewTicket(booking, show, movie, theatre)
                }
              />
            );
          })
      )}

      <Footer />
    </div>
  );
}

function BookingCard({
  booking,
  poster,
  movieName,
  theatreName,
  cityName,
  startTime,
  endTime,
  onViewTicket,
}) {
  return (
    <div style={styles.cardContainer}>
      <div style={styles.card}>
        <div style={styles.imageWrapper}>
          <img src={poster} alt="Movie Poster" style={styles.image} />
        </div>
        <div style={styles.content}>
          <div style={styles.details}>
            <p style={styles.title}>{movieName}</p>
            <p style={styles.genre}>
              <strong>Theatre: </strong>
              {theatreName} {", "} {cityName}
            </p>
            {startTime && (
              <>
                <p style={styles.genre}>
                  <strong>Date:</strong>{" "}
                  {new Date(startTime).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <p style={styles.genre}>
                  <strong>Timings:</strong>{" "}
                  {new Date(startTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {" to "}
                  {new Date(endTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </>
            )}
            <p style={styles.genre}>
              <strong>Seats:</strong> {booking.seats?.join(", ") || "N/A"}
            </p>
            <p style={styles.genre}>
              <strong>Amount:</strong> ₹{booking.amount}
            </p>
            {/* <p style={styles.genre}>
              <strong>Status:</strong>{" "}
              <span style={{ color: "green" }}>{booking.status}</span>
            </p> */}
          </div>
        </div>
      </div>
      <div style={styles.buttonWrapper}>
        <button style={styles.viewTicketButton} onClick={onViewTicket}>
          Ticket
        </button>
      </div>
    </div>
  );
}

const styles = {
  cardContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "#E0DFDF solid 0.05rem",
    borderRadius: "1rem",
    marginBottom: "1rem",
    padding: "1rem",
  },
  card: {
    display: "flex",
    alignItems: "center",
    height: "auto",
    // padding: "1rem",
    flex: 1,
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
    objectFit: "cover",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    marginLeft: "1rem",
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },
  title: {
    fontSize: "1.3rem",
    fontWeight: 700,
    color: "black",
    margin: 0,
  },
  genre: {
    fontSize: "0.9rem",
    color: "black",
    fontWeight: 500,
    margin: 0,
  },
  buttonWrapper: {
    display: "flex",
    alignItems: "center",
    marginLeft: "1rem",
    minWidth: "200px",
  },
  viewTicketButton: {
    padding: "10px 20px",
    backgroundColor: "#FF5295",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "1rem",
    width: "100%",
    maxWidth: "200px",
  },
};
