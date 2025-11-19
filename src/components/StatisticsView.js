import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 25px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;

  .icon {
    font-size: 40px;
    margin-bottom: 15px;
  }

  .value {
    font-size: 36px;
    font-weight: 700;
    margin-bottom: 10px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .label {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
  }
`;

const ChartCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 25px;
  border: 1px solid rgba(255, 255, 255, 0.1);

  h3 {
    margin: 0 0 20px 0;
    font-size: 20px;
    color: rgba(255, 255, 255, 0.9);
  }
`;

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'];

function StatisticsView() {
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);

      // Load overall stats
      const statsResponse = await axios.get(`${API_BASE_URL}/stats`);
      if (statsResponse.data.success) {
        setStats(statsResponse.data.stats);
      }

      // Load sessions
      const sessionsResponse = await axios.get(`${API_BASE_URL}/sessions`);
      if (sessionsResponse.data.success) {
        setSessions(sessionsResponse.data.sessions);
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <Header>
          <h1>Statistics</h1>
          <p>Loading your practice data...</p>
        </Header>
      </Container>
    );
  }

  if (!stats) {
    return (
      <Container>
        <Header>
          <h1>Statistics</h1>
          <p>No data available yet. Start practicing to see your statistics!</p>
        </Header>
      </Container>
    );
  }

  // Prepare pose distribution data
  const poseDistribution = {};
  sessions.forEach(session => {
    if (session.poses_detected) {
      session.poses_detected.forEach(pose => {
        if (!poseDistribution[pose.name]) {
          poseDistribution[pose.name] = 0;
        }
        poseDistribution[pose.name] += pose.count;
      });
    }
  });

  const poseChartData = Object.entries(poseDistribution).map(([name, count]) => ({
    name: name.split('(')[0].trim(),
    value: count
  }));

  // Prepare accuracy over time data
  const accuracyData = sessions.map((session, idx) => {
    const accuracy = session.total_frames > 0
      ? ((session.correct_poses / session.total_frames) * 100).toFixed(1)
      : 0;

    return {
      session: `S${idx + 1}`,
      accuracy: parseFloat(accuracy)
    };
  });

  return (
    <Container>
      <Header>
        <h1>📊 Statistics</h1>
        <p>Track your yoga practice progress and performance</p>
      </Header>

      <StatsGrid>
        <StatCard>
          <div className="icon">🧘</div>
          <div className="value">{stats.total_sessions}</div>
          <div className="label">Total Sessions</div>
        </StatCard>

        <StatCard>
          <div className="icon">⏱️</div>
          <div className="value">{Math.floor(stats.total_duration / 60)}</div>
          <div className="label">Minutes Practiced</div>
        </StatCard>

        <StatCard>
          <div className="icon">✓</div>
          <div className="value">{stats.accuracy}%</div>
          <div className="label">Average Accuracy</div>
        </StatCard>

        <StatCard>
          <div className="icon">🎯</div>
          <div className="value">{stats.total_poses_detected}</div>
          <div className="label">Poses Detected</div>
        </StatCard>
      </StatsGrid>

      {poseChartData.length > 0 && (
        <ChartCard>
          <h3>Pose Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={poseChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {poseChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {accuracyData.length > 0 && (
        <ChartCard>
          <h3>Accuracy Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={accuracyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="session" stroke="rgba(255,255,255,0.6)" />
              <YAxis stroke="rgba(255,255,255,0.6)" />
              <Tooltip
                contentStyle={{
                  background: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#667eea"
                strokeWidth={3}
                dot={{ fill: '#667eea', r: 5 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {sessions.length > 0 && (
        <ChartCard>
          <h3>Session Duration (seconds)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sessions.map((s, idx) => ({ session: `S${idx + 1}`, duration: s.duration || 0 }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="session" stroke="rgba(255,255,255,0.6)" />
              <YAxis stroke="rgba(255,255,255,0.6)" />
              <Tooltip
                contentStyle={{
                  background: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="duration" fill="url(#colorGradient)" />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#764ba2" stopOpacity={0.8} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </Container>
  );
}

export default StatisticsView;
