import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "./layout.css";

export default function MainLayout({ children }) {
  return (
    <div className="layout">
      
      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN */}
      <div className="main">
        <Navbar />

        <div className="content">
          {children}
        </div>
      </div>

    </div>
  );
}