
# AERAS Project Report Summary

## Project Overview
The Accessible E-Rickshaw Automation System (AERAS) is an IoT-based solution designed to provide an easy and accessible way for elderly and special needs individuals to request e-rickshaw rides. The system replaces the need for a smartphone app with a physical, sensor-based unit.

## Key Features Implemented
- **User Detection:** An ultrasonic sensor detects the presence of a user.
- **Privilege Verification:** An LDR sensor, in combination with a laser pointer, verifies that the user is authorized to request a ride.
- **Ride Request:** A simple push button allows the user to confirm their ride request.
- **Real-Time Communication:** The system uses a Node.js backend with WebSockets to facilitate real-time communication between the user unit, the rickshaw unit, and the admin dashboard.
- **GPS Tracking:** The rickshaw unit is equipped with a GPS module to track its location.
- **Automated Points System:** The system automatically calculates and awards points to the rickshaw puller based on the drop-off location's proximity to the destination.
- **Admin Dashboard:** A web-based dashboard provides a centralized view of the system, allowing for monitoring of rides and rickshaws.

## Technology Stack
- **Hardware:** ESP32, Ultrasonic Sensor, LDR, GPS, OLED Display
- **Firmware:** Arduino C++
- **Backend:** Node.js, Express, MongoDB, WebSockets
- **Frontend:** HTML, CSS, JavaScript

## Conclusion
The AERAS project successfully demonstrates the feasibility of an app-less, IoT-based ride-hailing system. By using a combination of sensors and real-time communication, the system provides a user-friendly and accessible alternative to traditional ride-hailing services.
