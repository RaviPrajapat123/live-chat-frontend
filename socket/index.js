import { io } from "socket.io-client";

const SOCKET_URL =
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    "http://localhost:5000";

let socket = null;

export const getSocket = () => {

    if (!socket) {
        socket = io(SOCKET_URL, {
            autoConnect: false,
            transports: ["websocket"]
        });
    }
    return socket;
};

export const connectSocket = (userId) => {

    const s = getSocket();

    if (!s.connected) {
        s.connect();
    }

    if (userId) {
        s.emit("join", userId);
    }

    return s;
};

export const disconnectSocket = () => {

    if (socket && socket.connected) {
        socket.disconnect();
    }
};

export default getSocket;
