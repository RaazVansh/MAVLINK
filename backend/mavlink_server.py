"""
MAVLink Ground Control System - Backend Server
Connects to MAVLink simulator and streams telemetry data via WebSocket
"""

import asyncio
import json
import socketio
from pymavlink import mavutil
from flask import Flask
from flask_cors import CORS
import eventlet
-
app = Flask(__name__)
CORS(app)
sio = socketio.Server(cors_allowed_origins="*", async_mode='eventlet')
app.wsgi_app = socketio.WSGIApp(sio, app.wsgi_app)

# MAVLink connection
mavlink_connection = None
telemetry_data = {
    'heartbeat': None,
    'altitude': None,
    'speed': None,
    'flight_mode': 'UNKNOWN',
    'battery': None,
    'gps': None,
    'attitude': None,
    'system_status': None
}

def parse_flight_mode(base_mode, custom_mode):
    """Parse MAVLink flight mode from base_mode and custom_mode"""
    # Common flight modes
    if base_mode & mavutil.mavlink.MAV_MODE_FLAG_SAFETY_ARMED:
        armed = "ARMED"
    else:
        armed = "DISARMED"
    
    # Try to get mode name from custom_mode (PX4/ArduPilot specific)
    try:
        if custom_mode == 0:
            mode = "MANUAL"
        elif custom_mode == 1:
            mode = "CIRCLE"
        elif custom_mode == 2:
            mode = "STABILIZE"
        elif custom_mode == 3:
            mode = "TRAINING"
        elif custom_mode == 4:
            mode = "ACRO"
        elif custom_mode == 5:
            mode = "FLY_BY_WIRE_A"
        elif custom_mode == 6:
            mode = "FLY_BY_WIRE_B"
        elif custom_mode == 7:
            mode = "CRUISE"
        elif custom_mode == 8:
            mode = "AUTOTUNE"
        elif custom_mode == 9:
            mode = "AUTO"
        elif custom_mode == 10:
            mode = "RTL"
        elif custom_mode == 11:
            mode = "LOITER"
        elif custom_mode == 12:
            mode = "TAKEOFF"
        elif custom_mode == 13:
            mode = "AVOID_ADSB"
        elif custom_mode == 14:
            mode = "GUIDED"
        elif custom_mode == 15:
            mode = "INITIALIZING"
        elif custom_mode == 16:
            mode = "QSTABILIZE"
        elif custom_mode == 17:
            mode = "QHOVER"
        elif custom_mode == 18:
            mode = "QLOITER"
        elif custom_mode == 19:
            mode = "QLAND"
        elif custom_mode == 20:
            mode = "QRTL"
        else:
            mode = f"MODE_{custom_mode}"
    except:
        mode = "UNKNOWN"
    
    return f"{mode} ({armed})"

def process_mavlink_message(msg):
    """Process incoming MAVLink messages and update telemetry data"""
    global telemetry_data
    
    msg_type = msg.get_type()
    
    # Heartbeat message
    if msg_type == 'HEARTBEAT':
        telemetry_data['heartbeat'] = {
            'timestamp': msg.time_boot_ms if hasattr(msg, 'time_boot_ms') else None,
            'system_status': msg.system_status,
            'base_mode': msg.base_mode,
            'custom_mode': msg.custom_mode
        }
        telemetry_data['flight_mode'] = parse_flight_mode(msg.base_mode, msg.custom_mode)
        telemetry_data['system_status'] = msg.system_status
    
    # Global Position message
    elif msg_type == 'GLOBAL_POSITION_INT':
        telemetry_data['altitude'] = {
            'relative': msg.relative_alt / 1000.0,  # Convert from mm to m
            'absolute': msg.alt / 1000.0,  # Convert from mm to m
            'timestamp': msg.time_boot_ms if hasattr(msg, 'time_boot_ms') else None
        }
        
        # Calculate ground speed from velocity
        vx = msg.vx / 100.0  # Convert from cm/s to m/s
        vy = msg.vy / 100.0
        vz = msg.vz / 100.0
        ground_speed = (vx**2 + vy**2)**0.5
        
        telemetry_data['speed'] = {
            'ground_speed': ground_speed,
            'air_speed': msg.vx / 100.0 if hasattr(msg, 'vx') else None,
            'vertical_speed': vz,
            'timestamp': msg.time_boot_ms if hasattr(msg, 'time_boot_ms') else None
        }
        
        telemetry_data['gps'] = {
            'lat': msg.lat / 1e7,  # Convert from degrees * 1e7 to degrees
            'lon': msg.lon / 1e7,
            'alt': msg.alt / 1000.0,
            'relative_alt': msg.relative_alt / 1000.0
        }
    
    # Attitude message
    elif msg_type == 'ATTITUDE':
        telemetry_data['attitude'] = {
            'roll': msg.roll,
            'pitch': msg.pitch,
            'yaw': msg.yaw,
            'rollspeed': msg.rollspeed,
            'pitchspeed': msg.pitchspeed,
            'yawspeed': msg.yawspeed,
            'timestamp': msg.time_boot_ms if hasattr(msg, 'time_boot_ms') else None
        }
    
    # Battery status
    elif msg_type == 'BATTERY_STATUS':
        telemetry_data['battery'] = {
            'voltage': msg.voltages[0] / 1000.0 if msg.voltages[0] != 65535 else None,  # mV to V
            'current': msg.current_battery / 100.0 if msg.current_battery != -1 else None,  # cA to A
            'remaining': msg.battery_remaining if msg.battery_remaining != -1 else None,  # Percentage
            'timestamp': msg.time_boot_ms if hasattr(msg, 'time_boot_ms') else None
        }
    
    # VFR HUD (simpler altitude/speed data)
    elif msg_type == 'VFR_HUD':
        if telemetry_data['altitude'] is None:
            telemetry_data['altitude'] = {}
        telemetry_data['altitude']['relative'] = msg.alt
        telemetry_data['altitude']['absolute'] = msg.alt
        
        if telemetry_data['speed'] is None:
            telemetry_data['speed'] = {}
        telemetry_data['speed']['ground_speed'] = msg.groundspeed
        telemetry_data['speed']['air_speed'] = msg.airspeed
        telemetry_data['speed']['climb_rate'] = msg.climb

