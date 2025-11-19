"""
Flask API Server for Pose Estimation
Provides REST API endpoints for the Electron frontend
"""

from flask import Flask, Response, jsonify, request
from flask_cors import CORS
import cv2
import numpy as np
import base64
import json
from datetime import datetime
from pose_estimator import PoseEstimator, PoseResult
from typing import Dict, List
import threading
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for Electron frontend

# Global pose estimator instance
pose_estimator = PoseEstimator()

# Session storage
sessions: Dict[str, Dict] = {}
current_session_id = None


class SessionManager:
    """Manage yoga practice sessions"""

    def __init__(self):
        self.sessions = {}
        self.lock = threading.Lock()

    def create_session(self, user_name: str = "User") -> str:
        """Create a new session"""
        session_id = f"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

        with self.lock:
            self.sessions[session_id] = {
                'id': session_id,
                'user_name': user_name,
                'start_time': datetime.now().isoformat(),
                'end_time': None,
                'poses_detected': [],
                'total_frames': 0,
                'correct_poses': 0,
                'duration': 0
            }

        logger.info(f"Created session: {session_id}")
        return session_id

    def update_session(self, session_id: str, pose_result: PoseResult):
        """Update session with new pose result"""
        with self.lock:
            if session_id in self.sessions:
                session = self.sessions[session_id]
                session['total_frames'] += 1

                if pose_result.correct_form:
                    session['correct_poses'] += 1

                # Track pose occurrences
                pose_found = False
                for pose in session['poses_detected']:
                    if pose['name'] == pose_result.pose_name:
                        pose['count'] += 1
                        if pose_result.correct_form:
                            pose['correct_count'] += 1
                        pose_found = True
                        break

                if not pose_found:
                    session['poses_detected'].append({
                        'name': pose_result.pose_name,
                        'count': 1,
                        'correct_count': 1 if pose_result.correct_form else 0
                    })

    def end_session(self, session_id: str) -> Dict:
        """End a session and return stats"""
        with self.lock:
            if session_id in self.sessions:
                session = self.sessions[session_id]
                session['end_time'] = datetime.now().isoformat()

                # Calculate duration
                start = datetime.fromisoformat(session['start_time'])
                end = datetime.fromisoformat(session['end_time'])
                session['duration'] = (end - start).total_seconds()

                return session

        return None

    def get_session(self, session_id: str) -> Dict:
        """Get session data"""
        with self.lock:
            return self.sessions.get(session_id)

    def get_all_sessions(self) -> List[Dict]:
        """Get all sessions"""
        with self.lock:
            return list(self.sessions.values())


session_manager = SessionManager()


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })


@app.route('/api/session/start', methods=['POST'])
def start_session():
    """Start a new yoga session"""
    global current_session_id

    data = request.json or {}
    user_name = data.get('user_name', 'User')

    current_session_id = session_manager.create_session(user_name)

    return jsonify({
        'success': True,
        'session_id': current_session_id,
        'message': 'Session started successfully'
    })


@app.route('/api/session/end', methods=['POST'])
def end_session():
    """End the current session"""
    global current_session_id

    data = request.json or {}
    session_id = data.get('session_id', current_session_id)

    session_data = session_manager.end_session(session_id)

    if session_data:
        current_session_id = None
        return jsonify({
            'success': True,
            'session': session_data,
            'message': 'Session ended successfully'
        })
    else:
        return jsonify({
            'success': False,
            'message': 'Session not found'
        }), 404


@app.route('/api/session/current', methods=['GET'])
def get_current_session():
    """Get current session data"""
    global current_session_id

    if current_session_id:
        session_data = session_manager.get_session(current_session_id)
        if session_data:
            return jsonify({
                'success': True,
                'session': session_data
            })

    return jsonify({
        'success': False,
        'message': 'No active session'
    }), 404


@app.route('/api/sessions', methods=['GET'])
def get_all_sessions():
    """Get all sessions"""
    sessions = session_manager.get_all_sessions()
    return jsonify({
        'success': True,
        'sessions': sessions,
        'count': len(sessions)
    })


@app.route('/api/process_frame', methods=['POST'])
def process_frame():
    """Process a single frame and return pose estimation results"""
    global current_session_id

    try:
        data = request.json
        if not data or 'frame' not in data:
            return jsonify({
                'success': False,
                'error': 'No frame data provided'
            }), 400

        # Decode base64 frame
        frame_data = data['frame']
        if ',' in frame_data:
            frame_data = frame_data.split(',')[1]

        img_bytes = base64.b64decode(frame_data)
        np_arr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if frame is None:
            return jsonify({
                'success': False,
                'error': 'Failed to decode frame'
            }), 400

        # Process frame
        annotated_frame, pose_result = pose_estimator.process_frame(frame)

        # Encode annotated frame back to base64
        _, buffer = cv2.imencode('.jpg', annotated_frame)
        annotated_base64 = base64.b64encode(buffer).decode('utf-8')

        response_data = {
            'success': True,
            'annotated_frame': f'data:image/jpeg;base64,{annotated_base64}',
            'pose_detected': pose_result is not None
        }

        if pose_result:
            # Update session if active
            if current_session_id:
                session_manager.update_session(current_session_id, pose_result)

            response_data.update({
                'pose_name': pose_result.pose_name,
                'confidence': pose_result.confidence,
                'correct_form': pose_result.correct_form,
                'feedback': pose_result.feedback,
                'landmarks': pose_result.landmarks[:10]  # Send first 10 to reduce payload
            })

        return jsonify(response_data)

    except Exception as e:
        logger.error(f"Error processing frame: {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/camera/list', methods=['GET'])
def list_cameras():
    """List available cameras"""
    available_cameras = []

    # Try first 5 camera indices
    for i in range(5):
        cap = cv2.VideoCapture(i)
        if cap.isOpened():
            ret, _ = cap.read()
            if ret:
                available_cameras.append({
                    'id': i,
                    'name': f'Camera {i}',
                    'default': i == 0
                })
            cap.release()

    return jsonify({
        'success': True,
        'cameras': available_cameras,
        'count': len(available_cameras)
    })


@app.route('/api/poses/list', methods=['GET'])
def list_poses():
    """List all supported yoga poses"""
    from pose_estimator import YogaPose

    poses = []
    for pose in YogaPose:
        if pose != YogaPose.UNKNOWN:
            poses.append({
                'id': pose.name,
                'name': pose.value,
                'description': f'Practice {pose.value}'
            })

    return jsonify({
        'success': True,
        'poses': poses,
        'count': len(poses)
    })


@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get overall statistics"""
    all_sessions = session_manager.get_all_sessions()

    total_sessions = len(all_sessions)
    total_duration = sum(s.get('duration', 0) for s in all_sessions)
    total_poses = sum(s.get('total_frames', 0) for s in all_sessions)
    total_correct = sum(s.get('correct_poses', 0) for s in all_sessions)

    accuracy = (total_correct / total_poses * 100) if total_poses > 0 else 0

    return jsonify({
        'success': True,
        'stats': {
            'total_sessions': total_sessions,
            'total_duration': total_duration,
            'total_poses_detected': total_poses,
            'correct_poses': total_correct,
            'accuracy': round(accuracy, 2),
            'avg_session_duration': round(total_duration / total_sessions, 2) if total_sessions > 0 else 0
        }
    })


if __name__ == '__main__':
    logger.info("Starting Yoga Pose Estimation API Server...")
    logger.info("Server will be available at http://localhost:5000")

    app.run(
        host='0.0.0.0',
        port=5000,
        debug=False,
        threaded=True
    )
