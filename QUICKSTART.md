# Quick Start Guide - MAVLink GCS

## Prerequisites

- Python 3.8+ installed
- Node.js 16+ installed
- PX4 SITL or ArduPilot SITL simulator

## Step 1: Install Dependencies

### Install Python Dependencies
```bash
pip install -r requirements.txt
```

### Install Node.js Dependencies
```bash
npm install
```

## Step 2: Start the Drone Simulator

### Option A: PX4 SITL
```bash
# Navigate to your PX4 directory
cd ~/PX4-Autopilot  # or your PX4 path

# Start PX4 SITL
make px4_sitl gazebo
# OR
make px4_sitl jmavsim
```

### Option B: ArduPilot SITL
```bash
# Navigate to your ArduPilot directory
cd ~/ardupilot  # or your ArduPilot path

# Start ArduPilot SITL (example for quadcopter)
sim_vehicle.py -v ArduCopter -f quad
```

**Note**: The simulator must be running before starting the backend server.

## Step 3: Start the Backend Server

Open a **new terminal/command prompt** and run:

```bash
# Navigate to project directory
cd MAVLINK

# Start backend (default: PX4 SITL on udp:127.0.0.1:14550)
python backend/mavlink_server.py
```

**For ArduPilot SITL**, use:
```bash
python backend/mavlink_server.py tcp:127.0.0.1:5760
```

You should see:
```
Connecting to MAVLink at udp:127.0.0.1:14550...
✓ Connected to MAVLink! Waiting for heartbeat...
WebSocket server: http://localhost:5000
```

## Step 4: Start the Frontend Dashboard

Open **another new terminal/command prompt** and run:

```bash
# Navigate to project directory
cd MAVLINK

# Start frontend dev server
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

## Step 5: Open the Dashboard

1. Open your web browser
2. Navigate to: **http://localhost:3000**
3. You should see the MAVLink Ground Control System dashboard
4. The dashboard will automatically connect to the backend and display real-time telemetry

## Troubleshooting

### Backend won't connect to simulator
- ✅ Make sure simulator is running first
- ✅ Check the connection string matches your simulator type
- ✅ Verify simulator is sending MAVLink messages (check simulator logs)

### Frontend shows "Disconnected"
- ✅ Make sure backend is running on port 5000
- ✅ Check browser console for errors
- ✅ Verify WebSocket connection in Network tab

### No telemetry data
- ✅ Wait a few seconds - simulators take time to initialize
- ✅ Check backend terminal for MAVLink message logs
- ✅ Verify simulator is actually running and sending data

## Running Order Summary

1. **First**: Start simulator (PX4/ArduPilot SITL)
2. **Second**: Start backend (`python backend/mavlink_server.py`)
3. **Third**: Start frontend (`npm run dev`)
4. **Finally**: Open browser to `http://localhost:3000`

## Stopping the System

1. Press `Ctrl+C` in the frontend terminal
2. Press `Ctrl+C` in the backend terminal
3. Stop the simulator

