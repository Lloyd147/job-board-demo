import { Routes, Route, NavLink } from "react-router-dom";
import Jobs from "./Jobs.jsx";
import Admin from "./Admin.jsx";

export default function App() {
  return (
    <div>
      <header className="topbar">
        <div className="brand">
          <div className="logo">⚡</div>
          <div>
            <div className="title">Job Listings</div>
            <div className="subtitle">Public board + Admin back office (demo)</div>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" className={({ isActive }) => (isActive ? "navlink active" : "navlink")}>
            Jobs
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) => (isActive ? "navlink active" : "navlink")}
          >
            Admin
          </NavLink>
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Jobs />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </div>
  );
}
