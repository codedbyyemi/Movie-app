import heroImage from "../assets/hero.png";
import Flash from "../assets/Flash.png";
import Fubar from "../assets/Fubar.png";
import Manifest from "../assets/Manifest.png";
import Silo from "../assets/Silo.png";

import Medelin from "../assets/Medelin.png";
import Fast from "../assets/Fast.png";
import TheBlack from "../assets/TheBlack.png";


import Ghosted from "../assets/Ghosted.png";
import Johnwick from "../assets/Johnwick.png";
import Guardians from "../assets/Guardians.png";
import Theconvenant from "../assets/Theconvenant.png";

import Silo2 from "../assets/Silo2.png";
import Blacknight from "../assets/Blacknight.png";
import Drops from "../assets/Drops.png";
import Thenight from "../assets/Thenight.png";


import Robots from "../assets/Robots.png";
import Loveagain from "../assets/Loveagain.png";
import Hypnotic from "../assets/Hypnotic.png";
import Paint from "../assets/Paint.png";
import Bookclub from "../assets/Bookclub.png";
import Themother from "../assets/Themother.png";
import Sisu from "../assets/Sisu.png";
import January from "../assets/January.png";

import { FaStar, FaArrowRight, FaPlay } from "react-icons/fa";
import { MdAccessTime } from "react-icons/md";
import { BiMoviePlay } from "react-icons/bi";

