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
    "https://peer-to-peer-skill-exchange.vercel.app",
    // "http://localhost:5173"
];

const corsOptions = {
    origin: function (origin, callback) {

        // Allow requests without an origin
        if (!origin) {
            return callback(null, true);
        }

        // Allow permanent domains
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        // Allow preview deployments belonging to your Vercel project
        const vercelPreviewRegex =
            /^https:\/\/peer-to-peer-skill-exchange-[a-z0-9-]+-nexora-483a\.vercel\.app$/;

        if (vercelPreviewRegex.test(origin)) {
            return callback(null, true);
        }

        console.log("Blocked CORS origin:", origin);

        return callback(new Error("Not allowed by CORS"));
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    credentials: true
};

// Socket.IO
const io = new Server(server, {
    cors: corsOptions
});

registerCallSocket(io);

// Express CORS
app.use(cors(corsOptions));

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
        const PORT = process.env.PORT || 7002;
       server.listen(PORT, () => {
     console.log(`Server running on port ${PORT}`);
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