def mavlink_reader():
    """Read MAVLink messages in a separate thread"""
    global mavlink_connection, telemetry_data
    
    print("Starting MAVLink reader thread...")
    
    while True:
        try:
            if mavlink_connection is None:
                eventlet.sleep(1)
                continue
            
            # Wait for a message with timeout
            msg = mavlink_connection.recv_match(blocking=False, timeout=1.0)
            
            if msg is not None:
                process_mavlink_message(msg)
                # Broadcast telemetry data to all connected clients
                sio.emit('telemetry', telemetry_data)
            else:
                eventlet.sleep(0.1)
                
        except Exception as e:
            print(f"Error reading MAVLink message: {e}")
            eventlet.sleep(1)

def connect_to_mavlink(connection_string='udp:127.0.0.1:14550'):
    """
    Connect to MAVLink simulator
    Default connection: udp:127.0.0.1:14550 (PX4 SITL default)
    Alternative: tcp:127.0.0.1:5760 (ArduPilot SITL)
    """
    global mavlink_connection
    
    print(f"Connecting to MAVLink at {connection_string}...")
    
    try:
        mavlink_connection = mavutil.mavlink_connection(connection_string)
        mavlink_connection.wait_heartbeat(timeout=10)
        print("✓ Connected to MAVLink! Waiting for heartbeat...")
        print(f"  System: {mavlink_connection.target_system}, Component: {mavlink_connection.target_component}")
        return True
    except Exception as e:
        print(f"✗ Failed to connect to MAVLink: {e}")
        print("  Make sure the simulator (PX4 SITL or ArduPilot SITL) is running")
        print(f"  Expected connection: {connection_string}")
        return False

@sio.event
def connect(sid, environ):
    """Handle client connection"""
    print(f"Client connected: {sid}")
    # Send current telemetry data immediately
    sio.emit('telemetry', telemetry_data, room=sid)

@sio.event
def disconnect(sid):
    """Handle client disconnection"""
    print(f"Client disconnected: {sid}")

@app.route('/')
def index():
    """Health check endpoint"""
    return {'status': 'ok', 'mavlink_connected': mavlink_connection is not None}

@app.route('/api/telemetry')
def get_telemetry():
    """REST API endpoint for telemetry data"""
    return telemetry_data

if __name__ == '__main__':
    import sys
    
    connection_string = sys.argv[1] if len(sys.argv) > 1 else 'udp:127.0.0.1:14550'
    
   
    if connect_to_mavlink(connection_string):
       
        eventlet.spawn(mavlink_reader)
        
       
        print("\n" + "="*50)
        print("MAVLink GCS Server Starting...")
        print("="*50)
        print("WebSocket server: http://localhost:5000")
        print("REST API: http://localhost:5000/api/telemetry")
        print("="*50 + "\n")
        
        eventlet.wsgi.server(eventlet.listen(('0.0.0.0', 5000)), app)
    else:
        print("\nFailed to connect to MAVLink simulator.")
        print("Please start your simulator (PX4 SITL or ArduPilot SITL) and try again.")
        sys.exit(1)

