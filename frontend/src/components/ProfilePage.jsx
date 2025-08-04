import React, { useState, useEffect } from "react";
import HeadProfile from "./HeadProfile";
import ProfileHistory from "./ProfileHistory";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(null);
  const [email, setEmail] = useState(null);
  const [originalUsername, setOriginalUsername] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("username");
    const storedEmail = localStorage.getItem("email");
    if (storedUser) {
      setUsername(storedUser);
      setOriginalUsername(storedUser);
    }
    if (storedEmail) setEmail(storedEmail);
  }, []);

  const handleSave = async () => {
    try {
      if (!username) {
        alert("Username not found.");
        return;
      }

      const trimmedUsername = username.trim();

      const nameRegex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
      if (!nameRegex.test(trimmedUsername)) {
        alert(
          "Name must contain only English letters and cannot have leading or trailing spaces."
        );
        return;
      }

      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/users/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            name: trimmedUsername,
            email: email,
          }),
        }
      );

      const text = await res.text();

      if (!res.ok) {
        let errorMsg = "Something went wrong.";
        try {
          const error = JSON.parse(text);
          errorMsg = error.message || error.error || errorMsg;
        } catch {
          errorMsg = text || errorMsg;
        }
        alert(`Error updating profile: ${errorMsg}`);
        return;
      }

      let updatedUser;
      try {
        updatedUser = JSON.parse(text);
      } catch {
        alert("Error parsing response.");
        return;
      }

      alert("Profile updated successfully!");
      localStorage.setItem("username", updatedUser.name);
      localStorage.setItem("email", updatedUser.email);
      setOriginalUsername(updatedUser.name);
    } catch (err) {
      console.error("Update failed:", err);
      alert("Something went wrong.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={{ padding: "1.5rem" }}>
      <HeadProfile />
      <br />
      <ProfileHistory />
      <div>
        <div style={styles.profileContainer}>
          <div style={styles.detailsSection}>
            <div style={styles.banner}>
              <div style={styles.bannerContent}>
                {/* <span style={styles.profilePic}>
                  <img
                    src="/images/camera.png"
                    alt="Camera"
                    style={styles.cameraIcon}
                  />
                </span> */}
                {/* <p style={styles.greetingText}>
                  {username ? `Hi, ${username}` : "Hi, Guest"}
                </p> */}
              </div>
            </div>

            <div style={styles.detailsContainer}>
              <h2 style={styles.detailsHeading}>Personal Details</h2>

              <span style={styles.inputGroup}>
                <p style={styles.label}>Name</p>
                <input
                  type="text"
                  placeholder="Enter name here"
                  style={styles.input}
                  value={username || ""}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </span>

              <span style={styles.inputGroup}>
                <p style={styles.label}>Email Address</p>
                <input
                  type="email"
                  style={{
                    ...styles.input2,
                    backgroundColor: "#f0f0f0",
                  }}
                  value={email || ""}
                  readOnly
                />
              </span>
            </div>

            <div style={styles.buttonGroup}>
              <span style={styles.saveButton} onClick={handleSave}>
                <p style={styles.saveText}>Save</p>
              </span>
              <span style={styles.logoutButton} onClick={handleLogout}>
                <p style={styles.logoutText}>Logout</p>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  profileContainer: {
    width: "100%",
  },
  tabContainer: {
    backgroundColor: "#E2E0E0",
    padding: "0.5rem",
  },
  tabLinks: {
    display: "flex",
    alignItems: "center",
    gap: "3%",
    marginLeft: "2.4%",
  },
  detailsSection: {
    backgroundColor: "#F1F1F1",
    margin: "1.6rem 3%",
    height: "70vh",
    paddingTop: "2rem",
  },
  banner: {
    height: "6.4rem",
    width: "100%",
    background: "linear-gradient(to right, #2D3148, #E54D61)",
    position: "relative",
  },
  bannerContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "2rem",
    paddingTop: "2rem",
    marginLeft: "12%",
  },
  profilePic: {
    width: "6.4rem",
    height: "6.2rem",
    borderRadius: "50%",
    backgroundColor: "#D9D9D9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraIcon: {
    width: "3rem",
    height: "3rem",
    zIndex: 10,
  },
  greetingText: {
    fontSize: "1.25rem",
    color: "white",
  },
  detailsContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    marginTop: "2rem",
    // marginLeft: "22%",
    width: "100%",
    // backgroundColor: "green",
  },
  detailsHeading: {
    fontSize: "2rem",
    fontWeight: "900",
    textAlign: "center",
    marginBottom: "2rem",
    marginLeft: "10rem",
    color: "#E54D61",
  },
  inputGroup: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginLeft: "20rem",
    // backgroundColor: "yellow",
    width: "40%",
    fontSize: "1rem",
  },
  label: {
    fontSize: "1.2rem",
    color: "#2D3148",
    // maxWidth: "18%",
  },
  input: {
    width: "60%",
    height: "4rem",
    padding: "0.25rem",
    backgroundColor: "white",
    border: "1px solid #CCCCCC",
    borderRadius: "0.375rem",
    outline: "none",
    // marginRight: "20rem",
    // backgroundColor: "green",
    fontSize: "1rem",
    marginTop: "1rem",
  },
  input2: {
    width: "60%",
    height: "4rem",
    padding: "0.25rem",
    color: "#2D3148",
    backgroundColor: "white",
    // border: "1px solid #CCCCCC",
    // borderRadius: "0.375rem",
    border: "none",
    outline: "none",
    // marginRight: "20rem",
    // backgroundColor: "green",
    fontSize: "1rem",
    // marginTop: "2rem",
  },
  buttonGroup: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: "4rem",
    gap: "1.5rem",
    maxWidth: "68%",
    marginLeft: "auto",
    marginRight: "auto",
  },
  logoutButton: {
    width: "10%",
    height: "2rem",
    border: "1px solid #FF1414",
    borderRadius: "0.25rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0.75rem",
    cursor: "pointer",
  },
  logoutText: {
    fontSize: "1rem",
    color: "#FF1414",
  },
  saveButton: {
    width: "10%",
    height: "2rem",
    backgroundColor: "#FF5295",
    borderRadius: "0.25rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0.75rem",
    cursor: "pointer",
  },
  saveText: {
    fontSize: "1rem",
    color: "white",
  },
};
