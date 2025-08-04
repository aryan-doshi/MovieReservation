// import React, { useState } from "react";

// export default function GenreDropdown({ selected, setSelected }) {
//   const options = [
//     "Horror",
//     "Action",
//     "Thriller",
//     "Comedy",
//     "Fiction",
//     "Romance",
//     "Drama",
//   ];

//   const [open, setOpen] = useState(false);

//   const toggleDropdown = () => setOpen(!open);

//   const handleSelect = (gen) => {
//     if (selected.includes(gen)) {
//       setSelected(selected.filter((l) => l !== gen));
//     } else {
//       setSelected([...selected, gen]);
//     }
//   };

//   return (
//     <div style={styles.dropdownContainer}>
//       <div style={styles.dropdownButton} onClick={toggleDropdown}>
//         {selected.length === 0 ? "Select genuages *" : selected.join(", ")}
//       </div>

//       {open && (
//         <div style={styles.dropdownList}>
//           {options.map((gen) => (
//             <div
//               key={gen}
//               onClick={() => handleSelect(gen)}
//               style={{
//                 ...styles.dropdownItem,
//                 ...(selected.includes(gen) ? styles.selectedItem : {}),
//               }}
//             >
//               {gen}
//             </div>
//           ))}
//         </div>
//       )}

//       <div style={styles.chips}>
//         {selected.map((gen) => (
//           <div key={gen} style={styles.chip}>
//             {gen}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// const styles = {
//   dropdownContainer: {
//     position: "relative",
//     width: "100%",
//   },
//   dropdownButton: {
//     height: "2.5rem",
//     padding: "0.6rem",
//     border: "0.1rem #A1A2A4 solid",
//     borderRadius: "0.3rem",
//     fontSize: "1rem",
//     backgroundColor: "white",
//     textAlign: "left",
//     cursor: "pointer",
//   },
//   dropdownList: {
//     position: "absolute",
//     top: "110%",
//     left: 0,
//     right: 0,
//     backgroundColor: "#fff",
//     border: "1px solid #ccc",
//     borderRadius: "0.3rem",
//     zIndex: 10,
//     maxHeight: "10rem",
//     overflowY: "auto",
//   },
//   dropdownItem: {
//     padding: "0.5rem 1rem",
//     cursor: "pointer",
//   },
//   selectedItem: {
//     backgroundColor: "#f0f0f0",
//     fontWeight: "600",
//   },
//   chips: {
//     display: "flex",
//     flexWrap: "wrap",
//     gap: "0.5rem",
//     marginTop: "0.5rem",
//   },
//   chip: {
//     backgroundColor: "#FF5295",
//     color: "#fff",
//     padding: "0.3rem 0.6rem",
//     borderRadius: "1rem",
//     fontSize: "0.8rem",
//   },
// };

import React from "react";
import Select from "react-select";

export default function GenreDropdown({ selected, setSelected }) {
  const options = [
    { value: "Horror", label: "Horror" },
    { value: "Action", label: "Action" },
    { value: "Thriller", label: "Thriller" },
    { value: "Comedy", label: "Comedy" },
    { value: "Fiction", label: "Fiction" },
    { value: "Romance", label: "Romance" },
    { value: "Drama", label: "Drama" },
  ];

  const handleChange = (selectedOptions) => {
    setSelected(selectedOptions ? selectedOptions.map((o) => o.value) : []);
  };

  return (
    <div style={{ marginTop: "1rem", width: "100%" }}>
      <Select
        options={options}
        value={options.filter((o) => selected.includes(o.value))}
        onChange={handleChange}
        isMulti
        placeholder="Select genres *"
        styles={{
          container: (base) => ({
            ...base,
            width: "100%",
          }),
        }}
      />
    </div>
  );
}
