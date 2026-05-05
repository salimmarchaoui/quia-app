import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import MainLayout from "../layouts/MainLayout";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useState } from "react";

export default function Dashboard() {
  const navigate = useNavigate();
const [activeIndex, setActiveIndex] = useState(null);
  // 🔒 Protect route
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/");
  }, []);

  // 📊 DATA
  const data = [
    { name: "Jan", revenue: 4000 },
    { name: "Feb", revenue: 3000 },
    { name: "Mar", revenue: 5000 },
    { name: "Apr", revenue: 7000 },
    { name: "May", revenue: 6000 },
    { name: "Jun", revenue: 8000 },
  ];

  const pieData = [
    { name: "SUV", value: 40 },
    { name: "Sport", value: 25 },
    { name: "Electric", value: 20 },
    { name: "Luxury", value: 15 },
  ];

  const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];

  return (
    <MainLayout>
      <div className="dashboard">

        {/* HEADER */}
        <div className="dash-header">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening with your fleet.</p>
          </div>
          <span className="status">✔ All systems operational</span>
        </div>

        {/* STATS */}
        <div className="stats">
          <div className="stat-card blue">
            <h3>Total Vehicles</h3>
            <h1>115</h1>
            <span>+12%</span>
          </div>

          <div className="stat-card purple">
            <h3>Active Rentals</h3>
            <h1>48</h1>
            <span>+8%</span>
          </div>

          <div className="stat-card green">
            <h3>Total Revenue</h3>
            <h1>$72.4K</h1>
            <span>+15%</span>
          </div>

          <div className="stat-card red">
            <h3>Total Customers</h3>
            <h1>1248</h1>
            <span>-3%</span>
          </div>
        </div>

        {/* CHARTS */}
        <div className="charts">

          {/* LINE CHART */}
          <div className="chart big">
            <h2>Revenue Overview</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* PIE CHART */}
          <div className="chart small">
            <h2>Fleet Distribution</h2>

            <ResponsiveContainer width="100%" height={250}>
             <PieChart>
  <Pie
    data={pieData}
    cx="50%"
    cy="50%"
    innerRadius={60}
    outerRadius={90}
    dataKey="value"
    activeIndex={activeIndex}
    onMouseEnter={(_, index) => setActiveIndex(index)}
    onMouseLeave={() => setActiveIndex(null)}

    /* 👇 هادو زيدهم هنا */
    isAnimationActive={true}
    animationDuration={1000}
    animationEasing="ease-out"

    label={({ name, percent, x, y }) => (
      <text
        x={x}
        y={y}
        fill="#fff"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
      >
        {`${name} ${(percent * 100).toFixed(0)}%`}
      </text>
    )}
  >
    {pieData.map((entry, index) => (
      <Cell key={index} fill={COLORS[index]} />
    ))}
  </Pie>
</PieChart>
            </ResponsiveContainer>

           
           
          </div>

        </div>

      </div>
    </MainLayout>
  );
}