export default function Home() {
  const series = [
    { id: 1, title: "The Flash", image: Flash, episode: "Series/S 2/EP 9", date: "11/05/23" },
    { id: 2, title: "Fubar", image: Fubar, episode: "Series/S 1/EP 8", date: "11/05/23" },
    { id: 3, title: "Manifest", image: Manifest, episode: "Series/S 4/EP 12", date: "11/05/23" },
    { id: 4, title: "Silo", image: Silo, episode: "Series/S 1/EP 10", date: "11/05/23" },
  ];


  const trendingSeries = [
    { id: 1, title: "Medelin", image: Medelin, genres: ["Action", "Comedy"] },
    { id: 2, title: "Fast X", image: Fast, genres: ["Action", "Crime", "Thriller"] },
    { id: 3, title: "The Black Dem...", image: TheBlack, genres: ["Horror", "Thriller"] },
  ];

  const NewRelease = [
    { id: 1, title: "Ghosted", image: Ghosted, quality: "HD", duration: "3:12:00" },
    { id: 2, title: "John Wick: Chapter 4", image: Johnwick, quality: "HD", duration: "3:12:00" },
    { id: 3, title: "Guardians of the Galaxy Vol. 3", image: Guardians, quality: "HD", duration: "3:12:00" },
    { id: 4, title: "The Convent", image: Theconvenant, quality: "HD", duration: "3:12:00" },
  ];

  const NewReleaseSeries = [
    { id: 1, title: "Silo", image: Silo2, quality: "HD", episode: "Season 1" },
    { id: 1, title: "Black Knight", image: Blacknight, quality: "HD", episode: "Season 1" },
    { id: 1, title: "Drops of God", image: Drops, quality: "HD", episode: "Season 1" },
    { id: 1, title: "The Night Agent", image: Thenight, quality: "HD", episode: "Season 1" },

  ];

  const Recommend = [
    { id: 1, title: "Robots", image: Robots, quality: "CAM", duration: "3:12:00" },
    { id: 2, title: "Love Again", image: Loveagain, quality: "CAM", duration: "3:12:00" },
    { id: 3, title: "Hypnotic", image: Hypnotic, quality: "CAM", duration: "3:12:00" },
    { id: 4, title: "Paint", image: Paint, quality: "HD", duration: "3:12:00" },
    { id: 5, title: "Book Club", image: Bookclub, quality: "HD", duration: "3:12:00" },
    { id: 6, title: "The Mother", image: Themother, quality: "HD", duration: "3:12:00" },
    { id: 7, title: "January 6th", image: January, quality: "HD", duration: "3:12:00" },
    { id: 8, title: "Sisu", image: Sisu, quality: "HD", duration: "3:12:00" },
  ];







  const scrollRight = () => {
    const row = document.getElementById("seriesRow");
    if (row) row.scrollBy({ left: 300, behavior: "smooth" });
  };

  return (
    <>
      {/* HERO SECTION */}
      <section
        className="relative h-[75vh] flex flex-col items-center justify-center px-6 md:px-14 text-center"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.85), rgba(0,0,0,0.2)), url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex gap-4 mb-8">
          <button className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-full hover:bg-red-700 transition">
            <BiMoviePlay size={20} /> Watch Now
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-white/20 text-white font-semibold rounded-full backdrop-blur hover:bg-white/30 transition">
            <MdAccessTime size={20} /> Watch Later
          </button>
        </div>

        <div className="max-w-xl space-y-4 text-white">
          <h1 className="text-4xl font-bold">Avatar: The Way of Water</h1>

          <div className="flex flex-wrap justify-center items-center gap-4 text-sm">
            <span className="bg-white text-black px-3 py-1 rounded-full font-medium">Action</span>
            <span className="bg-white text-black px-3 py-1 rounded-full font-medium">Adventure</span>
            <span className="bg-white text-black px-3 py-1 rounded-full font-medium">Sci-Fi</span>

            <span className="flex items-center gap-1 text-gray-300">
              <BiMoviePlay /> 2022
            </span>
            <span className="flex items-center gap-1 text-gray-300">
              <MdAccessTime /> 3:12
            </span>
            <span className="flex items-center gap-1 text-yellow-400 font-semibold">
              <FaStar /> 8.5
            </span>
          </div>

          <p className="text-gray-300 text-sm md:text-base">
            Jake Sully lives with his newfound family formed on the extrasolar moon
            Pandora. Once a familiar threat returns, he must work with Neytiri
            and the army of the Na'vi race to protect their home.
          </p>
        </div>
      </section>

      {/* SERIES ROW */}
      <section className="bg-black px-6 md:px-14 py-10 relative">
        <h2 className="text-white text-xl font-semibold mb-4">
          Recently Updated
        </h2>

        <div className="relative flex items-center">
          <div
            id="seriesRow"
            className="flex overflow-x-auto scroll-smooth pr-12 items-center scrollbar-hide"
          >
            {series.map((item) => (
              <div key={item.id} className="flex-shrink-0 flex gap-20 w-[400px]">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-50 h-50 object-cover rounded-lg hover:scale-105 transition"
                />
                <div className="flex flex-col justify-center">
                  <p className="text-white font-semibold text-lg">{item.title}</p>
                  <p className="text-gray-300 text-sm">{item.episode}</p>
                  <p className="text-gray-400 text-xs">{item.date}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={scrollRight}
            className="absolute right-0 z-10 p-3 bg-white/70 text-black rounded-full hover:scale-110 transition"
          >
            <FaArrowRight size={20} />
          </button>
        </div>
      </section>


      {/* TRENDING SERIES */}
      <section className="bg-black px-6 md:px-14 py-10 relative">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-white text-xl font-semibold">Trending Series</h2>
          <button className="flex items-center gap-2 text-white text-sm hover:text-red-500 transition">
            View all <FaArrowRight size={14} />
          </button>
        </div>

        {/* TRENDING ROW */}
        <div
          id="trendingRow"
          className="flex gap-10 overflow-x-auto scroll-smooth scrollbar-hide justify-center"
        >
          {trendingSeries.map((item) => (
            <div
              key={item.id}
              className="flex-shrink-0 w-52 flex flex-col items-center text-center"
            >
              {/* IMAGE WRAPPER */}
              <div className="relative group">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-52 h-64 object-cover rounded-lg transition group-hover:scale-105"
                />
                {/* PLAY BUTTON */}
  <button className="absolute inset-0 flex items-center justify-center">
    <div className="w-[59px] h-[59px] bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition">
      <FaPlay className="text-black text-[18px] ml-[2px]" />
    </div>
  </button>
</div>
              {/* TITLE + GENRES */}
              <div className="flex gap-2 mt-3 items-center flex-wrap justify-center">
                <p className="text-white font-bold text-sm">{item.title}</p>
                {item.genres.map((genre, index) => (
                  <span
                    key={index}
                    className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEW RELEASE */}
      <section className="bg-black px-6 md:px-14 py-10 relative">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-white text-xl font-semibold">New Release-Movies</h2>
          <button className="flex items-center gap-2 text-white text-sm hover:text-red-500 transition">
            View all <FaArrowRight size={14} />
          </button>
        </div>

        <div
          id="trendingRow"
          className="flex gap-10 overflow-x-auto scroll-smooth scrollbar-hide justify-center"
        >
          {NewRelease.map((item) => (
            <div
              key={item.id}
              className="flex-shrink-0 w-52 flex flex-col items-center text-center"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-52 h-64 object-cover rounded-lg hover:scale-105 transition"
              />

              <div className="flex gap-2 mt-3 items-center flex-wrap justify-center">
                <p className="text-white font-bold text-sm">{item.title}</p>
                <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">{item.quality}</span>
                <span className="bg-gray-700 text-white text-xs font-bold px-2 py-1 rounded-full">{item.duration}</span>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* NEW RELEASE SERIES */}
      <section className="bg-black px-6 md:px-14 py-10 relative">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-white text-xl font-semibold">New Release-Series</h2>
          <button className="flex items-center gap-2 text-white text-sm hover:text-red-500 transition">
            View all <FaArrowRight size={14} />
          </button>
        </div>

        <div
          id="trendingRow"
          className="flex gap-10 overflow-x-auto scroll-smooth scrollbar-hide justify-center"
        >
          {NewReleaseSeries.map((item) => (
            <div
              key={item.id}
              className="flex-shrink-0 w-52 flex flex-col items-center text-center"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-52 h-64 object-cover rounded-lg hover:scale-105 transition"
              />

              <div className="flex gap-2 mt-3 items-center flex-wrap justify-center">
                <p className="text-white font-bold text-sm">{item.title}</p>
                <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">{item.quality}</span>
                <span className="bg-gray-700 text-white text-xs font-bold px-2 py-1 rounded-full">{item.episode}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RECOMMENDED */}
      <section className="bg-black px-6 md:px-14 py-10 relative">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-white text-xl font-semibold">Recommended</h2>

            <button className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 transition">
              Movies
            </button>
            <button className="bg-black text-white border border-red-600 px-4 py-2 rounded-full hover:bg-red-600 hover:text-white transition">
              Series
            </button>
            <button className="bg-black text-white border border-red-600 px-4 py-2 rounded-full hover:bg-red-600 hover:text-white transition">
              Animation
            </button>
          </div>

          <button className="flex items-center gap-2 text-white text-sm rounded-full hover:text-red-500 transition px-4 py-2 border border-transparent">
            View all <FaArrowRight size={14} />
          </button>
        </div>

        {/* 2 Rows × 4 Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Recommend.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-center text-center"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-52 h-64 object-cover rounded-lg hover:scale-105 transition"
              />
              <div className="flex gap-2 mt-3 items-center flex-wrap justify-center">
                <p className="text-white font-bold text-sm">{item.title}</p>
                <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">{item.quality}</span>
                <span className="bg-gray-700 text-white text-xs font-bold px-2 py-1 rounded-full">{item.duration}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
