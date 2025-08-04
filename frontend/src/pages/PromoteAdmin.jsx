import React, { useState } from "react";
import Head2 from "../components/Head2";
import { useNavigate } from "react-router-dom";

export default function PromoteAdmin() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  const navigate = useNavigate();

  const isAdmin = localStorage.getItem("isAdmin") === "true";
  const token = localStorage.getItem("token");

  const goHome = () => {
    navigate("/home");
  };

  const handleRoleAction = async (endpoint, actionDescription) => {
    if (!email) {
      setFeedbackMessage("Please enter an email address.");
      return;
    }

    if (!isAdmin) {
      setFeedbackMessage("❌ You are not authorized to perform this action.");
      return;
    }

    if (email.trim().toLowerCase() === "admin@gmail.com") {
      setFeedbackMessage("❌ This email address is not allowed.");
      return;
    }

    setLoading(true);
    setFeedbackMessage(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/${endpoint}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setFeedbackMessage(`✅ ${data.message}`);
        setEmail("");
      } else {
        setFeedbackMessage(
          `❌ ${data.error || `Failed to ${actionDescription} user.`}`
        );
      }
    } catch (error) {
      console.error("Error:", error);
      setFeedbackMessage(`❌ Network error occurred.`);
    } finally {
      setLoading(false);
    }
  };

  const promoteUser = () => handleRoleAction("make-admin", "promote");
  const demoteUser = () => handleRoleAction("remove-admin", "demote");

  return (
    <div>
      <Head2 />

      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <p style={styles.title}>Manage User Admin Role</p>
          </div>

          <div style={styles.content}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              placeholder="Enter user email"
              style={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            {feedbackMessage && (
              <p
                style={{
                  color: feedbackMessage.startsWith("✅")
                    ? "#2e7d32"
                    : "#d32f2f",
                  marginTop: "0.75rem",
                  fontSize: "0.95rem",
                }}
              >
                {feedbackMessage}
              </p>
            )}

            <div style={styles.actions}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={goHome}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                style={{
                  ...styles.promoteButton,
                  opacity: loading || !isAdmin ? 0.7 : 1,
                  cursor: loading || !isAdmin ? "not-allowed" : "pointer",
                }}
                onClick={!loading && isAdmin ? promoteUser : undefined}
              >
                {loading ? "Processing..." : "Promote"}
              </button>
              <button
                type="button"
                style={{
                  ...styles.demoteButton,
                  opacity: loading || !isAdmin ? 0.7 : 1,
                  cursor: loading || !isAdmin ? "not-allowed" : "pointer",
                }}
                onClick={!loading && isAdmin ? demoteUser : undefined}
              >
                {loading ? "Processing..." : "Demote"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    marginTop: "10rem",
  },
  card: {
    backgroundColor: "#ffffff",
    width: "100%",
    maxWidth: "520px",
    borderRadius: "8px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.1)",
    overflow: "hidden",
  },
  header: {
    background: "linear-gradient(to right, #2D3148, #E54D61)",
    padding: "1.5rem",
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: "600",
    color: "#ffffff",
    margin: 0,
  },
  content: {
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  label: {
    fontSize: "1rem",
    fontWeight: "500",
  },
  input: {
    padding: "0.75rem",
    fontSize: "1rem",
    border: "1px solid #ccc",
    borderRadius: "4px",
    outline: "none",
    transition: "border-color 0.3s",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "0.75rem",
    marginTop: "1.5rem",
  },
  cancelButton: {
    padding: "0.6rem 1rem",
    background: "transparent",
    border: "1px solid #d32f2f",
    color: "#d32f2f",
    borderRadius: "4px",
    fontSize: "0.95rem",
    cursor: "pointer",
    transition: "background-color 0.2s, color 0.2s",
  },
  promoteButton: {
    padding: "0.6rem 1rem",
    background: "#2e7d32",
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    fontSize: "0.95rem",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  demoteButton: {
    padding: "0.6rem 1rem",
    background: "#c62828",
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    fontSize: "0.95rem",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
};
