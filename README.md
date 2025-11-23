# MAVLink Cloud-based Ground Control System (GCS)

A modern, web-based Ground Control System for monitoring and visualizing drone telemetry data using the MAVLink protocol. This system connects to drone simulators (PX4 SITL or ArduPilot SITL) and provides real-time telemetry visualization through a beautiful web dashboard.

## Features

- **Real-time Telemetry Display**: Monitor altitude, speed, heartbeat, flight mode, battery, GPS, and attitude data
- **WebSocket Communication**: Real-time data streaming from backend to frontend
- **Modern Web Dashboard**: Beautiful, responsive React-based UI with real-time charts
- **MAVLink Protocol Support**: Full integration with MAVLink messaging protocol
- **Simulator Support**: Works with PX4 SITL and ArduPilot SITL simulators

## System Architecture

```
Simulator (PX4/ArduPilot SITL) 
    ↓ MAVLink Protocol
Backend (Python/Flask-SocketIO)
    ↓ WebSocket
Frontend (React Dashboard)
```

## Prerequisites

### Required Software

1. **Python 3.8+** with pip
2. **Node.js 16+** with npm
3. **Drone Simulator** (choose one):
   - **PX4 SITL**: [PX4 Development Guide](https://dev.px4.io/master/en/simulation/)
   - **ArduPilot SITL**: [ArduPilot SITL Guide](https://ardupilot.org/dev/docs/sitl-simulator-software-in the loop.html)

### MAVLink Connection

The system connects to simulators via:
- **PX4 SITL**: `udp:127.0.0.1:14550` (default)
- **ArduPilot SITL**: `tcp:127.0.0.1:5760` (alternative)

## Installation

### 1. Clone or Navigate to Project Directory

```bash
cd MAVLINK
```

### 2. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 3. Install Frontend Dependencies

```bash
npm install
```

## Running the System

### Step 1: Start the Drone Simulator

#### For PX4 SITL:
```bash
# Navigate to PX4 directory
cd ~/PX4-Autopilot

# Start PX4 SITL
make px4_sitl gazebo
# or
make px4_sitl jmavsim
```

#### For ArduPilot SITL:
```bash
# Navigate to ArduPilot directory
cd ~/ardupilot

# Start ArduPilot SITL (example for quadcopter)
sim_vehicle.py -v ArduCopter -f quad
```

### Step 2: Start the Backend Server

```bash
# Default connection (PX4 SITL)
python backend/mavlink_server.py

# Or specify custom connection string
python backend/mavlink_server.py udp:127.0.0.1:14550
# For ArduPilot:
python backend/mavlink_server.py tcp:127.0.0.1:5760
```

The backend server will:
- Connect to the MAVLink simulator
- Start WebSocket server on `http://localhost:5000`
- Provide REST API at `http://localhost:5000/api/telemetry`

### Step 3: Start the Frontend Dashboard

In a new terminal:

```bash
npm run dev
```

The frontend will start on `http://localhost:3000` (or the next available port).

## Usage

1. **Start your simulator** (PX4 SITL or ArduPilot SITL)
2. **Start the backend server** - it will connect to the simulator automatically
3. **Start the frontend** - open `http://localhost:3000` in your browser
4. **Monitor telemetry** - The dashboard will display real-time data including:
   - Flight Mode and System Status
   - Altitude (Relative and Absolute)
   - Speed (Ground, Air, and Vertical)
   - Heartbeat Status
   - Battery Information (if available)
   - GPS Coordinates (if available)
   - Attitude (Roll, Pitch, Yaw)
   - Real-time Charts

## Dashboard Features

### Telemetry Cards

- **Flight Mode**: Current flight mode and armed status
- **Altitude**: Relative and absolute altitude in meters
- **Speed**: Ground speed, airspeed, and climb rate
- **Heartbeat**: Connection status and system health
- **Battery**: Voltage, current, and remaining percentage (if available)
- **GPS**: Latitude, longitude, and altitude (if available)
- **Attitude**: Roll, pitch, and yaw angles (if available)

### Real-time Charts

The dashboard includes a real-time line chart showing:
- Altitude over time
- Ground speed over time
- Climb rate over time

## API Endpoints

### WebSocket Events

- **Connection**: Automatically connects to `ws://localhost:5000`
- **Event: `telemetry`**: Receives real-time telemetry data updates

### REST API

- **GET `/api/telemetry`**: Returns current telemetry data as JSON
- **GET `/`**: Health check endpoint

## Troubleshooting

### Backend Cannot Connect to Simulator

1. **Verify simulator is running**: Check that PX4 SITL or ArduPilot SITL is active
2. **Check connection string**: Ensure the correct port and protocol are used
   - PX4: `udp:127.0.0.1:14550`
   - ArduPilot: `tcp:127.0.0.1:5760`
3. **Check firewall**: Ensure ports are not blocked
4. **Verify MAVLink messages**: Use QGroundControl or MAVProxy to verify simulator is sending MAVLink messages

### Frontend Not Receiving Data

1. **Check backend connection**: Verify backend is running and connected to simulator
2. **Check WebSocket connection**: Open browser console and verify Socket.IO connection
3. **Check CORS**: Ensure CORS is enabled (already configured in backend)
4. **Check proxy settings**: Verify Vite proxy configuration in `vite.config.js`

### No Telemetry Data Displayed

1. **Wait for messages**: Some simulators take time to start sending telemetry
2. **Check message types**: Verify simulator is sending standard MAVLink messages (HEARTBEAT, GLOBAL_POSITION_INT, etc.)
3. **Check backend logs**: Look for MAVLink message processing errors

## Project Structure

```
MAVLINK/
├── backend/
│   └── mavlink_server.py      # Backend server with MAVLink connection
├── src/
│   ├── components/
│   │   ├── TelemetryDashboard.jsx    # Main dashboard component
│   │   ├── TelemetryDashboard.css
│   │   ├── ConnectionStatus.jsx      # Connection status indicator
│   │   └── ConnectionStatus.css
│   ├── App.jsx                 # Main React app
│   ├── App.css                 # App styles
│   ├── main.jsx                # React entry point
│   └── index.css               # Global styles
├── index.html                  # HTML template
├── package.json                # Frontend dependencies
├── requirements.txt            # Backend dependencies
├── vite.config.js              # Vite configuration
└── README.md                   # This file
```

## Technologies Used

### Backend
- **Python 3.8+**
- **PyMAVLink**: MAVLink protocol implementation
- **Flask**: Web framework
- **Flask-SocketIO**: WebSocket support
- **Eventlet**: Async networking

### Frontend
- **React 18**: UI framework
- **Socket.IO Client**: WebSocket communication
- **Recharts**: Data visualization
- **Vite**: Build tool and dev server

## Development

### Adding New Telemetry Metrics

1. **Backend**: Add message handler in `process_mavlink_message()` in `backend/mavlink_server.py`
2. **Frontend**: Add display component in `src/components/TelemetryDashboard.jsx`
3. **State**: Update telemetry state structure in `src/App.jsx`

### Customizing Connection

Modify the connection string in `backend/mavlink_server.py` or pass it as a command-line argument:

```bash
python backend/mavlink_server.py udp:192.168.1.100:14550
```

## Safety Notice

⚠️ **This system is designed for SIMULATOR USE ONLY**. Do not use with real drone hardware without proper safety measures, testing, and compliance with local regulations.

## License

This project is provided as-is for educational and development purposes.

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## Resources

- [MAVLink Protocol Documentation](https://mavlink.io/en/)
- [PX4 Development Guide](https://dev.px4.io/)
- [ArduPilot Documentation](https://ardupilot.org/)
- [PyMAVLink Documentation](https://mavlink.io/en/mavgen_python/)

