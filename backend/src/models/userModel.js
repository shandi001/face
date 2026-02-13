const db = require('../config/database');

class User {
  static async create(userData) {
    const docRef = db.collection('users').doc(userData.user_id);
    await docRef.set(userData);
    return userData;
  }

  static async findByFaceId(faceId) {
    const snapshot = await db.collection('users').where('faceId', '==', faceId).limit(1).get();
    return snapshot.empty ? null : snapshot.docs[0].data();
  }

  static async findAllByRole(role) {
    const snapshot = await db.collection('users').where('role', '==', role).get();
    return snapshot.docs.map(doc => doc.data());
  }
}

module.exports = User;

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  faceId: String, // kalau kamu pakai Face ID
  role: { type: String, default: "user" }
});

module.exports = mongoose.model("User", userSchema);
