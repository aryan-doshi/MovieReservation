import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

function ReviewForm({ movieId, onSubmit, onClose }) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      alert("You must be logged in to submit a review.");
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            movie_id: movieId,
            rating,
            review: comment,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        onSubmit({ movie_id: movieId, rating, review: comment });
        setComment("");
        setRating(0);
        onClose();
      } else {
        alert(data.error || "Failed to submit review.");
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      alert("An error occurred.");
    }
  };

  const renderStars = () =>
    Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        onClick={() => setRating(i + 1)}
        style={{
          cursor: "pointer",
          color: i < rating ? "#f39c12" : "#ccc",
          fontSize: 25,
        }}
      >
        ★
      </span>
    ));

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <button onClick={onClose} type="button" style={styles.closeButton}>
        &times;
      </button>
      <div style={styles.ratingContainer}>{renderStars()}</div>
      <textarea
        placeholder="Write your review..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        style={styles.textarea}
        required
      />
      <button type="submit" style={styles.button}>
        Submit Review
      </button>
    </form>
  );
}

function ReviewItem({ review }) {
  const renderStars = () =>
    Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        style={{
          color: i < review.rating ? "#f39c12" : "#ccc",
          fontSize: 20,
        }}
      >
        ★
      </span>
    ));

  return (
    <div style={styles.reviewItem}>
      <div>{renderStars()}</div>
      <p style={styles.reviewComment}>{review.review}</p>
    </div>
  );
}

export default function PostRating() {
  const { id } = useParams();
  const movieId = parseInt(id, 10);

  const [reviews, setReviews] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [canRate, setCanRate] = useState(false);
  const [checkingBooking, setCheckingBooking] = useState(true);

  const [currentPage, setCurrentPage] = useState(0);
  const reviewsPerPage = 4;

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("id");

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/reviews`);
        const result = await res.json();

        if (res.ok) {
          const filtered = result.filter((r) => r.movie_id === movieId);
          const sorted = filtered.sort((a, b) => b.rating - a.rating);
          setReviews(sorted);
        } else {
          console.error("Failed to fetch reviews:", result.error);
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
    };

    fetchReviews();
  }, [movieId]);

  useEffect(() => {
    const checkIfUserHasBooked = async () => {
      if (!token || !userId) {
        setCanRate(false);
        setCheckingBooking(false);
        return;
      }

      try {
        const bookingsRes = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/bookings/user/${userId}`
        );
        const bookings = await bookingsRes.json();

        if (!bookingsRes.ok) {
          console.error("Failed to fetch bookings:", bookings.error);
          setCanRate(false);
          return;
        }

        const successful = bookings
          .filter((b) => b.status === "success")
          .sort((a, b) => a.booking_id - b.booking_id);

        const showIds = successful.map((b) => b.show_id);

        const showDetails = await Promise.all(
          showIds.map((id) =>
            fetch(`${import.meta.env.VITE_API_BASE_URL}/shows/${id}`).then(
              (res) => res.json()
            )
          )
        );

        const now = new Date();

        const hasValidBooking = showDetails.some((show) => {
          return show.movie_id === movieId && new Date(show.end_time) < now;
        });

        setCanRate(hasValidBooking);
      } catch (err) {
        console.error("Error checking booking validity:", err);
        setCanRate(false);
      } finally {
        setCheckingBooking(false);
      }
    };

    checkIfUserHasBooked();
  }, [movieId, token, userId]);

  const handleReviewSubmit = (newReview) => {
    setReviews((prev) =>
      [...prev, newReview].sort((a, b) => b.rating - a.rating)
    );
  };

  const paginatedReviews = reviews.slice(
    currentPage * reviewsPerPage,
    (currentPage + 1) * reviewsPerPage
  );

  const totalPages = Math.ceil(reviews.length / reviewsPerPage);

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Ratings and Reviews</h2>
        <button
          style={{
            padding: "10px 20px",
            backgroundColor: !token || !canRate ? "#aaa" : "#ff5295",
            color: "white",
            fontSize: 16,
            border: "none",
            borderRadius: "0.5rem",
            cursor: !token || !canRate ? "not-allowed" : "pointer",
          }}
          onClick={() => {
            if (!token) return alert("You must be logged in.");
            if (!canRate)
              return alert("You must book and watch the movie to rate.");
            setIsOpen(true);
          }}
          disabled={!token || !canRate || checkingBooking}
        >
          {checkingBooking ? "Checking..." : "Rate Now"}
        </button>
      </div>

      {isOpen && (
        <div style={styles.container}>
          <ReviewForm
            movieId={movieId}
            onSubmit={handleReviewSubmit}
            onClose={() => setIsOpen(false)}
          />
        </div>
      )}

      {/* <div style={styles.paginationWrapper}>
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 0))}
          disabled={currentPage === 0}
          style={styles.navButton}
        >
          ‹
        </button>

        <div style={styles.reviewsList}>
          {paginatedReviews.map((review, i) => (
            <ReviewItem key={i} review={review} />
          ))}
        </div>

        <button
          onClick={() =>
            setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : prev))
          }
          disabled={currentPage >= totalPages - 1}
          style={styles.navButton}
        >
          ›
        </button>
      </div> */}
      {reviews.length > reviewsPerPage ? (
        <div style={styles.paginationWrapper}>
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 0))}
            disabled={currentPage === 0}
            style={styles.navButton}
          >
            ‹
          </button>

          <div style={styles.reviewsList}>
            {paginatedReviews.map((review, i) => (
              <ReviewItem key={i} review={review} />
            ))}
          </div>

          <button
            onClick={() =>
              setCurrentPage((prev) =>
                prev < totalPages - 1 ? prev + 1 : prev
              )
            }
            disabled={currentPage >= totalPages - 1}
            style={styles.navButton}
          >
            ›
          </button>
        </div>
      ) : (
        <div style={styles.reviewsList}>
          {paginatedReviews.map((review, i) => (
            <ReviewItem key={i} review={review} />
          ))}
        </div>
      )}
    </>
  );
}

