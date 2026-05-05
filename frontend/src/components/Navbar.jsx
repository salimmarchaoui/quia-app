import { useNavigate } from "react-router-dom";
import "./navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="navbar">
      
      {/* LEFT */}
      <div className="nav-left">
        <div className="logo">🚗</div>
        <div>
          <h2>LuxeRental</h2>
          <p>Premium Suite</p>
        </div>
      </div>

      {/* CENTER */}
      <div className="nav-center">
        <input
          type="text"
          placeholder="Search vehicles, bookings, customers..."
        />
      </div>

      {/* RIGHT */}
      <div className="nav-right">
        <span className="icon">🔔</span>
        <span className="icon">⚙️</span>

        <div className="profile">
          <div className="avatar">JD</div>
          <div>
            <h4>John Doe</h4>
            <p>Premium Admin</p>
          </div>
        </div>

        <button className="logout" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}