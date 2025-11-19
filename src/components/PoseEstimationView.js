import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const Container = styled.div`
  display: flex;
  gap: 30px;
  height: 100%;
`;

const VideoSection = styled.div`
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InfoSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Card = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 25px;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const VideoContainer = styled(Card)`
  position: relative;
  aspect-ratio: 16/9;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
`;

const Video = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: ${props => props.show ? 'block' : 'none'};
`;

const Canvas = styled.canvas`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: ${props => props.show ? 'block' : 'none'};
`;

const PlaceholderImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const Placeholder = styled.div`
  text-align: center;
  color: rgba(255, 255, 255, 0.5);

  h3 {
    margin: 0 0 10px 0;
    font-size: 20px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
`;

const ControlBar = styled.div`
  display: flex;
  gap: 15px;
  justify-content: center;
  align-items: center;
`;

const Button = styled.button`
  padding: 12px 30px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;

  ${props => props.primary && `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
    }
  `}

  ${props => props.secondary && `
    background: rgba(255, 255, 255, 0.1);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  `}

  ${props => props.danger && `
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: white;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(245, 87, 108, 0.4);
    }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
  }
`;

const StatusCard = styled(Card)`
  h3 {
    margin: 0 0 15px 0;
    font-size: 18px;
    color: rgba(255, 255, 255, 0.9);
  }
`;

const PoseInfo = styled.div`
  margin-bottom: 20px;

  .pose-name {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 10px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .confidence {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.7);
  }
`;

const ConfidenceBar = styled.div`
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-top: 8px;

  .fill {
    height: 100%;
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    transition: width 0.3s ease;
  }
`;

const FormStatus = styled.div`
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
  font-weight: 600;
  text-align: center;

  ${props => props.correct && `
    background: rgba(76, 175, 80, 0.2);
    border: 1px solid rgba(76, 175, 80, 0.5);
    color: #4caf50;
  `}

  ${props => !props.correct && `
    background: rgba(255, 152, 0, 0.2);
    border: 1px solid rgba(255, 152, 0, 0.5);
    color: #ff9800;
  `}
`;

const FeedbackList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    padding: 10px;
    margin-bottom: 8px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 8px;
    font-size: 14px;
    border-left: 3px solid ${props => props.correct ? '#4caf50' : '#ff9800'};

    &:last-child {
      margin-bottom: 0;
    }
  }
`;

const SessionInfo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;

  .stat {
    text-align: center;

    .label {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.6);
      margin-bottom: 5px;
    }

    .value {
      font-size: 24px;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }
`;

function PoseEstimationView() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [currentPose, setCurrentPose] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [sessionStats, setSessionStats] = useState({ total_frames: 0, correct_poses: 0 });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => {
      stopCamera();
      if (isSessionActive) {
        endSession();
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Failed to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const startSession = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/session/start`, {
        user_name: 'User'
      });

      if (response.data.success) {
        setSessionId(response.data.session_id);
        setIsSessionActive(true);
        await startCamera();
        startProcessing();
      }
    } catch (error) {
      console.error('Error starting session:', error);
      alert('Failed to start session');
    }
  };

  const endSession = async () => {
    try {
      if (sessionId) {
        await axios.post(`${API_BASE_URL}/session/end`, {
          session_id: sessionId
        });
      }
    } catch (error) {
      console.error('Error ending session:', error);
    } finally {
      stopProcessing();
      stopCamera();
      setIsSessionActive(false);
      setSessionId(null);
      setCurrentPose(null);
      setSessionStats({ total_frames: 0, correct_poses: 0 });
    }
  };

  const startProcessing = () => {
    intervalRef.current = setInterval(async () => {
      if (videoRef.current && canvasRef.current) {
        const canvas = canvasRef.current;
        const video = videoRef.current;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        const frameData = canvas.toDataURL('image/jpeg', 0.8);

        try {
          const response = await axios.post(`${API_BASE_URL}/process_frame`, {
            frame: frameData
          });

          if (response.data.success && response.data.pose_detected) {
            setCurrentPose({
              name: response.data.pose_name,
              confidence: response.data.confidence,
              correct_form: response.data.correct_form,
              feedback: response.data.feedback
            });

            // Update canvas with annotated frame
            if (response.data.annotated_frame) {
              const img = new Image();
              img.onload = () => {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              };
              img.src = response.data.annotated_frame;
            }
          }

          // Update session stats
          if (isSessionActive && sessionId) {
            const statsResponse = await axios.get(`${API_BASE_URL}/session/current`);
            if (statsResponse.data.success) {
              setSessionStats(statsResponse.data.session);
            }
          }
        } catch (error) {
          console.error('Error processing frame:', error);
        }
      }
    }, 500); // Process every 500ms
  };

  const stopProcessing = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const accuracy = sessionStats.total_frames > 0
    ? ((sessionStats.correct_poses / sessionStats.total_frames) * 100).toFixed(1)
    : 0;

  return (
    <Container>
      <VideoSection>
        <VideoContainer>
          {!isCameraActive ? (
            <Placeholder>
              <h3>📹 Camera Not Active</h3>
              <p>Start a session to begin pose estimation</p>
            </Placeholder>
          ) : (
            <>
              <Video ref={videoRef} autoPlay show={!isSessionActive} />
              <Canvas ref={canvasRef} show={isSessionActive} />
            </>
          )}
        </VideoContainer>

        <Card>
          <ControlBar>
            {!isSessionActive ? (
              <Button primary onClick={startSession}>
                ▶️ Start Practice Session
              </Button>
            ) : (
              <Button danger onClick={endSession}>
                ⏹️ End Session
              </Button>
            )}
          </ControlBar>
        </Card>
      </VideoSection>

      <InfoSection>
        {isSessionActive && currentPose && (
          <StatusCard>
            <h3>Current Pose</h3>
            <PoseInfo>
              <div className="pose-name">{currentPose.name}</div>
              <div className="confidence">
                Confidence: {(currentPose.confidence * 100).toFixed(1)}%
              </div>
              <ConfidenceBar>
                <div className="fill" style={{ width: `${currentPose.confidence * 100}%` }} />
              </ConfidenceBar>
            </PoseInfo>

            <FormStatus correct={currentPose.correct_form}>
              {currentPose.correct_form ? '✓ Correct Form' : '⚠ Needs Adjustment'}
            </FormStatus>

            {currentPose.feedback && currentPose.feedback.length > 0 && (
              <>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
                  Feedback:
                </h4>
                <FeedbackList correct={currentPose.correct_form}>
                  {currentPose.feedback.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </FeedbackList>
              </>
            )}
          </StatusCard>
        )}

        {isSessionActive && (
          <StatusCard>
            <h3>Session Statistics</h3>
            <SessionInfo>
              <div className="stat">
                <div className="label">Total Frames</div>
                <div className="value">{sessionStats.total_frames || 0}</div>
              </div>
              <div className="stat">
                <div className="label">Correct Poses</div>
                <div className="value">{sessionStats.correct_poses || 0}</div>
              </div>
              <div className="stat">
                <div className="label">Accuracy</div>
                <div className="value">{accuracy}%</div>
              </div>
              <div className="stat">
                <div className="label">Poses Detected</div>
                <div className="value">{sessionStats.poses_detected?.length || 0}</div>
              </div>
            </SessionInfo>
          </StatusCard>
        )}

        {!isSessionActive && (
          <StatusCard>
            <h3>Welcome!</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: '1.6' }}>
              Ready to practice yoga? Click "Start Practice Session" to begin.
              The AI will detect your poses and provide real-time feedback to help improve your form.
            </p>
          </StatusCard>
        )}
      </InfoSection>
    </Container>
  );
}

export default PoseEstimationView;