const styles = {
  container: {
    position: "fixed",
    top: "12rem",
    left: "40rem",
    width: "30rem",
    height: "23rem",
    margin: "20px auto",
    padding: 20,
    border: "1px solid #ddd",
    borderRadius: "1.5rem",
    backgroundColor: "#fafafa",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  },
  form: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    marginBottom: 30,
  },
  textarea: {
    padding: 10,
    marginBottom: 15,
    fontSize: 16,
    borderRadius: 4,
    border: "1px solid #ccc",
    resize: "vertical",
    minHeight: 80,
  },
  ratingContainer: {
    display: "flex",
    alignItems: "center",
    marginBottom: 20,
  },
  button: {
    padding: "10px 20px",
    backgroundColor: "#ff5295",
    color: "white",
    fontSize: 16,
    border: "none",
    borderRadius: "0.35rem",
    cursor: "pointer",
    alignSelf: "flex-start",
  },
  reviewComment: {
    marginTop: "1rem",
    fontSize: "1rem",
    color: "#333",
    fontStyle: "italic",
  },
  reviewItem: {
    width: "250px",
    padding: "1.5rem",
    borderRadius: "1rem",
    backgroundColor: "#ffffff",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    cursor: "default",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  closeButton: {
    position: "absolute",
    top: "10px",
    right: "15px",
    background: "transparent",
    border: "none",
    fontSize: "24px",
    cursor: "pointer",
    color: "#333",
  },
  reviewsList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "2rem",
    justifyContent: "center",
    alignItems: "center",
  },
  paginationWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
    marginTop: "2rem",
    justifyContent: "center",
  },
  navButton: {
    fontSize: "2rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#ff5295",
    userSelect: "none",
  },
};
