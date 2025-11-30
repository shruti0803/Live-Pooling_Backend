import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import routes from "./Routes/routes.js";

// Load env variables
dotenv.config();

// Connect MongoDB
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// 1. Create HTTP server (REQUIRED for socket.io)
const server = http.createServer(app);

// 2. Attach socket.io to the server
const io = new Server(server, {
    cors: {
        origin: "*", // Allows connection from any client origin
        methods: ["GET", "POST"]
    }
});

// Participant tracking store
let activeParticipants = {};

// ======================================
// 3. Socket.IO Logic Added HERE
// ======================================
io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // --- 1. Handle Client Joining (The React app emits 'join_poll')
    socket.on("join_poll", (user) => {
        const { studentId, name } = user;
        
        // Store the participant's data
        activeParticipants[socket.id] = { studentId, name, socketId: socket.id };
        
        // Get the list of participants (values of the object)
        const participantList = Object.values(activeParticipants);
        
        // Broadcast the updated list to ALL connected clients (including the new one)
        io.emit('participants_update', participantList);
        
        console.log(`Student joined: ${name}. Total participants: ${participantList.length}`);
    });

    // --- 2. Handle Group Chat Message (The React app emits 'chat_message')
    socket.on("chat_message", (msg) => {
        // Broadcast the message to ALL connected clients
        io.emit('chat_message', { 
            user: msg.user, 
            name: msg.name, 
            text: msg.text, 
            time: Date.now() 
        });
        console.log(`New message from ${msg.name}: ${msg.text}`);
    });

    // --- 3. Handle Disconnect
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        
        // Remove the participant
        delete activeParticipants[socket.id];
        
        // Broadcast the updated list to ALL remaining clients
        const participantList = Object.values(activeParticipants);
        io.emit('participants_update', participantList);
    });
});
// ======================================

// 4. REST API ROUTES
app.use("/api", routes);

// Health route
app.get("/", (req, res) => {
    res.send("Backend Running...");
});

// 5. Start server
server.listen(5000, () => {
    console.log("Server + Socket.io running on port 5000");
});