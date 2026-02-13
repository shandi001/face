const axios = require('axios');
const User = require('../models/userModel');

const FACE_API_KEY = 'your-microsoft-face-api-key';
const FACE_API_ENDPOINT = 'https://your-region.api.cognitive.microsoft.com/face/v1.0/detect';

exports.register = async (req, res) => {
  const { faceImageBase64, userRole } = req.body;
  try {
    // Detect face
    const faceResponse = await axios.post(FACE_API_ENDPOINT, {
      data: faceImageBase64,
      returnFaceId: true
    }, {
      headers: {
        'Ocp-Apim-Subscription-Key': FACE_API_KEY,
        'Content-Type': 'application/json'
      }
    });
    const faceId = faceResponse.data[0]?.faceId;
    if (!faceId) return res.status(400).json({ error: 'Face not detected' });

    // Check existing user
    let userData = await User.findByFaceId(faceId);
    if (!userData) {
      // Simulate external data retrieval
      const externalData = { name: 'Auto Name', email: 'auto@email.com' }; // Replace with real API
      userData = {
        user_id: Date.now().toString(),
        name: externalData.name,
        email: externalData.email,
        role: userRole,
        faceId,
        created_at: new Date()
      };
    }

    res.json({ autoFilledData: userData, message: 'Data auto-filled. Confirm to save.' });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
};

exports.confirmSave = async (req, res) => {
  const { confirmedData } = req.body;
  try {
    await User.create(confirmedData);
    res.json({ message: 'User registered successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Save failed' });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const students = await User.findAllByRole('student');
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
};