import { FaArrowRight } from "react-icons/fa";

export default function MovieRow() {
  const scrollRight = () => {
    const container = document.getElementById("movieContainer");
    if (container) {
      container.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  const movies = [
    "/assets/Flash.png",
    "/assets/Fubar.png",
    "/assets/Manifest.png",
    "/assets/Silo.png"
  ];

  return (
    <div className="relative mt-8 px-6 md:px-14">
      {/* Scrollable row */}
      <div
        id="movieContainer"
        className="flex gap-4 overflow-x-auto scrollbar-hide"
      >
        {movies.map((movie, index) => (
          <img
            key={index}
            src={movie}
            alt={`Movie ${index}`}
            className="w-48 h-64 object-cover rounded-lg flex-shrink-0"
          />
        ))}
      </div>

      {/* Right scroll button */}
      <div
        onClick={scrollRight}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-70 text-white rounded-full cursor-pointer shadow-lg hover:bg-opacity-90 hover:scale-110 transition transform"
      >
        <FaArrowRight size={20} />
      </div>
    </div>
  );
}
