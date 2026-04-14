"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { io, Socket } from "socket.io-client";
import { Swords, Users, Trophy, Loader2, Globe, Clock, LogIn } from "lucide-react";
import { TypingEngine, TestResult } from "@/components/typing/TypingEngine";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getLocaleFromPathname } from "@/lib/locale";

interface Player {
  socketId: string;
  username: string;
  progress: number;
  wpm: number;
  finished: boolean;
}

interface Room {
  roomId: string;
  host: string;
  language: string;
  duration: number;
  players: number;
  maxPlayers: number;
  status: string;
}

type GameState = "lobby" | "waiting" | "countdown" | "playing" | "finished";

const LANGUAGES = ["English", "Vietnamese", "French", "German", "Spanish", "Portuguese"];
const DURATIONS = [
  { value: 15, label: "15s" },
  { value: 30, label: "30s" },
  { value: 60, label: "1 min" },
  { value: 120, label: "2 min" },
];

export default function MultiplayerClient() {
  const { data: session, status: authStatus } = useSession();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>("lobby");
  const [roomId, setRoomId] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [text, setText] = useState<string[]>([]);
  const [countdown, setCountdown] = useState(0);
  const [rankings, setRankings] = useState<Player[]>([]);
  const [error, setError] = useState("");
  const [isCreator, setIsCreator] = useState(false);
  const [publicRooms, setPublicRooms] = useState<Room[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  // Room creation options
  const [selectedLang, setSelectedLang] = useState("English");
  const [selectedDuration, setSelectedDuration] = useState(60);

  const username = (session?.user as any)?.username || session?.user?.name || "Guest";

  // Connect socket
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const s = io({ path: "/socket.io" });
    setSocket(s);
    return () => { s.disconnect(); };
  }, [authStatus]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on("room-created", ({ roomId, text, players }) => {
      setRoomId(roomId);
      setText(text);
      setPlayers(players);
      setGameState("waiting");
      setIsCreator(true);
      setShowCreate(false);
    });

    socket.on("rooms-list", ({ rooms }) => {
      setPublicRooms(rooms || []);
    });

    socket.on("player-joined", ({ players, text }) => {
      setPlayers(players);
      if (text) setText(text);
      if (gameState === "lobby") setGameState("waiting");
    });

    socket.on("countdown", ({ seconds }) => {
      setGameState("countdown");
      setCountdown(seconds);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) { clearInterval(timer); return 0; }
          return prev - 1;
        });
      }, 1000);
    });

    socket.on("game-started", () => {
      setGameState("playing");
    });

    socket.on("progress-update", ({ players }) => {
      setPlayers(players);
    });

    socket.on("player-finished", ({ players }) => {
      setPlayers(players);
    });

    socket.on("game-finished", ({ rankings }) => {
      setRankings(rankings);
      setGameState("finished");
    });

    socket.on("player-left", ({ players }) => {
      setPlayers(players);
    });

    socket.on("error", ({ message }) => {
      setError(message);
    });

    // Request rooms list
    socket.emit("get-rooms");

    return () => {
      socket.off("room-created");
      socket.off("rooms-list");
      socket.off("player-joined");
      socket.off("countdown");
      socket.off("game-started");
      socket.off("progress-update");
      socket.off("player-finished");
      socket.off("game-finished");
      socket.off("player-left");
      socket.off("error");
    };
  }, [socket, gameState]);

  // Refresh room list periodically in lobby
  useEffect(() => {
    if (gameState !== "lobby" || !socket) return;
    const interval = setInterval(() => {
      socket.emit("get-rooms");
    }, 3000);
    return () => clearInterval(interval);
  }, [gameState, socket]);

  const createRoom = () => {
    setError("");
    socket?.emit("create-room", { username, language: selectedLang, duration: selectedDuration });
  };

  const joinRoom = (targetRoomId: string) => {
    setError("");
    socket?.emit("join-room", { roomId: targetRoomId, username });
    setRoomId(targetRoomId);
    setGameState("waiting");
  };

  const startGame = () => {
    socket?.emit("start-game", { roomId });
  };

  const handleFinish = (result: TestResult) => {
    socket?.emit("finished", { roomId, wpm: result.wpm, accuracy: result.accuracy });
  };

  const resetToLobby = () => {
    setGameState("lobby");
    setRoomId("");
    setPlayers([]);
    setRankings([]);
    setShowCreate(false);
    setError("");
    socket?.emit("get-rooms");
  };

  // ─── Not logged in ───────────────────────────────────────
  if (authStatus === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
      </div>
    );
  }

  if (authStatus !== "authenticated") {
    return (
      <div className="max-w-lg mx-auto text-center space-y-6 mt-12">
        <div className="ocean-card p-8 space-y-4">
          <Swords className="w-12 h-12 mx-auto text-slate-300" />
          <h1 className="text-2xl font-black tracking-tight">Multiplayer Arena</h1>
          <p className="text-slate-400">You need to sign in to play multiplayer.</p>
          <Link
            href={`/${locale}/login`}
            className="inline-flex items-center gap-2 ocean-btn-primary text-lg px-8 py-3"
          >
            <LogIn className="w-5 h-5" /> Sign In to Play
          </Link>
        </div>
      </div>
    );
  }

  // ─── Lobby ────────────────────────────────────────────────
  if (gameState === "lobby") {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <Swords className="w-12 h-12 mx-auto" style={{ color: "var(--color-primary)" }} />
          <h1 className="text-3xl font-black tracking-tight">Multiplayer Arena</h1>
          <p className="text-slate-400">Race against other players in real-time!</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm text-center font-semibold">
            {error}
          </div>
        )}

        {/* Create Room Panel */}
        {!showCreate ? (
          <div className="ocean-card p-6 text-center">
            <button onClick={() => setShowCreate(true)} className="ocean-btn-primary text-lg py-4 w-full">
              Create a Room
            </button>
          </div>
        ) : (
          <div className="ocean-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Create New Room</h2>

            {/* Language Select */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                <Globe className="w-3 h-3 inline mr-1" /> Language
              </label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLang(lang)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                      selectedLang === lang
                        ? "text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                    style={selectedLang === lang ? { backgroundColor: "var(--color-primary)" } : {}}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Select */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                <Clock className="w-3 h-3 inline mr-1" /> Duration
              </label>
              <div className="flex gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => setSelectedDuration(d.value)}
                    className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                      selectedDuration === d.value
                        ? "text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                    style={selectedDuration === d.value ? { backgroundColor: "var(--color-primary)" } : {}}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={createRoom} className="flex-1 ocean-btn-primary py-3 text-lg">
                Create Room
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="px-6 py-3 rounded-xl text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Public Rooms List */}
        <div className="ocean-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-slate-400" />
            <h2 className="font-bold text-lg">Open Rooms</h2>
            <span className="text-xs text-slate-400 ml-auto">Auto-refreshing</span>
          </div>

          {publicRooms.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <p className="font-semibold">No open rooms right now</p>
              <p className="text-sm mt-1">Create one and invite friends!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {publicRooms.map((room) => (
                <div
                  key={room.roomId}
                  className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{room.host}&apos;s Room</div>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> {room.language}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {room.duration}s</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {room.players}/{room.maxPlayers}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => joinRoom(room.roomId)}
                    className="ocean-btn-primary px-5 py-2 text-sm"
                    disabled={room.players >= room.maxPlayers}
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Waiting Room ──────────────────────────────────────────
  if (gameState === "waiting") {
    return (
      <div className="max-w-lg mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black">Waiting Room</h1>
          <p className="text-slate-400">Share this page URL with friends to join</p>
        </div>

        <div className="ocean-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-slate-400" />
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Players ({players.length}/5)</span>
          </div>
          <div className="space-y-2">
            {players.map((p, i) => (
              <div key={p.socketId} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm" style={{ background: "rgba(37,99,235,0.1)", color: "var(--color-primary)" }}>
                  {i + 1}
                </div>
                <span className="font-semibold">{p.username}</span>
                {i === 0 && <span className="ml-auto text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Host</span>}
              </div>
            ))}
          </div>
        </div>

        {isCreator && players.length >= 2 && (
          <button onClick={startGame} className="w-full ocean-btn-primary text-lg py-4">
            Start Game
          </button>
        )}
        {isCreator && players.length < 2 && (
          <p className="text-center text-sm text-slate-400">Waiting for at least 1 more player...</p>
        )}
        {!isCreator && (
          <p className="text-center text-sm text-slate-400 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Waiting for host to start...
          </p>
        )}
        <button onClick={resetToLobby} className="w-full py-3 rounded-xl text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer">
          Leave Room
        </button>
      </div>
    );
  }

  // ─── Countdown ────────────────────────────────────────────
  if (gameState === "countdown") {
    return (
      <div className="max-w-lg mx-auto flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <p className="text-8xl font-black" style={{ color: "var(--color-primary)" }}>{countdown}</p>
          <p className="text-xl text-slate-400 font-semibold mt-4">Get Ready!</p>
        </div>
      </div>
    );
  }

  // ─── Playing ──────────────────────────────────────────────
  if (gameState === "playing") {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Progress bars */}
        <div className="ocean-card p-4 space-y-2">
          {players.map((p) => (
            <div key={p.socketId} className="flex items-center gap-3">
              <span className="text-sm font-semibold w-24 truncate">{p.username}</span>
              <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${p.progress}%`,
                    background: p.finished ? "var(--color-ocean-green)" : "var(--color-primary)",
                  }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                  {p.wpm} WPM
                </span>
              </div>
              {p.finished && <span className="text-xs font-bold text-green-500">✓</span>}
            </div>
          ))}
        </div>

        {/* Typing engine */}
        <TypingEngine
          duration={selectedDuration}
          language={selectedLang}
          customWords={text}
          onFinish={handleFinish}
          onProgress={(progress, wpm) => {
            socket?.emit("progress", { roomId, progress, wpm });
          }}
        />
      </div>
    );
  }

  // ─── Finished ─────────────────────────────────────────────
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Trophy className="w-12 h-12 mx-auto text-amber-500" />
        <h1 className="text-3xl font-black">Race Complete!</h1>
      </div>

      <div className="ocean-card p-6 space-y-3">
        {rankings.map((p, i) => (
          <div key={p.socketId} className={`flex items-center gap-4 p-4 rounded-xl ${i === 0 ? "bg-amber-50 border border-amber-200" : "bg-slate-50"}`}>
            <span className={`text-2xl font-black ${i === 0 ? "text-amber-500" : i === 1 ? "text-slate-400" : "text-amber-700"}`}>
              #{i + 1}
            </span>
            <span className="font-semibold flex-1">{p.username}</span>
            <span className="font-black text-xl" style={{ color: "var(--color-primary)" }}>{p.wpm} WPM</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={resetToLobby} className="flex-1 ocean-btn-primary py-3 text-lg">
          Play Again
        </button>
      </div>
    </div>
  );
}
