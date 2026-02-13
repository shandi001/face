import React, { useState, useRef } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';

const Login = () => {
  const webcamRef = useRef(null);
  const [faceImage, setFaceImage] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setFaceImage(imageSrc);
  };

  const handleLogin = async () => {
    try {
      const payload = faceImage ? { faceId: 'simulated-face-id' } : { email, password }; // Simulate faceId
      const response = await axios.post('http://localhost:3000/auth/login', payload);
      setMessage('Login successful!');
      localStorage.setItem('token', response.data.token);
      // Redirect to dashboard
    } catch (error) {
      setMessage('Login failed.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Login (ログイン)</h1>
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <br />
      <Webcam ref={webcamRef} screenshotFormat="image/jpeg" width={320} height={240} />
      <button onClick={capture}>Capture Face</button>
      <button onClick={handleLogin}>Login</button>
      <p>{message}</p>
    </div>
  );
};

export default Login;