import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div style={{ width: "220px", height: "100vh", background: "#111", color: "#fff", padding: "20px" }}>
      <h2>🚗 Rental</h2>

      <ul style={{ listStyle: "none", padding: 0 }}>
        <li><Link to="/dashboard">Dashboard</Link></li>
        <li><Link to="/cars">Cars</Link></li>
        <li><Link to="/add-car">Add Car</Link></li>
        <li><Link to="/bookings">Bookings</Link></li>
      </ul>
    </div>
  );
}