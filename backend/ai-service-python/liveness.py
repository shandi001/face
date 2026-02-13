import numpy as np
import face_recognition

LEFT_EYE = [36, 37, 38, 39, 40, 41]
RIGHT_EYE = [42, 43, 44, 45, 46, 47]

def eye_aspect_ratio(eye):
    A = np.linalg.norm(eye[1] - eye[5])
    B = np.linalg.norm(eye[2] - eye[4])
    C = np.linalg.norm(eye[0] - eye[3])
    return (A + B) / (2.0 * C)

def detect_blink(face_landmarks):
    left_eye = np.array(face_landmarks['left_eye'])
    rigth_eye = np.array(face_landmarks['right_eye'])

    leftEAR = eye_aspect_ratio(left_eye)
    rightEAR = eye_aspect_ratio(rigth_eye)

    ear = (leftEAR + rightEAR) / 2.0
    return ear < 0.21  # Threshold untuk mendeteksi kedipan