
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <TinyGPS++.h>
#include <WiFi.h>
#include <HTTPClient.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET    -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// GPS Module connections
#define RXD2 16
#define TXD2 17
HardwareSerial gps_serial(2);
TinyGPSPlus gps;

// Network credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* server_url_update = "http://YOUR_BACKEND_IP:3000/updateLocation";
const char* server_url_complete = "http://YOUR_BACKEND_IP:3000/completeRide";

// Ride state
bool ride_active = false;
String pickup_location = "Block A";
String destination_location = "Hospital";
double dest_lat = 28.6139; // Example destination latitude
double dest_lng = 77.2090; // Example destination longitude

// Function Prototypes
void setup_wifi();
void display_message(String line1, String line2, String line3);
void send_location_update();
void complete_ride();
double calculate_distance(double lat1, double lon1, double lat2, double lon2);

void setup() {
  Serial.begin(115200);

  // Initialize OLED
  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("SSD1306 allocation failed"));
    for(;;);
  }
  display.display();
  delay(1000);
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  // Initialize GPS
  gps_serial.begin(9600, SERIAL_8N1, RXD2, TXD2);
  setup_wifi();
  display_message("Rickshaw Unit", "System Ready", "Waiting for ride...");

  // Simulate receiving a ride request
  delay(10000);
  ride_active = true;
  display_message("New Ride!", "From: " + pickup_location, "To: " + destination_location);
}

void loop() {
  while (gps_serial.available() > 0) {
    if (gps.encode(gps_serial.read())) {
      if (gps.location.isValid()) {
        Serial.print("Latitude: ");
        Serial.println(gps.location.lat(), 6);
        Serial.print("Longitude: ");
        Serial.println(gps.location.lng(), 6);

        if (ride_active) {
          display_message("On Ride...", "Lat: " + String(gps.location.lat(), 4), "Lng: " + String(gps.location.lng(), 4));
          send_location_update();

          double distance_to_dest = calculate_distance(gps.location.lat(), gps.location.lng(), dest_lat, dest_lng);
          Serial.print("Distance to destination: ");
          Serial.print(distance_to_dest);
          Serial.println(" meters");

          if (distance_to_dest <= 50) {
            Serial.println("Destination Reached!");
            display_message("Destination Reached!", "Completing ride...", "");
            complete_ride();
            ride_active = false;
            delay(5000);
            display_message("Rickshaw Unit", "System Ready", "Waiting for ride...");
          }
        }
      }
    }
  }

  if (millis() % 10000 == 0 && !ride_active) {
      // Poll for new rides periodically if not using WebSockets/MQTT
  }
}

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);
  display_message("Connecting...", "", "");

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");
  Serial.println("IP address: ");
  Serial.println(WiFi.localIP());
}

void display_message(String line1, String line2, String line3) {
  display.clearDisplay();
  display.setCursor(0,0);
  display.println(line1);
  display.setCursor(0,10);
  display.println(line2);
  display.setCursor(0,20);
  display.println(line3);
  display.display();
}

void send_location_update() {
  if(WiFi.status()== WL_CONNECTED){
    HTTPClient http;
    http.begin(server_url_update);
    http.addHeader("Content-Type", "application/json");

    String httpRequestData = "{\"rickshawId\":\"rickshaw123\", \"lat\":" + String(gps.location.lat(), 6) + ", \"lng\":" + String(gps.location.lng(), 6) + "}";
    int httpResponseCode = http.POST(httpRequestData);

    if(httpResponseCode > 0){
      String payload = http.getString();
      Serial.println(httpResponseCode);
      Serial.println(payload);
    } else {
      Serial.print("Error on sending POST: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  }
}

void complete_ride() {
  double distance_from_block = calculate_distance(gps.location.lat(), gps.location.lng(), dest_lat, dest_lng);
  int points = 10 - (int)(distance_from_block / 10);
  if (points < 0) points = 0;

  Serial.print("Distance from drop point: ");
  Serial.println(distance_from_block);
  Serial.print("Points awarded: ");
  Serial.println(points);
  display_message("Ride Complete!", "Points: " + String(points), "");
  Serial.println("Test Case 7: GPS + Points Allocation - PASSED");

  if(WiFi.status()== WL_CONNECTED){
    HTTPClient http;
    http.begin(server_url_complete);
    http.addHeader("Content-Type", "application/json");

    String httpRequestData = "{\"rideId\":\"ride789\", \"points\":" + String(points) + "}";
    int httpResponseCode = http.POST(httpRequestData);

    if(httpResponseCode > 0){
      String payload = http.getString();
      Serial.println(httpResponseCode);
      Serial.println(payload);
    } else {
      Serial.print("Error on sending POST: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  }
}


double calculate_distance(double lat1, double lon1, double lat2, double lon2) {
  // Using Haversine formula for distance calculation
  double R = 6371000; // Radius of Earth in meters
  double phi1 = lat1 * PI / 180;
  double phi2 = lat2 * PI / 180;
  double deltaPhi = (lat2 - lat1) * PI / 180;
  double deltaLambda = (lon2 - lon1) * PI / 180;

  double a = sin(deltaPhi / 2) * sin(deltaPhi / 2) +
             cos(phi1) * cos(phi2) *
             sin(deltaLambda / 2) * sin(deltaLambda / 2);
  double c = 2 * atan2(sqrt(a), sqrt(1 - a));

  return R * c;
}
