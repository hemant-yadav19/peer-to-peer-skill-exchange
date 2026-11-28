import { io } from "socket.io-client";

const socket = io("http://localhost:https://peer-to-peer-skill-exchange.onrender.com", {
    autoConnect: false,
    withCredentials: true
});

export default socket;