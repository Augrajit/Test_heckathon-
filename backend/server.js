
const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const WebSocket = require('ws');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// --- Database Setup ---
const MONGO_URI = "mongodb://localhost:27017/aeras"; // Replace with your MongoDB connection string
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

// --- Database Schemas ---
const rideSchema = new mongoose.Schema({
    userId: String,
    rickshawId: String,
    pickupLocation: String,
    destinationLocation: String,
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'completed'], default: 'pending' },
    requestTime: { type: Date, default: Date.now },
    completionTime: Date,
    points: Number
});
const Ride = mongoose.model('Ride', rideSchema);

const rickshawSchema = new mongoose.Schema({
    rickshawId: String,
    currentLocation: { lat: Number, lng: Number },
    status: { type: String, enum: ['available', 'on-ride'], default: 'available' },
    totalPoints: { type: Number, default: 0 }
});
const Rickshaw = mongoose.model('Rickshaw', rickshawSchema);


// --- WebSocket Server ---
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

wss.on('connection', ws => {
    console.log('Client connected');
    ws.on('message', message => {
        console.log(`Received message => ${message}`);
    });
    ws.on('close', () => {
        console.log('Client disconnected');
    });
});

function broadcast(data) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

// --- API Endpoints ---
app.post('/requestRide', async (req, res) => {
    const { userId, location } = req.body;
    console.log(`Ride request from ${userId} at ${location}`);

    const newRide = new Ride({ userId, pickupLocation: location });
    await newRide.save();

    // Notify all rickshaws about the new ride
    broadcast({ type: 'NEW_RIDE', ride: newRide });
    res.status(200).json({ message: "Ride requested successfully", rideId: newRide._id });
});

app.post('/acceptRide', async (req, res) => {
    const { rideId, rickshawId } = req.body;
    const ride = await Ride.findById(rideId);
    if (ride && ride.status === 'pending') {
        ride.status = 'accepted';
        ride.rickshawId = rickshawId;
        await ride.save();
        await Rickshaw.updateOne({ rickshawId }, { status: 'on-ride' });

        broadcast({ type: 'RIDE_ACCEPTED', rideId, rickshawId });
        res.status(200).send("Ride accepted");
    } else {
        res.status(400).send("Ride not available");
    }
});

app.post('/updateLocation', async (req, res) => {
    const { rickshawId, lat, lng } = req.body;
    await Rickshaw.updateOne({ rickshawId }, { currentLocation: { lat, lng } });
    broadcast({ type: 'LOCATION_UPDATE', rickshawId, lat, lng });
    res.status(200).send("Location updated");
});

app.post('/completeRide', async (req, res) => {
    const { rideId, points } = req.body;
    const ride = await Ride.findById(rideId);
    if (ride) {
        ride.status = 'completed';
        ride.completionTime = new Date();
        ride.points = points;
        await ride.save();

        await Rickshaw.updateOne({ rickshawId: ride.rickshawId }, { status: 'available' });
        await Rickshaw.updateOne({ rickshawId: ride.rickshawId }, { $inc: { totalPoints: points } });

        broadcast({ type: 'RIDE_COMPLETED', rideId });
        res.status(200).send("Ride completed");
    } else {
        res.status(404).send("Ride not found");
    }
});

app.get('/admin/dashboard', async (req, res) => {
    const rides = await Ride.find().sort({ requestTime: -1 }).limit(10);
    const rickshaws = await Rickshaw.find();
    const stats = {
        totalRides: await Ride.countDocuments(),
        completedRides: await Ride.countDocuments({ status: 'completed' }),
        totalRickshaws: await Rickshaw.countDocuments()
    };
    res.json({ rides, rickshaws, stats });
});


// --- Server Start ---
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
