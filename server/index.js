import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "socket.io";
import { publicMap } from "./map.js";
import {
  TICK_MS,
  addHuman,
  createRoom,
  roomPublic,
  setInput,
  snapshotFor,
  startWithBot,
  tickRoom,
} from "./game.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || "0.0.0.0";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true },
  pingInterval: 10000,
  pingTimeout: 20000,
});

const rooms = new Map();
const socketRoom = new Map();

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "index.html"));
});
app.use(express.static(path.join(__dirname, "public")));
app.use("/src", express.static(path.join(__dirname, "..", "src")));
app.use("/maps", express.static(path.join(__dirname, "..", "maps")));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    game: "Nuclear Bluff",
    map: "Atlantic Gate",
    rooms: rooms.size,
    transport: "socket.io",
  });
});

app.get("/api/map", (_req, res) => {
  res.json(publicMap());
});

function roomOf(socket) {
  const code = socketRoom.get(socket.id);
  return code ? rooms.get(code) : null;
}

function bind(socket, room) {
  socketRoom.set(socket.id, room.code);
  socket.join(room.code);
}

function leave(socket) {
  const room = roomOf(socket);
  socketRoom.delete(socket.id);
  if (!room) return;
  room.boats = room.boats.filter((boat) => boat.socketId !== socket.id);
  const humans = room.boats.filter((boat) => !boat.bot);
  if (!humans.length) rooms.delete(room.code);
}

io.on("connection", (socket) => {
  socket.emit("hello", { id: socket.id, map: publicMap() });

  socket.on("solo:start", (payload = {}) => {
    leave(socket);
    const room = createRoom({ mode: "solo", hostSocketId: socket.id, role: payload.role });
    rooms.set(room.code, room);
    bind(socket, room);
    socket.emit("match", { ...roomPublic(room), team: "us", you: snapshotFor(room, socket.id).you });
    socket.emit("state", snapshotFor(room, socket.id));
  });

  socket.on("room:create", (payload = {}) => {
    leave(socket);
    const room = createRoom({ mode: "lobby", hostSocketId: socket.id, role: payload.role });
    rooms.set(room.code, room);
    bind(socket, room);
    socket.emit("match", { ...roomPublic(room), team: "us" });
  });

  socket.on("room:join", (payload = {}) => {
    const room = rooms.get(String(payload.code || "").trim().toUpperCase()) || rooms.get(String(payload.code || "").trim());
    if (!room || room.phase === "over") {
      socket.emit("errorMsg", "No open room with that code.");
      return;
    }
    leave(socket);
    const boat = addHuman(room, socket.id, payload.role);
    if (!boat) {
      socket.emit("errorMsg", "That room is full.");
      return;
    }
    bind(socket, room);
    io.to(room.code).emit("match", roomPublic(room));
  });

  socket.on("room:bot", () => {
    const room = roomOf(socket);
    if (!room) return;
    startWithBot(room);
    io.to(room.code).emit("match", roomPublic(room));
  });

  socket.on("input", (payload = {}) => {
    const room = roomOf(socket);
    if (!room) return;
    setInput(room, socket.id, payload);
  });

  socket.on("disconnect", () => leave(socket));
});

setInterval(() => {
  for (const room of rooms.values()) {
    tickRoom(room);
    for (const boat of room.boats) {
      if (!boat.socketId) continue;
      io.to(boat.socketId).emit("state", snapshotFor(room, boat.socketId));
    }
  }
}, TICK_MS);

server.listen(PORT, HOST, () => {
  console.log(`Nuclear Bluff server listening on http://127.0.0.1:${PORT}`);
  console.log("Socket.IO persistent sockets. Single-player bot path: open the page and start solo.");
});
