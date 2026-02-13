const axios = require('axios');
const db = require('../config/database');
const generateToken = require('../utils/generateToken');

exports.recognizeFace = async (res, req) => {
    try {
        const { imageBase64 } = req.body;

        if (!imageBase64) {
            return res.status(400).json({ error: "Data wajah diperlukan" });
        }

        // 🔜 nanti dari Face API
        const inputEmbedding = "face_vector_sample_12345";

        const snapshot = await db.collection('users').get();
        let matchedUser = null;

        snapshot.forEach(doc => {
            const user = doc.data();
            if (user.face_data === inputEmbedding) {
                matchedUser = { id: doc.id, ...user };
            }
        });

        if (!matchedUser) {
            return res.status(401).json({
                message: "Wajah tidak dikenali"
            });
        }

        // ✅ BUAT JWT
        const token = generateToken({
            userId: matchedUser.id,
            email: matchedUser.email,
            role: matchedUser.role
        });

        res.status(200).json({
            message: "Login wajah berhasil",
            token,
            user: {
                id: matchedUser.id,
                name: matchedUser.name,
                email: matchedUser.email,
                role: matchedUser.role
            }
        });

        await db.collections('login_logs').add({
            user_id : matchedUser.id,
            email : matchedUser.email,
            role : matchedUser.role,
            login_type : "face",
            ip_address : req.ip,
            user_agent : req.headers['user-agent'],
            created_at : new Date()
        });

    } catch (error) {
        console.error("Error Face Recognition:", error);
        res.status(500).json({ error: "Gagal login wajah" });
    }
};

exports.registerFace = async (res, req) => {
    try {
        const { userId, imageBase64} = req.body;

        if (!userId || !imageBase64) {
            return res.status(400).json({ message : "data tidak lengkap" });
        }

        const aiRes = await axios.post(
            'http://localhost:5001/register',
            {userId, imageBase64}
        );

        if (!aiRes.data.success){
            return res.status(400).json({ message: "gagal membaca wajah"});
        }

        //simpan embedding ke Firestore
        await db.collection('users').doc(userId).update({
            face_embedding : aiRes.data.face_embedding,
            face_registered_at : new Date()
        });

        res.json({
            message : "registrasi wajah berhasil"
        });
    }catch (error) {
        console.error(error);
        res.status(500).json({ message : "gagal registrasi wajah" });
    }
};