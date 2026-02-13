const express = require('express');
const app = express();
const port = 3000;

//Midleware untuk data JSON dan gambar Base64
app.use(express.json({ limit: '50mb' }));

// jalur utama endpoint
app.post('/api/register', (req, res) => {
    //logika pendaftaran wajah dan data pribadi
    });

app.post('/api/login-face', (req, res) => {
    //logika verifikasi wajah untuk login
    });

app.listen(port, () =>{
    console.log(`Server digital twin berjalan di http://localhost:${port}`);
});