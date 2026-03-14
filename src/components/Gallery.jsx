import { useState, useReducer, useMemo, useCallback } from "react";
import useFetchPhotos from "../hooks/useFetchPhotos";

const favouritesReducer = (state, action) => {
  switch (action.type) {
    case "TOGGLE":
      const newState = state.includes(action.id)
        ? state.filter((id) => id !== action.id)
        : [...state, action.id];
      localStorage.setItem("favourites", JSON.stringify(newState));
      return newState;
    case "LOAD":
      return action.favourites;
    default:
      return state;
  }
};

const Gallery = () => {
  const { photos, loading, error } = useFetchPhotos();
  const [query, setQuery] = useState("");
  const [favourites, dispatch] = useReducer(
    favouritesReducer,
    JSON.parse(localStorage.getItem("favourites") || "[]"),
  );

  const handleSearch = useCallback((e) => setQuery(e.target.value), []);

  const filteredPhotos = useMemo(
    () =>
      photos.filter((photo) =>
        photo.author.toLowerCase().includes(query.toLowerCase()),
      ),
    [photos, query],
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-red-500 text-xl">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <input
        type="text"
        placeholder="Search by author..."
        value={query}
        onChange={handleSearch}
        className="w-full p-2 mb-4 border border-gray-300 rounded"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredPhotos.map((photo) => (
          <div key={photo.id} className="border border-gray-300 rounded p-4">
            <img
              src={photo.download_url}
              alt={photo.author}
              className="w-full h-48 object-cover mb-2"
            />
            <p className="text-center mb-2">{photo.author}</p>
            <button
              onClick={() => dispatch({ type: "TOGGLE", id: photo.id })}
              className={`w-full py-2 rounded ${favourites.includes(photo.id) ? "bg-red-500 text-white" : "bg-gray-200 text-gray-800"}`}
            >
              {favourites.includes(photo.id) ? "❤️ Favourited" : "🤍 Favourite"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
