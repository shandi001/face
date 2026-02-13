import React, { useEffect, useState } from "react";
import API from "../services/api";
import LoginChart from "../components/LoginChart";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchChart();
  }, []);

  const fetchStats = async () => {
    const res = await API.get("/admin/statistics");
    setStats(res.data);
  };

  const fetchChart = async () => {
    const res = await API.get("/admin/login-chart");
    setChartData(res.data);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Dashboard</h2>

      <div style={{ display: "flex", gap: 20 }}>
        <div>Total Users: {stats.totalUsers}</div>
        <div>Total Login: {stats.totalLogins}</div>
        <div>Login Today: {stats.todayLogins}</div>
      </div>

      <h3 style={{ marginTop: 30 }}>Login Activity (7 Days)</h3>
      <LoginChart data={chartData} />
    </div>
  );
};

export default AdminDashboard;
