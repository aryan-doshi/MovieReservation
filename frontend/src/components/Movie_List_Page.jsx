import { useEffect, useState } from "react";
import ComingSoon from "./ComingSoon";
import Footer from "./Footer";
import HeadProfile from "./HeadProfile";
import PrevNext from "./PrevNext";
import SalaarSlider from "./SalaarSlider";
import MovieCard from "./MovieCard";
import Select from "react-select";

export default function Movie_List_Page() {
  const selectedCityId = localStorage.getItem("selectedCityId");
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [showNowShowing, setShowNowShowing] = useState(true);

  const languageOptions = [
    "English",
    "Hindi",
    "Bengali",
    "Marathi",
    "Telugu",
    "Tamil",
    "Gujarati",
  ].map((lang) => ({ value: lang, label: lang }));

  const genreOptions = [
    "Horror",
    "Action",
    "Thriller",
    "Comedy",
    "Fiction",
    "Romance",
    "Drama",
  ].map((genre) => ({ value: genre, label: genre }));

  const determineMovieStatus = (startDateStr, endDateStr) => {
    const now = new Date();
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (now >= start && now <= end) return "Now Showing";
    if (now < start) return "Coming Soon";
    return "Ended";
  };

  const transformMovie = (m) => {
    let langs = [];
    try {
      langs = Array.isArray(m.movie_languages)
        ? m.movie_languages
        : JSON.parse(m.movie_languages || "[]");
    } catch (e) {
      langs = [];
    }

    let genres = [];
    try {
      genres = Array.isArray(m.movie_genres)
        ? m.movie_genres
        : JSON.parse(m.movie_genres || "[]");
    } catch (e) {
      genres = [];
    }

    return {
      ID: m.movie_id,
      title: m.movie_name,
      description: m.movie_description,
      genre: genres,
      languages: langs,
      posterImage: m.poster_url,
      status: determineMovieStatus(m.start_date, m.end_date),
      startDate: m.start_date,
      endDate: m.end_date,
      rating: m.average_rating,
      duration: m.duration,
    };
  };

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/movies/city/${selectedCityId}`)
      .then((res) => res.json())
      .then((response) => {
        const moviesArray = Array.isArray(response) ? response : [response];
        const transformed = moviesArray.map((m) => transformMovie(m));
        setMovies(transformed);
      })
      .catch((err) => console.error("Error fetching movies:", err));
  }, [selectedCityId]);

  const filteredMovies = movies.filter((m) => {
    const matchesSearch = m.title?.toLowerCase().includes(search.toLowerCase());
    const selectedLangValues = selectedLanguages.map((l) => l.value);
    const selectedGenreValues = selectedGenres.map((g) => g.value);
    const matchesLanguages =
      selectedLangValues.length === 0 ||
      m.languages.some((lang) => selectedLangValues.includes(lang));
    const matchesGenres =
      selectedGenreValues.length === 0 ||
      m.genre.some((genre) => selectedGenreValues.includes(genre));
    const matchesStatus =
      m.status === (showNowShowing ? "Now Showing" : "Coming Soon");

    return matchesSearch && matchesLanguages && matchesGenres && matchesStatus;
  });

  const selectStyles = {
    control: (base) => ({
      ...base,
      borderRadius: "8px",
      fontSize: "0.95rem",
      minHeight: "2.4rem",
      width: "15rem",
      borderColor: "#ccc",
      boxShadow: "none",
      "&:hover": { borderColor: "#888" },
    }),
    menuList: (base) => ({
      ...base,
      maxHeight: "12rem",
    }),
  };

  return (
    <div style={{ padding: "1.5rem" }}>
      <HeadProfile />
      <br />
      <SalaarSlider setSearch={setSearch} />
      <br />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "2rem",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        <h2 style={{ fontSize: "1.6rem", margin: 0 }}>Movies Near You</h2>
        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
          <Select
            options={languageOptions}
            value={selectedLanguages}
            onChange={(selected) =>
              setSelectedLanguages(selected ? [selected] : [])
            }
            placeholder="Select language..."
            isClearable
            styles={selectStyles}
          />
          <Select
            options={genreOptions}
            value={selectedGenres}
            onChange={(selected) =>
              setSelectedGenres(selected ? [selected] : [])
            }
            placeholder="Select genre..."
            isClearable
            styles={selectStyles}
          />

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <label style={{ fontSize: "0.95rem" }}>Now Showing</label>
            <label className="switch">
              <input
                type="checkbox"
                checked={!showNowShowing}
                onChange={() => setShowNowShowing((prev) => !prev)}
              />
              <span className="slider round"></span>
            </label>
            <label style={{ fontSize: "0.95rem" }}>Coming Soon</label>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
        {filteredMovies.length > 0 ? (
          filteredMovies.map((movie) => (
            <MovieCard
              key={movie.ID}
              id={movie.ID}
              title={movie.title}
              genre={movie.genre}
              languages={movie.languages}
              posterImage={movie.posterImage}
              rating={movie.rating}
              status={movie.status}
            />
          ))
        ) : (
          <p>No movies found.</p>
        )}
      </div>

      <br />
      <br />
      <br />
      <ComingSoon />
      <Footer />

      <style>{`
        .switch {
          position: relative;
          display: inline-block;
          width: 40px;
          height: 20px;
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
          border-radius: 34px;
        }

        .slider:before {
          position: absolute;
          content: "";
          height: 14px;
          width: 14px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.4s;
          border-radius: 50%;
        }

        input:checked + .slider {
          background-color: #FF5295;
        }

        input:checked + .slider:before {
          transform: translateX(20px);
        }
      `}</style>
    </div>
  );
}
