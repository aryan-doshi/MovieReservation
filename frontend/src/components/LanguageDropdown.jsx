import React from "react";
import Select from "react-select";

export default function LanguageDropdown({ selected, setSelected }) {
  const options = [
    { value: "English", label: "English" },
    { value: "Hindi", label: "Hindi" },
    { value: "Bengali", label: "Bengali" },
    { value: "Marathi", label: "Marathi" },
    { value: "Telugu", label: "Telugu" },
    { value: "Tamil", label: "Tamil" },
    { value: "Gujarati", label: "Gujarati" },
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
        placeholder="Select languages *"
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
