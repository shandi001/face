import React, { useState } from "react";
import axios from "axios";
import CameraView from "../components/CameraView";
import "../styles/cyber.css";

const FaceLogin = () => {
  const [sessionId, setSessionId] = useState(null);
  const [message, setMessage] = useState("Klik Start");

  const startLiveness = async () => {
    const res = await axios.post("http://localhost:3000/api/liveness/start");
    setSessionId(res.data.sessionId);
    setMessage("Silakan kedip 2x");
  };

  const handleCapture = async (imageBase64) => {
    if (!sessionId) return;

    const res = await axios.post(
      "http://localhost:3000/api/liveness/verify",
      { sessionId, imageBase64 }
    );

    if (res.data.live) {
      setMessage("Liveness OK! Melakukan Face Login...");

      // lanjut face login
      const loginRes = await axios.post(
        "http://localhost:3000/api/face/login",
        { imageBase64 }
      );

      console.log("LOGIN SUCCESS:", loginRes.data);
      setMessage("Login Berhasil 🎉");
    }
    const loginRes = await axios.post(
      "http://localhost:3000/api/face/login",
      { imageBase64 }
    );

    const {token, user} = loginRes.data;

    localStorage.setItem("Token", token);
    localStorage.setItem("User", JSON.stringify(user));

    window.location.href = "/dashboard";
  };

  return (
    <div className="cyber-container">
      <div className="cyber-box">
        <h2 className="cyber-title">CYBERFACE AUTH SYSTEM</h2>
        <p>{message}</p>

        <button className="cyber-button" onClick={startLiveness}>
          INITIATE SCAN
        </button>

        <CameraView onCapture={handleCapture} />
      </div>
    </div>
  );
};

export default FaceLogin;
