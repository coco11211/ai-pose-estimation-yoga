# AI Yoga Pose Estimator

A production-ready Windows 11 desktop application for real-time AI-powered yoga pose estimation and correction using computer vision and deep learning.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Python](https://img.shields.io/badge/python-3.8+-green.svg)
![Node](https://img.shields.io/badge/node-16+-green.svg)
![Electron](https://img.shields.io/badge/electron-28.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-orange.svg)

## Features

### Core Functionality
- **Real-time Pose Detection**: Uses MediaPipe for accurate pose landmark detection
- **Yoga Pose Classification**: Identifies specific yoga poses including:
  - Mountain Pose (Tadasana)
  - Warrior I & II (Virabhadrasana)
  - Tree Pose (Vrksasana)
  - Downward Dog (Adho Mukha Svanasana)
  - Plank Pose (Phalakasana)
  - And more...

### Intelligent Feedback System
- **Real-time Form Correction**: Provides instant feedback on pose alignment
- **Visual Feedback**: Skeletal overlay showing body landmarks
- **Detailed Instructions**: Step-by-step guidance for pose improvement
- **Confidence Scoring**: Shows how accurately you're performing each pose

### Practice Tracking
- **Session Management**: Track your practice sessions
- **Performance Statistics**: View accuracy, duration, and progress over time
- **History**: Review past sessions and pose distributions
- **Visual Analytics**: Charts and graphs for progress tracking

### Professional UI/UX
- **Modern Design**: Clean, gradient-based interface optimized for Windows 11
- **Responsive Layout**: Adapts to different screen sizes
- **Dark Theme**: Easy on the eyes during practice
- **Intuitive Navigation**: Simple sidebar navigation between views

## Technology Stack

### Backend
- **Python 3.8+**: Core backend language
- **MediaPipe**: Google's pose estimation library
- **OpenCV**: Computer vision and image processing
- **Flask**: REST API server
- **NumPy**: Numerical computations

### Frontend
- **Electron**: Cross-platform desktop framework
- **React 18**: UI framework
- **Styled Components**: CSS-in-JS styling
- **Recharts**: Data visualization
- **Axios**: HTTP client

### Build & Packaging
- **Electron Builder**: Windows installer generation
- **NSIS**: Windows installer framework
- **Webpack**: Module bundling

## System Requirements

### Minimum Requirements
- **OS**: Windows 10 (64-bit) or Windows 11
- **Processor**: Intel Core i3 or equivalent
- **RAM**: 4 GB
- **Webcam**: 720p resolution
- **Disk Space**: 500 MB free space

### Recommended Requirements
- **OS**: Windows 11
- **Processor**: Intel Core i5 or better
- **RAM**: 8 GB or more
- **Webcam**: 1080p resolution
- **Disk Space**: 1 GB free space

## Installation

### For End Users (Windows Installer)

1. Download the latest installer from the releases page:
   - `AI-Yoga-Pose-Estimator-Setup-1.0.0.exe` (Full installer)
   - `AI-Yoga-Pose-Estimator-Portable-1.0.0.exe` (Portable version)

2. Run the installer and follow the setup wizard

3. Launch the application from:
   - Start Menu → AI Yoga Pose Estimator
   - Desktop shortcut (if created during installation)

### For Developers (Build from Source)

#### Prerequisites
- **Python 3.8+**: [Download Python](https://www.python.org/downloads/)
- **Node.js 16+**: [Download Node.js](https://nodejs.org/)
- **Git**: [Download Git](https://git-scm.com/)

#### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-pose-estimation-yoga.git
   cd ai-pose-estimation-yoga
   ```

2. **Install Python dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   cd ..
   ```

   Or use the Windows batch script:
   ```bash
   scripts\setup-python.bat
   ```

3. **Install Node.js dependencies**
   ```bash
   npm install
   ```

4. **Run in development mode**
   ```bash
   npm start
   ```

   Or use the Windows batch script:
   ```bash
   scripts\run-dev.bat
   ```

5. **Build for production**
   ```bash
   npm run build:electron
   ```

   Or use the Windows batch script:
   ```bash
   scripts\build-windows.bat
   ```

## Usage Guide

### Starting a Practice Session

1. **Launch the Application**
   - Open AI Yoga Pose Estimator from your Start Menu or desktop

2. **Navigate to Practice View**
   - Click on "Practice" in the sidebar (default view)

3. **Start Your Session**
   - Click "Start Practice Session"
   - Allow camera access when prompted
   - Position yourself in front of the camera (full body visible)

4. **Practice Yoga Poses**
   - Perform yoga poses in view of the camera
   - Watch real-time feedback on your form
   - Follow the correction suggestions

5. **End Your Session**
   - Click "End Session" when finished
   - View your session summary

### Viewing Statistics

1. Click "Statistics" in the sidebar
2. View your overall practice metrics:
   - Total sessions completed
   - Total practice time
   - Average accuracy
   - Pose distribution

### Reviewing History

1. Click "History" in the sidebar
2. Browse your past practice sessions
3. See detailed metrics for each session

### Adjusting Settings

1. Click "Settings" in the sidebar
2. Customize:
   - Display preferences
   - Detection sensitivity
   - Processing speed
   - Audio feedback

## API Documentation

The Python backend exposes a REST API on `http://localhost:5000/api`:

### Endpoints

#### Health Check
```
GET /api/health
Returns: Server health status
```

#### Session Management
```
POST /api/session/start
Body: { "user_name": "string" }
Returns: { "session_id": "string" }

POST /api/session/end
Body: { "session_id": "string" }
Returns: Session summary

GET /api/session/current
Returns: Current session data

GET /api/sessions
Returns: All sessions
```

#### Pose Detection
```
POST /api/process_frame
Body: { "frame": "base64_encoded_image" }
Returns: {
  "pose_name": "string",
  "confidence": number,
  "correct_form": boolean,
  "feedback": ["string"],
  "annotated_frame": "base64_encoded_image"
}
```

#### Statistics
```
GET /api/stats
Returns: Overall statistics

GET /api/poses/list
Returns: List of supported poses

GET /api/camera/list
Returns: Available cameras
```

## Project Structure

```
ai-pose-estimation-yoga/
├── backend/                    # Python backend
│   ├── pose_estimator.py      # Core pose estimation engine
│   ├── api_server.py          # Flask REST API
│   └── requirements.txt       # Python dependencies
├── electron/                   # Electron main process
│   └── main.js                # Electron entry point
├── src/                       # React frontend
│   ├── components/            # React components
│   │   ├── PoseEstimationView.js
│   │   ├── StatisticsView.js
│   │   ├── HistoryView.js
│   │   └── SettingsView.js
│   ├── App.js                 # Main React app
│   ├── index.js               # React entry point
│   └── index.css              # Global styles
├── public/                    # Public assets
│   └── index.html             # HTML template
├── scripts/                   # Build scripts
│   ├── setup-python.bat       # Python setup
│   ├── build-windows.bat      # Windows build
│   └── run-dev.bat            # Development run
├── assets/                    # Application assets
│   └── icon.png               # App icon
├── package.json               # Node.js configuration
├── LICENSE                    # MIT License
└── README.md                  # This file
```

## Development

### Running Tests
```bash
npm test
```

### Building for Different Targets
```bash
# Windows installer
npm run build:electron

# Windows portable
npm run build:electron:dir

# Development build
npm run build
```

### Code Style
- **JavaScript/React**: ESLint with React app configuration
- **Python**: PEP 8 style guide
- **Components**: Styled Components for styling

## Troubleshooting

### Camera Not Working
- **Check Permissions**: Ensure the app has camera access in Windows Settings
- **Close Other Apps**: Close other applications using the camera
- **Restart**: Try restarting the application

### Python Backend Not Starting
- **Check Python**: Ensure Python 3.8+ is installed and in PATH
- **Install Dependencies**: Run `pip install -r backend/requirements.txt`
- **Port Conflict**: Make sure port 5000 is not in use

### Performance Issues
- **Lower Processing Speed**: Go to Settings → Detection Settings → Processing Speed → Low
- **Close Background Apps**: Free up system resources
- **Check System Requirements**: Ensure your system meets minimum requirements

### Installation Errors
- **Run as Administrator**: Try running the installer as administrator
- **Disable Antivirus**: Temporarily disable antivirus during installation
- **Check Disk Space**: Ensure sufficient disk space available

## Privacy & Data

- **Local Processing**: All pose detection happens locally on your device
- **No Cloud Upload**: No video or image data is sent to external servers
- **Session Data**: Practice sessions stored locally in application data
- **Camera Access**: Only used during active practice sessions
- **Open Source**: Full transparency with open-source code

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **MediaPipe**: Google's excellent pose estimation framework
- **OpenCV**: Computer vision library
- **Electron**: Cross-platform desktop framework
- **React**: UI framework
- **The Yoga Community**: For inspiration and feedback

## Support

For issues, questions, or suggestions:
- **GitHub Issues**: [Create an issue](https://github.com/yourusername/ai-pose-estimation-yoga/issues)
- **Email**: support@yogaai.example.com
- **Documentation**: [Full docs](https://docs.yogaai.example.com)

## Roadmap

### Version 1.1 (Planned)
- [ ] Audio feedback for pose corrections
- [ ] More yoga poses (30+ total)
- [ ] Custom workout routines
- [ ] Multi-language support

### Version 1.2 (Planned)
- [ ] Video recording and playback
- [ ] Social sharing features
- [ ] Guided yoga sessions
- [ ] Mobile companion app

---

**Built with ❤️ for the yoga community**

**Version**: 1.0.0
**Last Updated**: 2024
**Status**: Production Ready
