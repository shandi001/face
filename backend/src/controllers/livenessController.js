const axios = require('axios');

// ================= LIVENESS CHECK =================
exports.checkLiveness = async (req, res) => {
  try {
    const { imageBase64 } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ message: "imageBase64 wajib diisi" });
    }

    // Panggil Python API untuk liveness (misal: /api/face/liveness)
    const response = await axios.post('http://localhost:5000/api/face/liveness', {
      imageBase64
    });

    const { isLive, score } = response.data; // misal Python API mengembalikan { isLive: true/false, score: 0~1 }

    if (!isLive) {
      return res.status(401).json({ message: "Face tidak lolos liveness check", score });
    }

    res.json({
      message: "Liveness check berhasil",
      score
    });

  } catch (error) {
    console.error("Liveness Error:", error.message);
    res.status(500).json({ message: "Liveness check gagal" });
  }
};
