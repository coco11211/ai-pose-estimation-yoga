import React, { useState } from 'react';
import styled from 'styled-components';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import PoseEstimationView from './components/PoseEstimationView';
import StatisticsView from './components/StatisticsView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  color: #ffffff;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const Sidebar = styled.div`
  width: 250px;
  background: rgba(15, 15, 30, 0.8);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  padding: 20px 0;
`;

const Logo = styled.div`
  padding: 20px;
  text-align: center;
  margin-bottom: 30px;

  h1 {
    font-size: 24px;
    font-weight: 700;
    margin: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  p {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
    margin: 5px 0 0 0;
  }
`;

const NavMenu = styled.nav`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 0 10px;
`;

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  padding: 15px 20px;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  border-radius: 10px;
  transition: all 0.3s ease;
  font-weight: 500;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #ffffff;
  }

  &.active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
  }

  span {
    margin-left: 12px;
  }
`;

const Icon = styled.span`
  font-size: 20px;
  width: 24px;
  text-align: center;
`;

const MainContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 30px;
`;

const Footer = styled.div`
  padding: 20px;
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
`;

function App() {
  return (
    <Router>
      <AppContainer>
        <Sidebar>
          <Logo>
            <h1>🧘 Yoga AI</h1>
            <p>Pose Estimation & Correction</p>
          </Logo>

          <NavMenu>
            <NavItem to="/" end>
              <Icon>📹</Icon>
              <span>Practice</span>
            </NavItem>
            <NavItem to="/statistics">
              <Icon>📊</Icon>
              <span>Statistics</span>
            </NavItem>
            <NavItem to="/history">
              <Icon>📜</Icon>
              <span>History</span>
            </NavItem>
            <NavItem to="/settings">
              <Icon>⚙️</Icon>
              <span>Settings</span>
            </NavItem>
          </NavMenu>

          <Footer>
            Version 1.0.0
            <br />
            © 2024 Yoga AI Team
          </Footer>
        </Sidebar>

        <MainContent>
          <Routes>
            <Route path="/" element={<PoseEstimationView />} />
            <Route path="/statistics" element={<StatisticsView />} />
            <Route path="/history" element={<HistoryView />} />
            <Route path="/settings" element={<SettingsView />} />
          </Routes>
        </MainContent>
      </AppContainer>
    </Router>
  );
}

export default App;
