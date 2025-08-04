import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Seatbooking = ({ showId }) => {
  const rows = "ABCDEFGHIJ";
  const seat = [];
  for (let row of rows) {
    for (let i = 1; i <= 10; i++) {
      seat.push(`${row}${i}`);
    }
  }

  const [seatAvailable, setSeatAvailable] = useState([...seat]);
  const [seatReserved, setSeatReserved] = useState([]);
  const [seatSelected, setSeatSelected] = useState([]);
  const [ticketPrice, setTicketPrice] = useState(0);
  const [seatCount, setSeatCount] = useState(1);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/bookings/show/${showId}`)
      .then((res) => res.json())
      .then((bookings) => {
        const bookedSeats = bookings
          .filter(
            (booking) =>
              booking.status === "success" || booking.status === "pending"
          )
          .flatMap((booking) => booking.seats);
        setSeatSelected(bookedSeats);
      })
      .catch((err) => console.error("Failed to fetch booked seats:", err));
  }, [showId]);

  useEffect(() => {
    const pending = localStorage.getItem(`pendingBooking_${showId}`);
    if (pending) {
      const seats = JSON.parse(pending);
      setSeatReserved(seats);
    }
  }, [showId]);

  const onClickData = (seat) => {
    if (seatReserved.includes(seat)) {
      setSeatReserved((prev) => prev.filter((s) => s !== seat));
      setSeatAvailable((prev) => [...prev, seat]);
    } else {
      if (seatReserved.length < seatCount) {
        setSeatReserved((prev) => [...prev, seat]);
        setSeatAvailable((prev) => prev.filter((s) => s !== seat));
      } else if (seatReserved.length >= seatCount) {
        setSeatReserved((prev) => {
          const updated = [...prev.slice(1), seat];
          return updated;
        });
      }
    }
  };

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const showRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/shows/${showId}`
        );
        if (!showRes.ok) throw new Error("Failed to fetch show details.");
        const showData = await showRes.json();

        const movieId = showData.movie_id;
        if (!movieId) throw new Error("Movie ID not found in show data.");

        const movieRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/movies/${movieId}`
        );
        if (!movieRes.ok) throw new Error("Failed to fetch movie details.");
        const movieData = await movieRes.json();

        setTicketPrice(movieData.pricing);
      } catch (err) {
        console.error("Error fetching pricing:", err.message);
        alert("Failed to load ticket pricing.");
      }
    };

    fetchPricing();
  }, [showId]);

  const clearSeats = () => {
    setSeatReserved([]);
    setSeatAvailable([...seat]);
    localStorage.removeItem(`pendingBooking_${showId}`);
  };

  const isSeatClickable = (seat) => !seatSelected.includes(seat);

  const handleSubmited = async () => {
    if (!token) {
      localStorage.setItem(
        `pendingBooking_${showId}`,
        JSON.stringify(seatReserved)
      );
      localStorage.setItem("redirectAfterAuth", window.location.pathname);
      navigate("/authenticate");
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/bookings/show/${showId}`
      );
      if (!res.ok) throw new Error("Failed to check seat availability.");
      const bookings = await res.json();

      const currentlyBooked = bookings
        .filter((b) => b.status === "success" || b.status === "pending")
        .flatMap((b) => b.seats);

      const conflictSeats = seatReserved.filter((seat) =>
        currentlyBooked.includes(seat)
      );
      if (conflictSeats.length > 0) {
        alert(
          `Can't book these seats: ${conflictSeats.join(
            ", "
          )}. Please try again.`
        );
        return;
      }

      const payloads = seatReserved.map((seat_number) => ({
        seat_number,
        show_id: Number(showId),
      }));

      await Promise.all(
        payloads.map((payload) =>
          fetch(`${import.meta.env.VITE_API_BASE_URL}/seatbookings`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }).then(async (res) => {
            if (!res.ok) {
              const errMsg = await res.text();
              throw new Error(errMsg);
            }
          })
        )
      );

      localStorage.setItem("selectedSeats", JSON.stringify(seatReserved));
      setSeatReserved([]);
      localStorage.removeItem(`pendingBooking_${showId}`);

      const bookedRes = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/seatbookings/show/${showId}`
      );
      const data = await bookedRes.json();
      const bookedSeats = data.map((b) => b.seat_number);
      setSeatSelected(bookedSeats);

      navigate(`/payment/${showId}`);
    } catch (err) {
      console.error("Booking failed:", err.message);
      alert("Booking failed: " + err.message);
    }
  };

  const groupSeatsByRow = () => {
    const grouped = {};
    seat.forEach((seat) => {
      const row = seat[0];
      if (!grouped[row]) grouped[row] = [];
      grouped[row].push(seat);
    });
    return grouped;
  };

  const groupedSeats = groupSeatsByRow();
  const totalPrice = seatReserved.length * ticketPrice;

  return (
    <div style={styles.container}>
      <div style={{ marginBottom: "10px", textAlign: "center" }}>
        <label style={{ fontSize: "18px", fontWeight: "bold" }}>
          Number of Seats:
        </label>
        <input
          type="number"
          min="1"
          max="10"
          value={seatCount}
          onChange={(e) =>
            setSeatCount(Math.max(1, Math.min(10, Number(e.target.value))))
          }
          style={{
            width: "50px",
            marginLeft: "10px",
            fontSize: "16px",
            padding: "5px",
          }}
        />
      </div>
      <button style={styles.clearButton} onClick={clearSeats}>
        Clear Selection
      </button>

      <div style={styles.seatsTableWrapper}>
        <table style={styles.gridTable}>
          <tbody>
            {Object.keys(groupedSeats).map((rowKey) => (
              <tr key={rowKey}>
                {groupedSeats[rowKey].map((seat) => {
                  let seatStyle = { ...styles.seatCellBase };

                  if (seatSelected.includes(seat)) {
                    seatStyle = { ...seatStyle, ...styles.reserved };
                  } else if (seatReserved.includes(seat)) {
                    seatStyle = { ...seatStyle, ...styles.selected };
                  } else {
                    seatStyle = { ...seatStyle, ...styles.available };
                  }

                  return (
                    <td
                      key={seat}
                      style={seatStyle}
                      onClick={
                        isSeatClickable(seat) && seatCount > 0
                          ? () => onClickData(seat)
                          : undefined
                      }
                    >
                      {seat}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={styles.screenSide}>
        <img src="/images/screen.png" alt="Screen" style={styles.screenImage} />
        <h1 style={{ color: "#a4a4a4" }}>Screen</h1>
      </div>
      <div style={styles.priceWrapper}>
        <h2 style={styles.priceText}>Ticket Price: ₹{ticketPrice} per seat</h2>
        <h2 style={styles.totalPriceText}>Total: ₹{totalPrice}</h2>
      </div>

      {token ? (
        <button
          style={{
            ...styles.confirmButton,
            backgroundColor:
              seatReserved.length !== seatCount ? "#ccc" : "#59b200",
            cursor:
              seatReserved.length !== seatCount ? "not-allowed" : "pointer",
          }}
          disabled={seatReserved.length !== seatCount}
          onClick={handleSubmited}
        >
          Confirm Booking
        </button>
      ) : (
        <button
          style={{
            ...styles.confirmButton,
            backgroundColor: "#FF5295",
            cursor: "pointer",
          }}
          onClick={() => {
            if (seatReserved.length !== seatCount) {
              alert(
                `Please select exactly ${seatCount} seat(s) before logging in.`
              );
              return;
            }
            localStorage.setItem(
              `pendingBooking_${showId}`,
              JSON.stringify(seatReserved)
            );
            localStorage.setItem("redirectAfterAuth", window.location.pathname);
            navigate("/authenticate");
          }}
        >
          Login to Continue
        </button>
      )}
    </div>
  );
};

export default Seatbooking;

const styles = {
  container: {
    textAlign: "center",
    backgroundColor: "#f9f9f9",
    padding: "2rem 1rem",
    minHeight: "100vh",
  },
  seatsTableWrapper: {
    marginTop: "2rem",
    overflowX: "auto",
  },
  gridTable: {
    backgroundColor: "#f9f9f9",
    margin: "2rem auto",
    borderCollapse: "separate",
    borderSpacing: "1rem",
    maxWidth: "90%",
  },
  seatCellBase: {
    width: "40px",
    height: "40px",
    verticalAlign: "middle",
    borderRadius: "0.6rem",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: "0.9rem",
    transition: "transform 0.2s ease",
    cursor: "pointer",
  },
  available: {
    backgroundColor: "#ffffff",
    border: "1px solid #59b200",
    color: "#59b200",
  },
  selected: {
    backgroundColor: "#59b200",
    color: "#ffffff",
  },
  reserved: {
    backgroundColor: "#d6d6d6",
    border: "1px solid #d6d6d6",
    color: "white",
    cursor: "not-allowed",
  },
  screenSide: {
    textAlign: "center",
    marginTop: "3rem",
  },
  screenImage: {
    maxWidth: "400px",
    width: "100%",
    marginBottom: "0.5rem",
  },
  confirmButton: {
    fontSize: "1rem",
    textAlign: "center",
    borderRadius: "0.8rem",
    fontWeight: "bold",
    backgroundColor: "#59b200",
    color: "white",
    height: "3.5rem",
    width: "12rem",
    margin: "2rem auto",
    display: "block",
    border: "none",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  },
  clearButton: {
    fontSize: "1rem",
    textAlign: "center",
    borderRadius: "0.8rem",
    fontWeight: "bold",
    backgroundColor: "#FF3B30",
    color: "white",
    height: "3rem",
    width: "10rem",
    margin: "1rem auto",
    display: "block",
    border: "none",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  },
  priceWrapper: {
    fontSize: "1rem",
  },
  priceText: {
    fontWeight: "bold",
    color: "#333",
  },
  totalPriceText: {
    fontWeight: "bold",
    color: "#59b200",
  },
};
