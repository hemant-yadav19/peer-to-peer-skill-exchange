// import { io } from "socket.io-client";


//     autoConnect: false,
//     withCredentials: true
// });

// export default socket;

import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:https://peer-to-peer-skill-exchange.onrender.com";

const socket = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: true,
    transports: ["websocket", "polling"]
});

export default socket;