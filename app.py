from flask import Flask, render_template, jsonify
import datetime
import random
import time
# import cv2  <-- You will uncomment this when wiring up the real camera logic

app = Flask(__name__)

def process_frame_opencv(camera_id):
    """
    Simulates processing a frame using pure OpenCV techniques.
    In reality, this would use cv2.BackgroundSubtractorMOG2, 
    cv2.absdiff, or cv2.findContours to detect anomalous motion.
    """
    # Simulate processing delay
    time.sleep(0.02) 
    
    timestamp = datetime.datetime.now().strftime('%H:%M:%S.%f')[:-4]
    
    # Mocking OpenCV motion detection logic (e.g., bounding box area size)
    motion_intensity = random.random()
    is_alert = motion_intensity > 0.85
    
    event_type = "Large Contour Detected" if is_alert else "Static/Minor Motion"
    status = "High Risk" if is_alert else "Logged"
    
    return {
        "timestamp": timestamp,
        "cameraId": camera_id,
        "type": event_type,
        "confidence": round(motion_intensity, 2), # Represents % of frame in motion
        "status": status,
        "isAlert": is_alert,
        "imageUrl": f"https://picsum.photos/seed/{camera_id}{random.randint(1,100)}/640/360" # Mock timestamped image
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/feed')
def get_feed_data():
    # Simulate processing the latest timestamped frames from 4 cameras
    cameras = ["CAM_01", "CAM_02", "CAM_03", "CAM_04"]
    data = [process_frame_opencv(cam) for cam in cameras]
    
    # Generate mock audit logs
    logs = [
        {"timestamp": "14:22:01.04", "cameraId": "CAM_03", "type": "Motion threshold exceeded — Zone B", "confidence": 0.88, "status": "High Risk"},
        {"timestamp": "14:21:45.12", "cameraId": "CAM_01", "type": "Background Model Update", "confidence": 0.99, "status": "Logged"}
    ]
    
    return jsonify({
        "frames": data,
        "logs": logs
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)