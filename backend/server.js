require("dotenv").config();

const express = require('express');
const cors = require('cors');
const faceRoutes = require('./src/routes/faceRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const livenessRoutes = require('./src/routes/livenessRoutes');


const app = express();
const authRoutes = require('./src/routes/authRoutes');

console.log("JWT_SECRET:", process.env.JWT_SECRET);
console.log("Auth routes loaded");

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "50mb" }));


app.use('/api/auth', authRoutes);
app.use('/api/face', faceRoutes);
app.use('/api/admin', adminRoutes)
app.use('/api/liveness', livenessRoutes);

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
