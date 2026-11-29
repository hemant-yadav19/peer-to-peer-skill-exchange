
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

            // Always store and read identity through socket.data
            socket.data.userId = user._id.toString();
            socket.data.userName = user.name;

            next();

        } catch (error) {
            console.log("Socket authentication error:", error.message);
            next(new Error("Socket authentication failed"));
        }
    });


    io.on("connection", async (socket) => {

        const { userId, userName } = socket.data;

        console.log(`${userName} connected: ${socket.id}`);

        // Private room for this user
        await socket.join(userId);

        // Track meetings joined by this socket
        socket.data.meetings = new Set();


        // 1. Join meeting
        socket.on("meeting:join", async (data, acknowledge) => {
            try {
                const meetingId = String(data?.meetingId || "");

                if (!meetingId) {
                    return acknowledge?.({
                        success: false,
                        message: "Meeting ID is required"
                    });
                }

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
                if (userId !== hostId && userId !== participantId) {
                    return acknowledge?.({
                        success: false,
                        message: "You are not allowed to join this meeting"
                    });
                }

                const room = `meeting:${meetingId}`;

                // Get participants already in the room
                const existingSockets = await io.in(room).fetchSockets();

                const peers = existingSockets.map((peer) => ({
                    userId: peer.data.userId,
                    userName: peer.data.userName
                }));

                await socket.join(room);
                socket.data.meetings.add(meetingId);

                // Notify existing participants
                socket.to(room).emit("meeting:peer-joined", {
                    userId,
                    userName
                });

                acknowledge?.({
                    success: true,
                    message: "Joined meeting successfully",
                    peers,
                    role: userId === hostId ? "host" : "participant"
                });

                console.log(`${userName} joined meeting ${meetingId}`);

            } catch (error) {
                console.log("Meeting join error:", error.message);

                acknowledge?.({
                    success: false,
                    message: "Unable to join meeting"
                });
            }
        });


        // 2. WebRTC offer
        socket.on("webrtc:offer", (data) => {
            const meetingId = String(data?.meetingId || "");

            if (
                !socket.data.meetings.has(meetingId) ||
                !data?.offer
            ) {
                return;
            }

            socket.to(`meeting:${meetingId}`).emit("webrtc:offer", {
                offer: data.offer,
                from: userId
            });
        });


        // 3. WebRTC answer
        socket.on("webrtc:answer", (data) => {
            const meetingId = String(data?.meetingId || "");

            if (
                !socket.data.meetings.has(meetingId) ||
                !data?.answer
            ) {
                return;
            }

            socket.to(`meeting:${meetingId}`).emit("webrtc:answer", {
                answer: data.answer,
                from: userId
            });
        });


        // 4. ICE candidates
        socket.on("webrtc:ice-candidate", (data) => {
            const meetingId = String(data?.meetingId || "");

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
                    from: userId
                }
            );
        });


        // 5. Leave meeting
        socket.on("meeting:leave", async (data) => {
            const meetingId = String(data?.meetingId || "");

            if (!socket.data.meetings.has(meetingId)) {
                return;
            }

            const room = `meeting:${meetingId}`;

            socket.to(room).emit("meeting:peer-left", {
                userId
            });

            await socket.leave(room);
            socket.data.meetings.delete(meetingId);

            console.log(`${userName} left meeting ${meetingId}`);
        });


        // 6. Handle disconnection
        socket.on("disconnecting", () => {
            for (const meetingId of socket.data.meetings) {
                socket.to(`meeting:${meetingId}`).emit("meeting:peer-left", {
                    userId
                });
            }
        });

        socket.on("disconnect", () => {
            console.log(`${userName} disconnected`);
        });

    });
};
