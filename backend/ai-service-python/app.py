from flask import Flask, request, jsonify
from face_model import get_embedding

app = Flask(__name__)

@app.route('/api/face/embedding', methods=['POST'])
def embedding():
    data = request.json
    image_b64 = data.get('imageBase64')
    if not image_b64:
        return jsonify({'error': 'imageBase64 is required'}), 400

    embedding = get_embedding(image_b64)
    if embedding is None:
        return jsonify({'error': 'No face detected'}), 400

    return jsonify({'embedding': embedding}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
