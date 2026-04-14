import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server as SocketIOServer } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

interface RoomPlayer {
  socketId: string;
  username: string;
  progress: number; // 0-100
  wpm: number;
  finished: boolean;
}

interface Room {
  id: string;
  text: string[];
  players: Map<string, RoomPlayer>;
  status: "waiting" | "countdown" | "playing" | "finished";
  createdAt: number;
}

const rooms = new Map<string, Room>();

function generateRoomId(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateWords(count: number): string[] {
  const common = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
    "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
    "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
    "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
    "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
    "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
    "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
    "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
    "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
    "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  ];
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    result.push(common[Math.floor(Math.random() * common.length)]);
  }
  return result;
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Create a room
    socket.on("create-room", ({ username }: { username: string }) => {
      const roomId = generateRoomId();
      const text = generateWords(100);
      const room: Room = {
        id: roomId,
        text,
        players: new Map(),
        status: "waiting",
        createdAt: Date.now(),
      };
      room.players.set(socket.id, {
        socketId: socket.id,
        username,
        progress: 0,
        wpm: 0,
        finished: false,
      });
      rooms.set(roomId, room);
      socket.join(roomId);

      socket.emit("room-created", {
        roomId,
        text,
        players: Array.from(room.players.values()),
      });
    });

    // Join a room
    socket.on("join-room", ({ roomId, username }: { roomId: string; username: string }) => {
      const room = rooms.get(roomId);
      if (!room) {
        socket.emit("error", { message: "Room not found" });
        return;
      }
      if (room.status !== "waiting") {
        socket.emit("error", { message: "Game already started" });
        return;
      }
      if (room.players.size >= 5) {
        socket.emit("error", { message: "Room is full" });
        return;
      }

      room.players.set(socket.id, {
        socketId: socket.id,
        username,
        progress: 0,
        wpm: 0,
        finished: false,
      });
      socket.join(roomId);

      const players = Array.from(room.players.values());
      io.to(roomId).emit("player-joined", { players, text: room.text });
    });

    // Start game (creator only)
    socket.on("start-game", ({ roomId }: { roomId: string }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      // Verify creator
      const firstPlayer = Array.from(room.players.keys())[0];
      if (firstPlayer !== socket.id) return;

      room.status = "countdown";
      io.to(roomId).emit("countdown", { seconds: 3 });

      setTimeout(() => {
        room.status = "playing";
        io.to(roomId).emit("game-started");
      }, 3000);
    });

    // Progress update
    socket.on("progress", ({ roomId, progress, wpm }: { roomId: string; progress: number; wpm: number }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player) return;

      player.progress = progress;
      player.wpm = wpm;

      io.to(roomId).emit("progress-update", {
        players: Array.from(room.players.values()),
      });
    });

    // Player finished
    socket.on("finished", ({ roomId, wpm, accuracy }: { roomId: string; wpm: number; accuracy: number }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player) return;

      player.finished = true;
      player.wpm = wpm;
      player.progress = 100;

      const allFinished = Array.from(room.players.values()).every((p) => p.finished);
      if (allFinished) {
        room.status = "finished";
        const rankings = Array.from(room.players.values())
          .sort((a, b) => b.wpm - a.wpm);
        io.to(roomId).emit("game-finished", { rankings });
      } else {
        io.to(roomId).emit("player-finished", {
          socketId: socket.id,
          username: player.username,
          wpm,
          accuracy,
          players: Array.from(room.players.values()),
        });
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
      for (const [roomId, room] of rooms) {
        if (room.players.has(socket.id)) {
          room.players.delete(socket.id);
          if (room.players.size === 0) {
            rooms.delete(roomId);
          } else {
            io.to(roomId).emit("player-left", {
              players: Array.from(room.players.values()),
            });
          }
          break;
        }
      }
    });
  });

  // Cleanup stale rooms every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [id, room] of rooms) {
      if (now - room.createdAt > 30 * 60 * 1000) {
        rooms.delete(id);
      }
    }
  }, 5 * 60 * 1000);

  httpServer.listen(port, () => {
    console.log(`> TypeMaster running on http://${hostname}:${port}`);
  });
});
