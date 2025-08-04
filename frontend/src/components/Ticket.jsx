import React, { useEffect, useState } from "react";
import Barcode from "react-barcode";
import { useNavigate, useParams } from "react-router-dom";

export default function TicketPage() {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [movieDetails, setMovieDetails] = useState({});
  const [showDetails, setShowDetails] = useState({});
  const [theatre, setTheatre] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (!transactionId) return;

    const fetchData = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/bookings/trns/${transactionId}`
        );
        const data = await res.json();
        if (!data.length) throw new Error("No booking found");

        const bookingData = data[0];
        setBooking(bookingData);
        setSelectedSeats(bookingData.seats);
        setTotalPrice(bookingData.amount);

        const showRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/shows/${bookingData.show_id}`
        );
        const showData = await showRes.json();
        setShowDetails(showData);

        const theatreRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/theatres/${showData.theatre_id}`
        );
        const theatreData = await theatreRes.json();
        setTheatre(theatreData.theatre_name);

        const movieRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/movies/${showData.movie_id}`
        );
        const movieData = await movieRes.json();
        setMovieDetails(movieData);
      } catch (err) {
        console.error("Failed to load ticket data:", err);
      }
    };

    fetchData();
  }, [transactionId]);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatTime = (timeString) =>
    new Date(timeString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const goHome = () => navigate("/history");

  if (!booking || !showDetails) return <div>Loading ticket...</div>;

  return (
    <div>
      <div style={styles.container}>
        <div style={styles.innerWrapper}>
          <div style={styles.leftSection}>
            <h1 style={styles.header}>Cinema Ticket</h1>
            <div style={styles.infoBlock}>
              <div style={styles.infoItem}>
                <strong>THEATRE:</strong> {theatre}
              </div>
              <div style={styles.infoItem}>
                <strong>SEAT(S):</strong> {selectedSeats.join(", ")}
              </div>
              <div style={styles.infoItem}>
                <strong>DATE:</strong> {formatDate(showDetails.date)}
              </div>
              <div style={styles.infoItem}>
                <strong>PRICE:</strong> ₹{totalPrice}
              </div>
              <p style={styles.timeText}>
                Show Time:{" "}
                <strong>
                  {formatTime(showDetails.start_time)} -{" "}
                  {formatTime(showDetails.end_time)}
                </strong>
              </p>
              <p style={styles.timeText}>
                Ticket No: <strong>{transactionId}</strong>
              </p>
              <h2 style={styles.movieTitle}>{movieDetails.movie_name}</h2>
              <p style={styles.languageText}>
                Language: <strong>{showDetails.language}</strong>
              </p>
            </div>
          </div>

          <div style={styles.rightSection}>
            <p style={styles.rightText}>STANDARD 3D</p>
            <p style={styles.rightText}>THEATRE: {theatre}</p>
            <p style={styles.rightText}>SEAT(S): {selectedSeats.join(", ")}</p>
            <div style={styles.barcodeWrapper}>
              <Barcode value={transactionId} format="CODE128" height={80} />
            </div>
            <p style={styles.rightText}>DATE: {formatDate(showDetails.date)}</p>
            <p style={styles.rightText}>
              TIME: {formatTime(showDetails.start_time)} -{" "}
              {formatTime(showDetails.end_time)}
            </p>
          </div>
        </div>
      </div>

      <div style={styles.homeButton} onClick={goHome}>
        View all bookings
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    padding: "2rem",
    border: "2px solid #ccc",
    borderRadius: "10px",
    maxWidth: "60rem",
    margin: "2rem auto",
    background: "#fdfdfd",
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
    fontFamily: "Arial, sans-serif",
  },
  innerWrapper: {
    display: "flex",
    justifyContent: "space-between",
    width: "100%",
    flexWrap: "wrap",
  },
  leftSection: {
    flex: "1 1 300px",
    paddingRight: "1.5rem",
    borderRight: "1px dashed #ccc",
  },
  rightSection: {
    flex: "1 1 300px",
    textAlign: "center",
    paddingLeft: "1.5rem",
    marginTop: "1rem",
  },
  header: {
    backgroundColor: "#ff5295",
    color: "white",
    padding: "0.8rem",
    borderRadius: "6px",
    fontSize: "1.5rem",
    marginBottom: "1.2rem",
    textAlign: "center",
  },
  infoBlock: {
    marginLeft: "1rem",
  },
  infoItem: {
    marginBottom: "0.8rem",
  },
  timeText: {
    color: "#555",
    fontSize: "0.9rem",
  },
  movieTitle: {
    color: "#ff5295",
    margin: "1rem 0 0.5rem",
  },
  languageText: {
    color: "#777",
    fontSize: "0.9rem",
    marginBottom: "0.5rem",
  },
  rightText: {
    marginBottom: "0.5rem",
    fontWeight: "bold",
  },
  barcodeWrapper: {
    margin: "1rem auto",
  },
  homeButton: {
    padding: "10px 20px",
    backgroundColor: "#FF5295",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "1rem",
    width: "10rem",
    textAlign: "center",
    marginLeft: "51rem",
  },
};
