import insightface
import cv2
import numpy as np

# Load pre-trained model
model = insightface.app.FaceAnalysis()
model.prepare(ctx_id=0, det_size=(640, 640))  # ctx_id=-1 pakai CPU

def get_embedding(image_b64: str):
    # Decode Base64 menjadi image OpenCV
    import base64
    nparr = np.frombuffer(base64.b64decode(image_b64), np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    faces = model.get(img)
    if len(faces) == 0:
        return None

    # Ambil embedding wajah pertama
    embedding = faces[0].embedding.tolist()
    return embedding
