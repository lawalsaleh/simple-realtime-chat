const { io } = require("socket.io-client");

const socket = io("http://localhost:3000/chat", {
    transports: ["websocket"]
})

socket.on("connect", () => {
    console.log("connected:", socket.id)

    socket.emit("join", {username: "Lawal", room: "general"})

    setTimeout(() => {
        socket.emit("send", {message: "Hello from test client!"})
    }, 1000)
})

socket.on("joined", (data) => console.log("joined:", data))
socket.on("message", (msg) => console.log("message:", msg))
socket.on("error", (e) => console.log("error:", e))
