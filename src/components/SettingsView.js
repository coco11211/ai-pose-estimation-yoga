import React, { useState } from 'react';
import styled from 'styled-components';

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

const SettingsCard = styled.div`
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

const SettingRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  &:last-child {
    border-bottom: none;
  }

  .setting-info {
    flex: 1;

    .setting-label {
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 5px;
      color: rgba(255, 255, 255, 0.9);
    }

    .setting-description {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
`;

const Toggle = styled.label`
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;

  input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.2);
    transition: 0.4s;
    border-radius: 26px;

    &:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 4px;
      bottom: 4px;
      background-color: white;
      transition: 0.4s;
      border-radius: 50%;
    }
  }

  input:checked + .slider {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  input:checked + .slider:before {
    transform: translateX(24px);
  }
`;

const Select = styled.select`
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  min-width: 150px;

  &:focus {
    outline: none;
    border-color: #667eea;
  }

  option {
    background: #1a1a2e;
    color: white;
  }
`;

const InfoBox = styled.div`
  background: rgba(102, 126, 234, 0.1);
  border: 1px solid rgba(102, 126, 234, 0.3);
  border-radius: 10px;
  padding: 20px;
  margin-top: 10px;

  h4 {
    margin: 0 0 10px 0;
    font-size: 16px;
    color: #667eea;
  }

  p {
    margin: 5px 0;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.7);
    line-height: 1.5;
  }
`;

const Button = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.1);
  color: white;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

function SettingsView() {
  const [settings, setSettings] = useState({
    showFeedback: true,
    showLandmarks: true,
    audioFeedback: false,
    detectionSensitivity: 'medium',
    frameRate: 'normal',
    saveHistory: true,
    darkMode: true
  });

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Container>
      <Header>
        <h1>⚙️ Settings</h1>
        <p>Customize your yoga practice experience</p>
      </Header>

      <SettingsCard>
        <h3>Display Settings</h3>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Show Real-time Feedback</div>
            <div className="setting-description">
              Display pose correction tips during practice
            </div>
          </div>
          <Toggle>
            <input
              type="checkbox"
              checked={settings.showFeedback}
              onChange={() => handleToggle('showFeedback')}
            />
            <span className="slider"></span>
          </Toggle>
        </SettingRow>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Show Pose Landmarks</div>
            <div className="setting-description">
              Display skeletal overlay on video feed
            </div>
          </div>
          <Toggle>
            <input
              type="checkbox"
              checked={settings.showLandmarks}
              onChange={() => handleToggle('showLandmarks')}
            />
            <span className="slider"></span>
          </Toggle>
        </SettingRow>
      </SettingsCard>

      <SettingsCard>
        <h3>Detection Settings</h3>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Detection Sensitivity</div>
            <div className="setting-description">
              Adjust how strict the pose detection is
            </div>
          </div>
          <Select
            value={settings.detectionSensitivity}
            onChange={(e) => handleSelectChange('detectionSensitivity', e.target.value)}
          >
            <option value="low">Low - Relaxed</option>
            <option value="medium">Medium - Balanced</option>
            <option value="high">High - Strict</option>
          </Select>
        </SettingRow>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Processing Speed</div>
            <div className="setting-description">
              Higher speeds use more resources
            </div>
          </div>
          <Select
            value={settings.frameRate}
            onChange={(e) => handleSelectChange('frameRate', e.target.value)}
          >
            <option value="low">Low - Power Saving</option>
            <option value="normal">Normal - Balanced</option>
            <option value="high">High - Real-time</option>
          </Select>
        </SettingRow>
      </SettingsCard>

      <SettingsCard>
        <h3>Audio & Notifications</h3>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Audio Feedback</div>
            <div className="setting-description">
              Play sounds for pose detection and corrections
            </div>
          </div>
          <Toggle>
            <input
              type="checkbox"
              checked={settings.audioFeedback}
              onChange={() => handleToggle('audioFeedback')}
            />
            <span className="slider"></span>
          </Toggle>
        </SettingRow>
      </SettingsCard>

      <SettingsCard>
        <h3>Data & Privacy</h3>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Save Practice History</div>
            <div className="setting-description">
              Store session data locally for progress tracking
            </div>
          </div>
          <Toggle>
            <input
              type="checkbox"
              checked={settings.saveHistory}
              onChange={() => handleToggle('saveHistory')}
            />
            <span className="slider"></span>
          </Toggle>
        </SettingRow>

        <InfoBox>
          <h4>Privacy Notice</h4>
          <p>
            All pose detection and analysis happens locally on your device. No video data
            is sent to external servers. Your practice sessions and statistics are stored
            only on your computer.
          </p>
        </InfoBox>
      </SettingsCard>

      <SettingsCard>
        <h3>About</h3>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Application Version</div>
            <div className="setting-description">
              AI Yoga Pose Estimator v1.0.0
            </div>
          </div>
        </SettingRow>

        <SettingRow>
          <div className="setting-info">
            <div className="setting-label">Backend Status</div>
            <div className="setting-description">
              Python API Server with MediaPipe
            </div>
          </div>
          <Button onClick={() => window.location.reload()}>
            Refresh Connection
          </Button>
        </SettingRow>
      </SettingsCard>
    </Container>
  );
}

export default SettingsView;
