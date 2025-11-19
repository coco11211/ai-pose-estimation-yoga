"""
AI Pose Estimation Engine using MediaPipe
Handles real-time pose detection and yoga pose classification
"""

import cv2
import mediapipe as mp
import numpy as np
import json
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass, asdict
from enum import Enum


class YogaPose(Enum):
    """Supported yoga poses"""
    MOUNTAIN = "Mountain Pose (Tadasana)"
    WARRIOR_I = "Warrior I (Virabhadrasana I)"
    WARRIOR_II = "Warrior II (Virabhadrasana II)"
    TREE = "Tree Pose (Vrksasana)"
    DOWNWARD_DOG = "Downward Dog (Adho Mukha Svanasana)"
    PLANK = "Plank Pose (Phalakasana)"
    CHILD = "Child's Pose (Balasana)"
    TRIANGLE = "Triangle Pose (Trikonasana)"
    COBRA = "Cobra Pose (Bhujangasana)"
    UNKNOWN = "Unknown Pose"


@dataclass
class PoseResult:
    """Result from pose detection"""
    pose_name: str
    confidence: float
    landmarks: List[Dict[str, float]]
    feedback: List[str]
    correct_form: bool


class PoseEstimator:
    """Main pose estimation engine"""

    def __init__(self):
        self.mp_pose = mp.solutions.pose
        self.mp_drawing = mp.solutions.drawing_utils
        self.pose = self.mp_pose.Pose(
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
            model_complexity=1
        )

    def calculate_angle(self, a: np.ndarray, b: np.ndarray, c: np.ndarray) -> float:
        """Calculate angle between three points"""
        radians = np.arctan2(c[1] - b[1], c[0] - b[0]) - \
                  np.arctan2(a[1] - b[1], a[0] - b[0])
        angle = np.abs(radians * 180.0 / np.pi)

        if angle > 180.0:
            angle = 360 - angle

        return angle

    def get_landmark_coords(self, landmarks, landmark_id: int) -> np.ndarray:
        """Get x, y coordinates for a landmark"""
        landmark = landmarks.landmark[landmark_id]
        return np.array([landmark.x, landmark.y])

    def detect_mountain_pose(self, landmarks) -> Tuple[bool, List[str], float]:
        """Detect Mountain Pose (Tadasana)"""
        feedback = []
        confidence = 0.0

        try:
            # Get key landmarks
            left_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_SHOULDER)
            right_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_SHOULDER)
            left_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_HIP)
            right_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_HIP)
            left_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_ANKLE)
            right_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_ANKLE)

            # Check if body is upright
            shoulder_center = (left_shoulder + right_shoulder) / 2
            hip_center = (left_hip + right_hip) / 2
            ankle_center = (left_ankle + right_ankle) / 2

            # Calculate vertical alignment
            vertical_alignment = abs(shoulder_center[0] - hip_center[0]) + \
                               abs(hip_center[0] - ankle_center[0])

            if vertical_alignment < 0.1:
                confidence += 0.4
                feedback.append("✓ Good vertical alignment")
            else:
                feedback.append("✗ Stand straighter - align shoulders, hips, and ankles")

            # Check if feet are together
            feet_distance = abs(left_ankle[0] - right_ankle[0])
            if feet_distance < 0.15:
                confidence += 0.3
                feedback.append("✓ Feet are properly together")
            else:
                feedback.append("✗ Bring feet closer together")

            # Check arms are at sides
            left_elbow = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_ELBOW)
            right_elbow = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_ELBOW)

            arms_at_side = abs(left_elbow[0] - left_shoulder[0]) < 0.2 and \
                          abs(right_elbow[0] - right_shoulder[0]) < 0.2

            if arms_at_side:
                confidence += 0.3
                feedback.append("✓ Arms properly at sides")
            else:
                feedback.append("✗ Keep arms relaxed at your sides")

            is_correct = confidence > 0.7
            return is_correct, feedback, confidence

        except Exception as e:
            return False, [f"Error detecting pose: {str(e)}"], 0.0

    def detect_warrior_ii(self, landmarks) -> Tuple[bool, List[str], float]:
        """Detect Warrior II Pose"""
        feedback = []
        confidence = 0.0

        try:
            # Get key landmarks
            left_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_SHOULDER)
            right_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_SHOULDER)
            left_elbow = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_ELBOW)
            right_elbow = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_ELBOW)
            left_wrist = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_WRIST)
            right_wrist = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_WRIST)
            left_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_HIP)
            right_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_HIP)
            left_knee = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_KNEE)
            right_knee = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_KNEE)
            left_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_ANKLE)
            right_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_ANKLE)

            # Check arms extended to sides
            arms_extended = abs(left_wrist[1] - left_shoulder[1]) < 0.15 and \
                          abs(right_wrist[1] - right_shoulder[1]) < 0.15

            if arms_extended:
                confidence += 0.3
                feedback.append("✓ Arms properly extended")
            else:
                feedback.append("✗ Extend arms parallel to the ground")

            # Check front knee bend (approximately 90 degrees)
            left_knee_angle = self.calculate_angle(left_hip, left_knee, left_ankle)
            right_knee_angle = self.calculate_angle(right_hip, right_knee, right_ankle)

            front_knee_bent = min(abs(left_knee_angle - 90), abs(right_knee_angle - 90))

            if front_knee_bent < 20:
                confidence += 0.4
                feedback.append("✓ Front knee properly bent")
            else:
                feedback.append("✗ Bend front knee to 90 degrees")

            # Check stance width
            stance_width = abs(left_ankle[0] - right_ankle[0])
            if stance_width > 0.4:
                confidence += 0.3
                feedback.append("✓ Good stance width")
            else:
                feedback.append("✗ Widen your stance")

            is_correct = confidence > 0.7
            return is_correct, feedback, confidence

        except Exception as e:
            return False, [f"Error detecting pose: {str(e)}"], 0.0

    def detect_tree_pose(self, landmarks) -> Tuple[bool, List[str], float]:
        """Detect Tree Pose (Vrksasana)"""
        feedback = []
        confidence = 0.0

        try:
            # Get key landmarks
            left_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_HIP)
            right_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_HIP)
            left_knee = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_KNEE)
            right_knee = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_KNEE)
            left_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_ANKLE)
            right_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_ANKLE)

            # Check if one leg is raised
            left_knee_raised = abs(left_knee[1] - left_hip[1]) < 0.3
            right_knee_raised = abs(right_knee[1] - right_hip[1]) < 0.3

            if left_knee_raised or right_knee_raised:
                confidence += 0.5
                feedback.append("✓ Knee properly raised")
            else:
                feedback.append("✗ Raise knee higher, closer to hip level")

            # Check vertical alignment of standing leg
            left_alignment = abs(left_hip[0] - left_ankle[0])
            right_alignment = abs(right_hip[0] - right_ankle[0])

            if min(left_alignment, right_alignment) < 0.08:
                confidence += 0.3
                feedback.append("✓ Good balance on standing leg")
            else:
                feedback.append("✗ Align standing leg vertically for better balance")

            # Check hands position (above shoulders suggests prayer or raised)
            left_wrist = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_WRIST)
            right_wrist = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_WRIST)
            left_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_SHOULDER)

            hands_raised = (left_wrist[1] < left_shoulder[1]) and (right_wrist[1] < left_shoulder[1])

            if hands_raised:
                confidence += 0.2
                feedback.append("✓ Hands in prayer or raised position")

            is_correct = confidence > 0.6
            return is_correct, feedback, confidence

        except Exception as e:
            return False, [f"Error detecting pose: {str(e)}"], 0.0

    def detect_plank_pose(self, landmarks) -> Tuple[bool, List[str], float]:
        """Detect Plank Pose"""
        feedback = []
        confidence = 0.0

        try:
            # Get key landmarks
            left_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_SHOULDER)
            right_shoulder = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_SHOULDER)
            left_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_HIP)
            right_hip = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_HIP)
            left_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_ANKLE)
            right_ankle = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.RIGHT_ANKLE)
            left_wrist = self.get_landmark_coords(landmarks, self.mp_pose.PoseLandmark.LEFT_WRIST)

            # Calculate body line from shoulders to ankles
            shoulder_center = (left_shoulder + right_shoulder) / 2
            hip_center = (left_hip + right_hip) / 2
            ankle_center = (left_ankle + right_ankle) / 2

            # Check horizontal body alignment
            shoulder_hip_diff = abs(shoulder_center[1] - hip_center[1])
            hip_ankle_diff = abs(hip_center[1] - ankle_center[1])

            if shoulder_hip_diff < 0.15 and hip_ankle_diff < 0.15:
                confidence += 0.5
                feedback.append("✓ Body properly aligned in straight line")
            else:
                feedback.append("✗ Keep body in straight line - don't let hips sag or pike up")

            # Check if hands are below shoulders
            wrist_shoulder_alignment = abs(left_wrist[0] - left_shoulder[0])

            if wrist_shoulder_alignment < 0.15:
                confidence += 0.3
                feedback.append("✓ Hands properly positioned under shoulders")
            else:
                feedback.append("✗ Position hands directly under shoulders")

            # Check overall horizontal position (plank is horizontal)
            avg_y = (shoulder_center[1] + hip_center[1] + ankle_center[1]) / 3
            if avg_y > 0.5:  # Lower half of frame
                confidence += 0.2
                feedback.append("✓ Good plank position")

            is_correct = confidence > 0.6
            return is_correct, feedback, confidence

        except Exception as e:
            return False, [f"Error detecting pose: {str(e)}"], 0.0

    def classify_pose(self, landmarks) -> PoseResult:
        """Classify the detected pose"""

        # Try to detect each pose
        poses_to_check = [
            (YogaPose.MOUNTAIN, self.detect_mountain_pose),
            (YogaPose.WARRIOR_II, self.detect_warrior_ii),
            (YogaPose.TREE, self.detect_tree_pose),
            (YogaPose.PLANK, self.detect_plank_pose),
        ]

        best_match = None
        best_confidence = 0.0
        best_feedback = []
        best_correct = False

        for pose_type, detector in poses_to_check:
            is_correct, feedback, confidence = detector(landmarks)

            if confidence > best_confidence:
                best_confidence = confidence
                best_match = pose_type
                best_feedback = feedback
                best_correct = is_correct

        # If no good match found
        if best_confidence < 0.4:
            best_match = YogaPose.UNKNOWN
            best_feedback = ["Position yourself clearly in frame and try a yoga pose"]

        # Extract landmarks as list of dicts
        landmarks_list = []
        for idx, landmark in enumerate(landmarks.landmark):
            landmarks_list.append({
                'id': idx,
                'x': landmark.x,
                'y': landmark.y,
                'z': landmark.z,
                'visibility': landmark.visibility
            })

        return PoseResult(
            pose_name=best_match.value,
            confidence=best_confidence,
            landmarks=landmarks_list,
            feedback=best_feedback,
            correct_form=best_correct
        )

    def process_frame(self, frame: np.ndarray) -> Tuple[np.ndarray, Optional[PoseResult]]:
        """Process a single frame and return annotated frame with pose result"""

        # Convert to RGB
        image_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        image_rgb.flags.writeable = False

        # Detect pose
        results = self.pose.process(image_rgb)

        # Convert back to BGR
        image_rgb.flags.writeable = True
        image_bgr = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2BGR)

        pose_result = None

        # Draw pose landmarks
        if results.pose_landmarks:
            self.mp_drawing.draw_landmarks(
                image_bgr,
                results.pose_landmarks,
                self.mp_pose.POSE_CONNECTIONS,
                self.mp_drawing.DrawingSpec(color=(245, 117, 66), thickness=2, circle_radius=2),
                self.mp_drawing.DrawingSpec(color=(245, 66, 230), thickness=2, circle_radius=2)
            )

            # Classify pose
            pose_result = self.classify_pose(results.pose_landmarks)

        return image_bgr, pose_result

    def close(self):
        """Release resources"""
        self.pose.close()


if __name__ == "__main__":
    # Test the pose estimator
    estimator = PoseEstimator()
    cap = cv2.VideoCapture(0)

    print("Starting pose estimation... Press 'q' to quit")

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        annotated_frame, pose_result = estimator.process_frame(frame)

        if pose_result:
            # Display pose info on frame
            y_offset = 30
            cv2.putText(annotated_frame, f"Pose: {pose_result.pose_name}",
                       (10, y_offset), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            cv2.putText(annotated_frame, f"Confidence: {pose_result.confidence:.2%}",
                       (10, y_offset + 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

            # Display feedback
            for i, fb in enumerate(pose_result.feedback[:5]):  # Show max 5 feedback items
                cv2.putText(annotated_frame, fb,
                           (10, y_offset + 60 + i * 25), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

        cv2.imshow('Yoga Pose Estimation', annotated_frame)

        if cv2.waitKey(5) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()
    estimator.close()
