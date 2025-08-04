// import { useNavigate } from "react-router-dom";

// export default function ProfileHistory() {
//   const navigate = useNavigate();
//   const nP = () => {
//     navigate("/profile");
//   };
//   const nH = () => {
//     navigate("/history");
//   };
//   return (
//     <div
//       style={{
//         display: "flex",
//         gap: "1rem",
//         backgroundColor: "#E2E0E0",
//         height: "2rem",
//         alignItems: "center",
//       }}
//     >
//       &nbsp;
//       <p style={{ cursor: "pointer" }} onClick={nP}>
//         Profile
//       </p>
//       <p style={{ cursor: "pointer" }} onClick={nH}>
//         History
//       </p>
//     </div>
//   );
// }

import { useNavigate, useLocation } from "react-router-dom";

export default function ProfileHistory() {
  const navigate = useNavigate();
  const location = useLocation();

  const isProfile = location.pathname === "/profile";
  const isHistory = location.pathname === "/history";

  const nP = () => navigate("/profile");
  const nH = () => navigate("/history");

  return (
    <div
      style={{
        display: "flex",
        gap: "1rem",
        backgroundColor: "#E2E0E0",
        height: "2rem",
        alignItems: "center",
        padding: "0 1rem",
      }}
    >
      <p
        onClick={nP}
        style={{
          cursor: "pointer",
          backgroundColor: isProfile ? "#c0c0c0" : "transparent",
          padding: "0.2rem 0.5rem",
          borderRadius: "4px",
        }}
      >
        Profile
      </p>
      <p
        onClick={nH}
        style={{
          cursor: "pointer",
          backgroundColor: isHistory ? "#c0c0c0" : "transparent",
          padding: "0.2rem 0.5rem",
          borderRadius: "4px",
        }}
      >
        My Bookings
      </p>
    </div>
  );
}
