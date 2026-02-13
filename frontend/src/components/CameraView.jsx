import React, { use, useEffect, useRef} from "react";
 
const CameraView = ({ onFrame }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: true})
        .then(stream => {
            videoRef.current.srcObject = stream;
        })
        .catch(err => console.error("Camera error: ", err));
    },[]);

    const caprureFrame = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        canvas.widith = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        const base64 = canvas.toDataURL("image/jpeg");
        onCapture(base64);
    };
    return (
        <div>
            <div style={{ position: "relative" }}>
            <CameraView onCapture={handleCapture} />
            <div className="scanline"></div>
        </div>

            <video ref={videoRef} autoPlay playsInline width="400"/>
            <canvas ref={canvasRef} style={{ display: "none"}}/>
            <button onClick={caprureFrame}>Capture</button>
        </div>
    );
};

export default CameraView;