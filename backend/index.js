// import express from "express";
// import mongoose from "mongoose";
// import userRoutes from "./routes/user.routes.js";
// import cors from "cors";
// // import multer from "multer";
// // import crypto from "crypto";
// import path from "path";

// const app=express();
// app.use(
//   cors({
//     origin: "http://localhost:5173",
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//     credentials: true,
//   })
// );

//     console.log("connected to database");
    
// }).catch((e)=>console.log(e));


// app.use(express.json());


// app.use(
//     "/uploads",
//     express.static(path.join(process.cwd(), "uploads"))
// );



// app.listen(7002,()=>{
//     console.log("listening on pot 7000");
// })

// app.get("/",(req,res)=>{
//     res.send("wello world");
// })  


// app.use(userRoutes);




import express from "express";
import mongoose from "mongoose";
import userRoutes from "./routes/user.routes.js";
import sessionRoutes from "./routes/session.routes.js";
import cors from "cors";

import path from "path";
import http from "http";
import { registerCallSocket } from "./sockets/callSocket.js";
import { Server } from "socket.io";
import "dotenv/config";

const app = express();

// HTTP server
const server = http.createServer(app);

const allowedOrigins = [
    // "https://nexora-theta-woad.vercel.app",
        // "https://peer-to-peer-skill-exchange-bnb9x5v9i-nexora-483a.vercel.app",  
        // "https://peer-to-peer-skill-exchange.vercel.app"
        // "https://localhost:5173"

    "https://peer-to-peer-skill-exchange.vercel.app",
    "https://peer-to-peer-skill-exchange-ky4wf3ihq-nexora-483a.vercel.app",
    "http://localhost:5173"

    ];


const io = new Server(server, {
    cors: {
        origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true
    }
});
registerCallSocket(io); 
// Express CORS
app.use(
    cors({
        origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true
    })
);

app.use(express.json());

// MongoDB connection
// mongoose.connect(process.env.MONGO_URI)
//     .then(() => {
//         console.log("Connected to database");
//     })
//     .catch((e) => console.log("Database error:", e));



mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to database");

        server.listen(7002, () => {
            console.log("Server running on port 7002");
        });
    })
    .catch((error) => {
        console.log("Database connection error:", error);
    });
    
// Static uploads
app.use(
    "/uploads",
    express.static(path.join(process.cwd(), "uploads"))
);

// Test route
app.get("/", (req, res) => {
    res.send("Hello world");
});


// Existing user routes
app.use(userRoutes);
app.use(sessionRoutes);



// Socket.IO connection
// io.on("connection", (socket) => {
//     console.log("User connected:", socket.id);

//     socket.on("disconnect", () => {
//         console.log("User disconnected:", socket.id);
//     });
// });

// Start server
// server.listen(7002, () => {
//     console.log("Server running on port 7002");
// });