
// import User from "../models/user.model.js";

// export const registerCallSocket = (io) => {

//     // Authenticate every Socket.IO connection
//     io.use(async (socket, next) => {
//         try {
//             const token = socket.handshake.auth?.token;

//             if (!token) {
//                 return next(new Error("Authentication required"));
//             }

//             // Verify token using existing MongoDB User collection
//             const user = await User.findOne({ token }).select("_id name");

//             if (!user) {
//                 return next(new Error("Invalid authentication token"));
//             }

//             // Store authenticated user information
//             socket.userId = user._id.toString();
//             socket.userName = user.name;

//             next();

//         } catch (error) {
//             console.log("Socket authentication error:", error.message);
//             next(new Error("Socket authentication failed"));
//         }
//     });


//     // Handle authenticated connections
//     io.on("connection", async (socket) => {

//         console.log(
//             `${socket.userName} connected with socket: ${socket.id}`
//         );

//         // Create a private room for this user
//         await socket.join(socket.userId);

//         console.log("User room joined:", socket.userId);


//         socket.on("disconnect", () => {
//             console.log(`${socket.userName} disconnected`);
//         });

//     });

// };





import User from "../models/user.model.js";
import Session from "../models/session.model.js";

export const registerCallSocket = (io) => {

    // Authenticate every Socket.IO connection
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const user = await User.findOne({ token }).select("_id name");

            if (!user) {
                return next(new Error("Invalid authentication token"));
            }

            socket.userId = user._id.toString();
            socket.userName = user.name;

            next();

        } catch (error) {
            console.log("Socket authentication error:", error.message);
            next(new Error("Socket authentication failed"));
        }
    });


    io.on("connection", async (socket) => {

        console.log(`${socket.userName} connected: ${socket.id}`);

        // Private room for this user
        await socket.join(socket.userId);

        // Keep track of meetings this socket has joined
        socket.data.meetings = new Set();


        // 1. Join an accepted meeting
        socket.on("meeting:join", async (data, acknowledge) => {
            try {
                const meetingId = data?.meetingId;

                if (!meetingId) {
                    return acknowledge?.({
                        success: false,
                        message: "Meeting ID is required"
                    });
                }

                // Only accepted sessions can start a meeting
                const session = await Session.findOne({
                    meetingId,
                    status: "accepted"
                }).select("host participant meetingId");

                if (!session) {
                    return acknowledge?.({
                        success: false,
                        message: "Meeting not found or not accepted"
                    });
                }

                const hostId = session.host.toString();
                const participantId = session.participant.toString();

                // Only the host and participant can join
                if (
                    socket.userId !== hostId &&
                    socket.userId !== participantId
                ) {
                    return acknowledge?.({
                        success: false,
                        message: "You are not allowed to join this meeting"
                    });
                }

                const room = `meeting:${meetingId}`;

                // Get users already in the meeting
                const existingSockets = await io.in(room).fetchSockets();

                const peers = existingSockets.map((peer) => ({
                    userId: peer.userId,
                    userName: peer.userName
                }));

                await socket.join(room);
                socket.data.meetings.add(meetingId);

                // Tell the other user that someone joined
                socket.to(room).emit("meeting:peer-joined", {
                    userId: socket.userId,
                    userName: socket.userName
                });

                acknowledge?.({
                    success: true,
                    message: "Joined meeting successfully",
                    peers,
                    role: socket.userId === hostId ? "host" : "participant"
                });

                console.log(`${socket.userName} joined meeting ${meetingId}`);

            } catch (error) {
                console.log("Meeting join error:", error.message);

                acknowledge?.({
                    success: false,
                    message: "Unable to join meeting"
                });
            }
        });


        // 2. Send WebRTC offer
        socket.on("webrtc:offer", (data) => {
            const meetingId = data?.meetingId;

            if (!socket.data.meetings.has(meetingId) || !data?.offer) {
                return;
            }

            socket.to(`meeting:${meetingId}`).emit("webrtc:offer", {
                offer: data.offer,
                from: socket.userId
            });
        });


        // 3. Send WebRTC answer
        socket.on("webrtc:answer", (data) => {
            const meetingId = data?.meetingId;

            if (!socket.data.meetings.has(meetingId) || !data?.answer) {
                return;
            }

            socket.to(`meeting:${meetingId}`).emit("webrtc:answer", {
                answer: data.answer,
                from: socket.userId
            });
        });


        // 4. Exchange ICE candidates
        socket.on("webrtc:ice-candidate", (data) => {
            const meetingId = data?.meetingId;

            if (
                !socket.data.meetings.has(meetingId) ||
                !data?.candidate
            ) {
                return;
            }

            socket.to(`meeting:${meetingId}`).emit(
                "webrtc:ice-candidate",
                {
                    candidate: data.candidate,
                    from: socket.userId
                }
            );
        });


        // 5. Leave a meeting
        socket.on("meeting:leave", (data) => {
            const meetingId = data?.meetingId;

            if (!socket.data.meetings.has(meetingId)) {
                return;
            }

            const room = `meeting:${meetingId}`;

            socket.to(room).emit("meeting:peer-left", {
                userId: socket.userId
            });

            socket.leave(room);
            socket.data.meetings.delete(meetingId);

            console.log(`${socket.userName} left meeting ${meetingId}`);
        });


        // Handle disconnection
        socket.on("disconnect", () => {

            for (const meetingId of socket.data.meetings) {
                socket.to(`meeting:${meetingId}`).emit("meeting:peer-left", {
                    userId: socket.userId
                });
            }

            console.log(`${socket.userName} disconnected`);
        });

    });
};
