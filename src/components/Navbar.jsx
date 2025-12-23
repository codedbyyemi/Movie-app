import { NavLink } from "react-router-dom";

export default function Navbar() {
  const linkClass = "text-white transition-colors";

  return (
    <nav className="bg-black px-6 py-4">
      <div className="flex items-center justify-between">

        {/* LEFT */}
        <div className="flex items-center gap-6">
          <NavLink to="/" className="text-2xl font-bold text-white">
            CineScope
          </NavLink>

          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>
        </div>

        {/* CENTER – SEARCH */}
        <div className="flex-1 flex justify-center">
          <input
            type="text"
            placeholder="Search movies..."
            className="w-full max-w-md px-4 py-2 rounded-full bg-white-900 justify-center text-black outline-none focus:ring-2 "
          />
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-6">
          <NavLink to="/movies" className={linkClass}>
            Movies
          </NavLink>

          <NavLink to="/series" className={linkClass}>
            Series
          </NavLink>

          <NavLink to="/animation" className={linkClass}>
            Animation
          </NavLink>

          <NavLink
            to="/login"
            className=" text-white px-4 py-2 rounded transition"
          >
            Login / Signup
          </NavLink>
        </div>

      </div>
    </nav>
  );
}
