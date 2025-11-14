
# ACCESSIBLE E-RICKSHAW AUTOMATION SYSTEM (AERAS)

## 🎯 Objective
This project is an app-less, IoT-based E-Rickshaw ride request system designed for elderly and special needs users. It utilizes physical location blocks with multi-sensor authentication to provide a simple and accessible way to call for a ride.

## 🧩 System Modules
The project is divided into four main modules:
1.  **User-Side Hardware (ESP32):** A stationary unit that detects users, verifies their privilege using a laser, and allows them to request a ride via a push button.
2.  **Rickshaw-Side Unit (ESP32 + GPS):** A mobile unit mounted on the e-rickshaw that receives ride notifications, tracks its location via GPS, and communicates with the backend.
3.  **Backend System (Node.js):** A server that manages ride requests, real-time communication between the user and rickshaw units, and data storage.
4.  **Admin Dashboard:** A web-based interface for monitoring the system, viewing ride history, and managing rickshaws.

## 🔧 Hardware Requirements
- 2 x ESP32 Development Boards
- HC-SR04 Ultrasonic Sensor
- LDR Sensor
- Push Button
- Buzzer
- LEDs (Red, Yellow, Green)
- SSD1306 OLED Display (I2C)
- Neo-6M GPS Module
- Laser Pointer (for testing)
- Breadboards and Jumper Wires

## 📚 Software & Library Requirements
### User-Side & Rickshaw-Side (Arduino IDE)
- ESP32 Board Manager
- `Adafruit_SSD1306` library
- `Adafruit_GFX` library
- `TinyGPS++` library (for rickshaw-side)
- `WiFi` library
- `HTTPClient` library

### Backend (Node.js)
- Node.js (v14 or later)
- MongoDB
- Dependencies (from `package.json`): `express`, `mongoose`, `ws`, `cors`, `body-parser`

## ⚙️ Installation and Setup

### 1. Backend
1.  Navigate to the `backend` directory: `cd backend`
2.  Install dependencies: `npm install`
3.  Make sure your MongoDB server is running.
4.  Update the `MONGO_URI` in `server.js` with your MongoDB connection string.
5.  Start the server: `npm start`

### 2. User-Side & Rickshaw-Side Hardware
1.  Open the `.ino` files in the Arduino IDE.
2.  Install the required libraries from the Arduino Library Manager.
3.  Select the correct ESP32 board from the `Tools > Board` menu.
4.  Update the Wi-Fi credentials (`ssid` and `password`) in both `.ino` files.
5.  Update the `server_url` in both `.ino` files to point to your backend's IP address.
6.  Connect the components to the ESP32s as per the circuit diagrams in the `docs` folder.
7.  Upload the code to each ESP32.

## 🚀 How to Run the System
1.  Ensure the backend server is running.
2.  Power on both the user-side and rickshaw-side ESP32 units.
3.  Open the Serial Monitor in the Arduino IDE for both units to view logs.
4.  To simulate a ride request:
    -   Move an object within 10 meters of the ultrasonic sensor for at least 3 seconds.
    -   Shine a laser pointer on the LDR sensor.
    -   Press the push button.
5.  The admin dashboard (`dashboard/index.html`) will show the new ride request and subsequent status updates in real-time.

## 🧪 Test Cases & Serial Monitor Output
The serial monitor for the user-side device will log the pass/fail status of the hardware test cases:
```
// Sample Output from User-Side Serial Monitor
Distance: 50
Test Case 1: Ultrasonic Distance Detection - PASSED
LDR Value: 3500
Test Case 2: LDR + Laser Verification - PASSED
Button Pressed!
Test Case 3: Button + Buzzer Confirmation - PASSED
LED State: Yellow
Test Case 4: LED Indicators - PASSED
OLED Display: Ride Requested!
Waiting...
Test Case 5: OLED Display Info System - PASSED
Test Case 6: Web Application Integration - PASSED (Simulated)
```

The rickshaw-side serial monitor will show GPS data and points calculation:
```
// Sample Output from Rickshaw-Side Serial Monitor
Latitude: 28.6139
Longitude: 77.2090
Distance to destination: 25.5 meters
Destination Reached!
Distance from drop point: 15.2
Points awarded: 8
Test Case 7: GPS + Points Allocation - PASSED
```
