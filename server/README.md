# Nuclear Bluff server

Real-time match server for Nuclear Bluff. It keeps a Socket.IO connection open, syncs each boat's position and current action, and filters every snapshot through that boat's sonar.

This process is a long-running Node server. Deploy it on Render, Railway, or Fly.io. Do not put it on Vercel serverless hosting; those functions do not hold WebSocket connections.

## Run the single-player demo

```bash
cd server
npm install
npm start
```

Open [http://127.0.0.1:8787](http://127.0.0.1:8787) and press **START SINGLE PLAYER**. The Soviet boat is the server bot.

Health check: [http://127.0.0.1:8787/health](http://127.0.0.1:8787/health)

## Match rules

- Map: Atlantic Gate, compressed kilometers from `maps/atlantic-gate-map.md`
- US spawn south, heading 000, depth 120 m. Soviet spawn north, heading 180.
- Launch is legal within 4.7 km of enemy land, the compressed form of 100 nautical miles.
- Leaving the launch band cancels arming.
- Win: all hostile boats sunk, or own nuclear launch completed in the band.
- Lose: own boat sunk, or the enemy completes a launch near own shore.
- Contacts outside sonar range, or masked by rocks, the 78 m thermocline, or a deep valley floor, are omitted from that player's snapshot.

## Hosting

Set the start command to `npm start` and the root directory to `server`. The platform must supply `PORT`. The server listens on `0.0.0.0`.
