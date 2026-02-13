import React from "react";
import "../styles/cyber.css";

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) return <div>Loading...</div>;

  return (
    <div className="cyber-container">
      <div className="cyber-box">
        <h2 className="cyber-title">WELCOME {user.name}</h2>
        <p>ROLE: {user.role.toUpperCase()}</p>

        {user.role === "admin" ? (
          <div>
            <h3>ADMIN PANEL</h3>
            <p>- Manage Users</p>
            <p>- View Logs</p>
            <p>- Approve Faces</p>
          </div>
        ) : (
          <div>
            <h3>STUDENT PANEL</h3>
            <p>- View Attendance</p>
            <p>- Update Profile</p>
          </div>
        )}

        <button
          className="cyber-button"
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          LOGOUT
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
