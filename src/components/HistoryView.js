import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
`;

const Header = styled.div`
  h1 {
    margin: 0 0 10px 0;
    font-size: 32px;
    font-weight: 700;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  p {
    margin: 0;
    color: rgba(255, 255, 255, 0.6);
  }
`;

const SessionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const SessionCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 25px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.2);
  }
`;

const SessionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .session-title {
    font-size: 20px;
    font-weight: 600;
  }

  .session-date {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
  }
`;

const SessionStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  margin-bottom: 15px;
`;

const Stat = styled.div`
  .label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
    margin-bottom: 5px;
  }

  .value {
    font-size: 20px;
    font-weight: 600;
    color: #667eea;
  }
`;

const PosesList = styled.div`
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);

  h4 {
    margin: 0 0 10px 0;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.7);
  }
`;

const PoseItem = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  margin-bottom: 5px;
  font-size: 14px;

  .pose-name {
    color: rgba(255, 255, 255, 0.9);
  }

  .pose-count {
    color: rgba(255, 255, 255, 0.6);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.5);

  .icon {
    font-size: 60px;
    margin-bottom: 20px;
  }

  h3 {
    margin: 0 0 10px 0;
    font-size: 20px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
`;

function HistoryView() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/sessions`);

      if (response.data.success) {
        // Sort sessions by start time (newest first)
        const sorted = [...response.data.sessions].sort((a, b) => {
          return new Date(b.start_time) - new Date(a.start_time);
        });
        setSessions(sorted);
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  if (loading) {
    return (
      <Container>
        <Header>
          <h1>Session History</h1>
          <p>Loading your practice history...</p>
        </Header>
      </Container>
    );
  }

  if (sessions.length === 0) {
    return (
      <Container>
        <Header>
          <h1>📜 Session History</h1>
          <p>Review your past practice sessions</p>
        </Header>

        <EmptyState>
          <div className="icon">📋</div>
          <h3>No sessions yet</h3>
          <p>Your practice history will appear here after you complete your first session</p>
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <h1>📜 Session History</h1>
        <p>You have completed {sessions.length} practice session{sessions.length !== 1 ? 's' : ''}</p>
      </Header>

      <SessionList>
        {sessions.map((session, index) => {
          const accuracy = session.total_frames > 0
            ? ((session.correct_poses / session.total_frames) * 100).toFixed(1)
            : 0;

          return (
            <SessionCard key={session.id}>
              <SessionHeader>
                <div className="session-title">
                  Session #{sessions.length - index}
                </div>
                <div className="session-date">
                  {formatDate(session.start_time)}
                </div>
              </SessionHeader>

              <SessionStats>
                <Stat>
                  <div className="label">Duration</div>
                  <div className="value">
                    {session.duration ? formatDuration(session.duration) : 'In Progress'}
                  </div>
                </Stat>

                <Stat>
                  <div className="label">Frames Processed</div>
                  <div className="value">{session.total_frames}</div>
                </Stat>

                <Stat>
                  <div className="label">Correct Poses</div>
                  <div className="value">{session.correct_poses}</div>
                </Stat>

                <Stat>
                  <div className="label">Accuracy</div>
                  <div className="value">{accuracy}%</div>
                </Stat>
              </SessionStats>

              {session.poses_detected && session.poses_detected.length > 0 && (
                <PosesList>
                  <h4>Poses Practiced:</h4>
                  {session.poses_detected.map((pose, idx) => (
                    <PoseItem key={idx}>
                      <span className="pose-name">{pose.name}</span>
                      <span className="pose-count">
                        {pose.count} times ({pose.correct_count} correct)
                      </span>
                    </PoseItem>
                  ))}
                </PosesList>
              )}
            </SessionCard>
          );
        })}
      </SessionList>
    </Container>
  );
}

export default HistoryView;
