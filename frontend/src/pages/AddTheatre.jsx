import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Head2 from "../components/Head2";
import axios from "axios";
import Select from "react-select";

export default function AddTheatre() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingTheatre = location.state?.theatre;

  const [form, setForm] = useState({
    theatre_name: "",
    theatre_location: "",
    city_id: "",
    total_seats: "100",
    theatre_logo: "",
    theatre_status: true,
  });

  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);

  const [uploadedFileName, setUploadedFileName] = useState("");

  useEffect(() => {
    const fetchCitiesAndStates = async () => {
      try {
        const [citiesRes, statesRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/cities`),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/states`),
        ]);
        setCities(citiesRes.data);
        setStates(statesRes.data);
      } catch (error) {
        console.error("Failed to fetch cities or states:", error);
      }
    };

    fetchCitiesAndStates();

    if (editingTheatre) {
      setForm({
        theatre_name: editingTheatre.theatre_name || "",
        theatre_location: editingTheatre.theatre_location || "",
        city_id: editingTheatre.city_id?.toString() || "",
        total_seats: editingTheatre.total_seats?.toString() || "100",
        theatre_logo: editingTheatre.theatre_logo || "",
        theatre_status: editingTheatre.theatre_status ?? true,
      });
    }
  }, [editingTheatre]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm((prev) => ({ ...prev, theatre_logo: file }));
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/upload`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    setUploadedFileName(file.name);
    return response.data.url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.theatre_name.trim() ||
      !form.theatre_location.trim() ||
      !form.city_id ||
      !form.theatre_logo
    ) {
      alert("Please fill all required fields.");
      return;
    }

    let imageUrl = "";
    try {
      if (form.theatre_logo instanceof File) {
        imageUrl = await uploadImage(form.theatre_logo);
      } else if (typeof form.theatre_logo === "string") {
        imageUrl = form.theatre_logo;
      } else {
        throw new Error("Invalid theatre logo.");
      }
    } catch (uploadError) {
      console.error("Image upload failed:", uploadError);
      alert("Image upload failed.");
      return;
    }

    const payload = {
      theatre_name: form.theatre_name,
      theatre_location: form.theatre_location,
      city_id: parseInt(form.city_id, 10),
      total_seats: parseInt(form.total_seats, 10) || 100,
      theatre_logo: imageUrl,
      theatre_status: form.theatre_status,
    };

    try {
      if (editingTheatre) {
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/theatres/${
            editingTheatre.theatre_id
          }`,
          payload,
          { headers: { "Content-Type": "application/json" } }
        );
        console.log("Theatre updated");
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/theatres`,
          payload,
          { headers: { "Content-Type": "application/json" } }
        );
        console.log("Theatre created");
      }
      navigate("/listT");
    } catch (error) {
      console.error("Error saving theatre:", error);
      alert(error.response?.data?.error || "Something went wrong.");
    }
  };

  const cancelClick = async () => {
    if (!editingTheatre && uploadedFileName) {
      try {
        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/deleteImage`,
          { filename: uploadedFileName },
          { headers: { "Content-Type": "application/json" } }
        );
        console.log("Orphan logo deleted");
      } catch (err) {
        console.warn("Failed to delete image:", err);
      }
    }

    navigate("/listT");
  };

  const selectedCity = cities.find(
    (c) => c.city_id.toString() === form.city_id
  );
  const selectedState = selectedCity
    ? states.find((s) => s.state_id === selectedCity.state_id)
    : null;
  const selectedStateName = selectedState ? selectedState.state_name : "";

  const cityOptions = cities.map((city) => ({
    value: city.city_id.toString(),
    label: city.city_name,
  }));

  return (
    <div>
      <Head2 />
      <div style={styles.breadcrumb}>
        <div
          style={{ color: "grey", textDecoration: "none", cursor: "pointer" }}
          onClick={() => navigate("/home")}
        >
          <p>Home</p>
        </div>
        <p> / </p>
        <div
          style={{ color: "grey", textDecoration: "none", cursor: "pointer" }}
          onClick={() => navigate("/listT")}
        >
          <p>Theatre Management</p>
        </div>
        <p> / </p>
        <p style={styles.breadcrumbActive}>
          {editingTheatre ? "Edit Theatre" : "Add New Theatre"}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={styles.container}>
        <div style={styles.formWrapper}>
          <div style={styles.formBox}>
            <p style={styles.label}>Theatre Info</p>
            <input
              type="text"
              name="theatre_name"
              placeholder="Theatre Name *"
              value={form.theatre_name}
              onChange={handleChange}
              required
              style={styles.input}
            />
            <input
              type="text"
              name="theatre_location"
              placeholder="Theatre Location *"
              value={form.theatre_location}
              onChange={handleChange}
              required
              style={styles.input}
            />

            <div style={styles.selectRow}>
              <Select
                name="city_id"
                value={
                  cityOptions.find((option) => option.value === form.city_id) ||
                  null
                }
                onChange={(selectedOption) => {
                  setForm((prev) => ({
                    ...prev,
                    city_id: selectedOption.value,
                  }));
                }}
                options={cityOptions}
                placeholder="Select City *"
                isSearchable
                styles={{
                  control: (base) => ({
                    ...base,
                    height: "4rem",
                    borderRadius: "0.3rem",
                    width: "15rem",
                  }),
                  menuList: (base) => ({
                    ...base,
                    maxHeight: "200px",
                  }),
                }}
              />

              <input
                type="text"
                value={selectedStateName}
                placeholder="State *"
                disabled
                style={styles.input}
              />
            </div>

            {/* <input
              type="number"
              name="total_seats"
              placeholder="Total Seats"
              value={form.total_seats || "100"}
              onChange={handleChange}
              required
              style={styles.input}
              readOnly
            /> */}

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontWeight: "bold", marginRight: "1rem" }}>
                Theatre Status:
              </label>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={form.theatre_status}
                  onChange={() =>
                    setForm((prev) => ({
                      ...prev,
                      theatre_status: !prev.theatre_status,
                    }))
                  }
                />
                <span className="slider round"></span>
              </label>
              <span style={{ marginLeft: "0.5rem" }}>
                {form.theatre_status ? "Active" : "Inactive"}
              </span>
            </div>

            <div style={styles.posterSection}>
              <br />
              <label style={styles.posterUpload}>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleImageChange}
                  style={styles.fileInput}
                />
                {form.theatre_logo ? (
                  <img
                    src={
                      form.theatre_logo instanceof File
                        ? URL.createObjectURL(form.theatre_logo)
                        : form.theatre_logo
                    }
                    alt="Preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "1rem",
                    }}
                  />
                ) : (
                  <>
                    <img src="/images/upload.png" alt="Upload" />
                    &nbsp;
                    <p style={styles.uploadText}>Theatre Logo *</p>
                  </>
                )}
              </label>
            </div>

            <div style={styles.buttonsRow}>
              <button type="submit" style={styles.addButton}>
                {editingTheatre ? "Update" : "Add"}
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

      {/* ✅ Toggle switch styling */}
      <style>{`
        .switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 24px;
        }
        .switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .slider {
          position: absolute;
          cursor: pointer;
          top: 0; left: 0;
          right: 0; bottom: 0;
          background-color: #ccc;
          transition: 0.4s;
          border-radius: 24px;
        }
        .slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 4px;
          bottom: 3px;
          background-color: white;
          transition: 0.4s;
          border-radius: 50%;
        }
        input:checked + .slider {
          background-color: #FF5295;
        }
        input:checked + .slider:before {
          transform: translateX(26px);
        }
      `}</style>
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
  breadcrumbLink: {
    color: "grey",
    textDecoration: "none",
  },
  breadcrumbActive: {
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
  input: {
    height: "2.5rem",
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
    flex: "1",
  },
  input2: {
    // height: "2.5rem",
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
    flex: "1",
  },
  selectRow: {
    display: "flex",
    gap: "1rem",
    flexWrap: "wrap",
  },
  select: {
    padding: "0.75rem",
    border: "0.1rem #A1A2A4 solid",
    borderRadius: "0.3rem",
    fontSize: "1rem",
    backgroundColor: "white",
    flex: "1",
  },
  posterSection: {
    fontWeight: "600",
    fontSize: "1.1rem",
  },
  posterUpload: {
    width: "9rem",
    height: "6rem",
    border: "0.1rem #5A5A61 dotted",
    borderRadius: "1rem",
    textAlign: "center",
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  fileInput: {
    opacity: 0,
    position: "absolute",
    width: "100%",
    height: "100%",
    cursor: "pointer",
  },
  uploadText: {
    fontSize: "12px",
    color: "#6B7280",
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
};
