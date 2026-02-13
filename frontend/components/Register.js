import React, {useRef, useState} from "react";

const Register = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [userData, setUserData] = useState({ name: '', email:''});
  const [isCaptured, setIsCaptured] = useState(false);

  // 1. mengaktifkan kamera(face Scan)
  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true});
    videoRef.current.srcObject = stream;
  };

  // 2. mengambil gambar wajah

  const capturePhoto = () => {
    const context = canvasRef.current.getContext('2d');
    context.drawImage(videoRef.current, 0, 0, 400, 300);
    setIsCaptured(true);
  };

  // 3. Mengirim data ke Backend (Auto Registration)
  const handleRegister = async () => {
    const imageBase64 = canvasRef.current.toDataURL('image/jpeg');

    const response = await fetch('http://localhost:3000/api/auth/register',{
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64,
        name: userData.name,
        email: userData.email,
        role: 'student'
      })
    });

    const result = await response.json();
    if (response.ok) {
      alert('Registrasi Berhasil' + result.message)
    }
  };

 return (
        <div style={{ textAlign: 'center' }}>
            <h2>User Registration (Face Scan)</h2>
            <video ref={videoRef} autoPlay width="400" height="300" />
            <canvas ref={canvasRef} width="400" height="300" style={{ display: 'none' }} />
            
            <div style={{ marginTop: '10px' }}>
                <input 
                    type="text" 
                    placeholder="Nama Lengkap" 
                    onChange={(e) => setUserData({...userData, name: e.target.value})} 
                />
                <input 
                    type="email" 
                    placeholder="Email" 
                    onChange={(e) => setUserData({...userData, email: e.target.value})} 
                />
            </div>

            <button onClick={startCamera}>Buka Kamera</button>
            <button onClick={capturePhoto}>Ambil Foto</button>
            {isCaptured && <button onClick={handleRegister}>Daftar Sekarang</button>}
        </div>
    );
};

export default Register;