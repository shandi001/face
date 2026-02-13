const bcrypt = require('bcryptjs');
const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const axios = require('axios');

// ========== REGISTER ==========
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role = "student", imageBase64 } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    // 🔎 Cek email sudah ada atau belum
    const snapshot = await db
      .collection("users")
      .where("email", "==", email)
      .limit(1)
      .get();

    if (!snapshot.empty) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 🔐 Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 👤 Dummy face embedding (sementara)
    const face_data = imageBase64
      ? [0.1, 0.2, 0.3, 0.4, 0.5]
      : null;

    // 💾 Simpan user ke Firestore
    const userRef = await db.collection("users").add({
      name,
      email,
      password: hashedPassword,
      role,
      face_data,
      created_at: new Date()
    });

    // 🎟 Payload JWT
    const payload = {
      userId: userRef.id,
      email,
      role
    };

    // 🔑 Generate tokens
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // 💾 Simpan refresh token
    await db.collection("refresh_tokens").add({
      userId: userRef.id,
      token: refreshToken,
      created_at: new Date()
    });

    // ✅ Response
    res.status(201).json({
      message: "Registration successful",
      accessToken,
      refreshToken,
      role,
      user: {
        id: userRef.id,
        name,
        email,
        role
      }
    });

  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Registration failed" });
  }
};
// ========== LOGIN PASSWORD ==========
exports.loginWithPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email & password required" });

    const snapshot = await db
      .collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (snapshot.empty)
      return res.status(401).json({ message: "Invalid email/password" });

    const doc = snapshot.docs[0];
    const user = doc.data();

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match:", isMatch);

    if (!isMatch)
      return res.status(401).json({ message: "Invalid email/password" });

    const payload = {
      userId: doc.id,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Simpan refresh token ke DB
    await db.collection('refresh_tokens').add({
      userId: doc.id,
      token: refreshToken,
      created_at: new Date()
    });

    res.json({
      accessToken,
      refreshToken,
      role: user.role,
      user: {
        id: doc.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

    

    console.log("EMAIL:", email);
    console.log("PASSWORD:", password);
    console.log("USER FROM DB:", user);


  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};


// ========== LOGIN FACE ==========
// ========== LOGIN FACE ==========
exports.loginWithFace = async (req, res) => {
  try {
    const { email, imageBase64 } = req.body;

    if (!email || !imageBase64)
      return res.status(400).json({ message: "Email & imageBase64 required" });

    const snapshot = await db
      .collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (snapshot.empty)
      return res.status(401).json({ message: "User not found" });

    const doc = snapshot.docs[0];
    const user = doc.data();

    if (!user.face_data)
      return res.status(400).json({ message: "FaceID not registered" });

    // Call Python API
    const response = await axios.post(
      'http://localhost:5000/api/face/embedding',
      { imageBase64 }
    );

    const inputEmbedding = response.data.embedding;

    // 🔥 Dummy similarity sementara
    const similarity = 0.1;
    const THRESHOLD = 0.08;

    if (similarity < THRESHOLD)
      return res.status(401).json({ message: "Face mismatch" });

    const payload = {
      userId: doc.id,
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await db.collection('refresh_tokens').add({
      userId: doc.id,
      token: refreshToken,
      created_at: new Date()
    });

    res.json({
      message: "Login successful",
      similarity,
      accessToken,
      refreshToken,
      role: user.role,
      user: {
        id: doc.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};


exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    // 1️⃣ Cek apakah token ada di database
    const snapshot = await db
      .collection('refresh_tokens')
      .where('token', '==', refreshToken)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const doc = snapshot.docs[0];

    // 2️⃣ Verify token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    // 3️⃣ Hapus refresh token lama (ROTATION)
    await doc.ref.delete();

    // 4️⃣ Generate token baru
    const payload = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    };

    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    // 5️⃣ Simpan refresh token baru
    await db.collection('refresh_tokens').add({
      userId: decoded.userId,
      token: newRefreshToken,
      created_at: new Date()
    });

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });

  } catch (error) {
    console.error("Refresh error:", error);
    return res.status(403).json({ message: "Refresh token expired" });
  }
};

exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      const snapshot = await db
        .collection('refresh_tokens')
        .where('token', '==', refreshToken)
        .get();

      snapshot.forEach(doc => doc.ref.delete());
    }

    res.json({ message: "Logout berhasil" });
  } catch (error) {
    res.status(500).json({ message: "Logout gagal" });
  }
};
