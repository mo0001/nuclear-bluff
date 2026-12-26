import { io } from "socket.io-client";

const url = process.env.SMOKE_URL || "http://127.0.0.1:8787";
const socket = io(url, { transports: ["websocket"] });

const timer = setTimeout(() => {
  console.error("SMOKE_TIMEOUT");
  process.exit(1);
}, 8000);

socket.on("connect", () => {
  socket.emit("solo:start", { role: "balanced" });
});

socket.on("state", (state) => {
  if (!state.you) return;
  const leaked = (state.contacts || []).some((c) => c.range > 8.5);
  console.log(JSON.stringify({
    phase: state.phase,
    zone: state.you.zone,
    y: state.you.y,
    depth: state.you.depth,
    contacts: (state.contacts || []).length,
    leakedFarContact: leaked,
    shoreKm: state.you.shoreKm,
  }));
  clearTimeout(timer);
  socket.close();
  process.exit(leaked ? 2 : 0);
});

socket.on("connect_error", (err) => {
  console.error("SMOKE_CONNECT", err.message);
  process.exit(1);
});
