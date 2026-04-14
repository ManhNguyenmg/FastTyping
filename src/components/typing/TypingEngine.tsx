"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { RefreshCw, CheckCircle, AlertCircle, TrendingUp, RotateCcw, Share2, Save, Keyboard } from "lucide-react";
import { calculateAccuracy, calculatePenalty, calculateWpm, calculateRawWpm } from "@/lib/typing";
import wordLists from "@/lib/wordLists.json";

interface TypingEngineProps {
  duration?: number;
  language?: string;
  wordCount?: number;
  customWords?: string[];
  onFinish?: (result: TestResult) => void;
  onProgress?: (progress: number, wpm: number) => void;
}

export interface TestResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  correctKeystrokes: number;
  wrongKeystrokes: number;
  duration: number;
  language: string;
}

function generateWords(count: number, language: string): string[] {
  const list = (wordLists as Record<string, string[]>)[language] || (wordLists as Record<string, string[]>).English || [];
  // Fisher-Yates unbiased shuffle
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export function TypingEngine({
  duration = 60,
  language = "English",
  wordCount = 200,
  customWords,
  onFinish,
  onProgress,
}: TypingEngineProps) {
  const [words, setWords] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const [results, setResults] = useState<TestResult | null>(null);
  const [correctWords, setCorrectWords] = useState<boolean[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const mistakesRef = useRef(0);
  const [liveWpm, setLiveWpm] = useState(0);
  const [previousWpm, setPreviousWpm] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [wrongKeystrokes, setWrongKeystrokes] = useState(0);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const correctKeystrokesRef = useRef(0);
  const wrongKeystrokesRef = useRef(0);
  const totalWordsTypedRef = useRef(0);
  const correctWordsCountRef = useRef(0);
  const startTimeRef = useRef(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const currentWordRef = useRef<HTMLSpanElement>(null);

  const initTest = useCallback(() => {
    const newWords = customWords || generateWords(wordCount, language);
    setWords(newWords);
    setCurrentWordIndex(0);
    setCurrentInput("");
    setTimeLeft(duration);
    setIsActive(false);
    setResults(null);
    setCorrectWords([]);
    setMistakes(0);
    setLiveWpm(0);
    setCorrectKeystrokes(0);
    setWrongKeystrokes(0);
    correctKeystrokesRef.current = 0;
    wrongKeystrokesRef.current = 0;
    totalWordsTypedRef.current = 0;
    correctWordsCountRef.current = 0;
    startTimeRef.current = 0;
    mistakesRef.current = 0;
    if (wordsContainerRef.current) wordsContainerRef.current.scrollTop = 0;

    const savedWpm = typeof window !== "undefined" ? sessionStorage.getItem("lastWpm") : null;
    if (savedWpm) setPreviousWpm(parseInt(savedWpm));

    // Re-focus input
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [wordCount, language, duration, customWords]);

  useEffect(() => { initTest(); }, [initTest]);

  // Scroll: ensure exactly 2 lines visible, push completed line up
  useEffect(() => {
    if (currentWordRef.current && wordsContainerRef.current) {
      const container = wordsContainerRef.current;
      const word = currentWordRef.current;
      const lineHeight = 44; // matches our line-height
      const wordTop = word.offsetTop;

      // Calculate which "line" the current word is on
      // We want the current word to always be on line 1 or line 2 (0-indexed)
      const targetScroll = Math.max(0, wordTop - lineHeight);
      // Smooth snap to line boundary
      const snappedScroll = Math.floor(targetScroll / lineHeight) * lineHeight;

      if (container.scrollTop !== snappedScroll) {
        container.scrollTop = snappedScroll;
      }
    }
  }, [currentWordIndex]);

  // Timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isActive && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((p) => p - 1), 1000);
    } else if (timeLeft === 0 && isActive) {
      finishTest();
    }
    return () => clearInterval(timer);
  }, [isActive, timeLeft]);

  // Live WPM
  useEffect(() => {
    let wpmTimer: ReturnType<typeof setInterval>;
    if (isActive) {
      wpmTimer = setInterval(() => {
        if (startTimeRef.current > 0) {
          const elapsed = performance.now() - startTimeRef.current;
          setLiveWpm(calculateWpm(correctKeystrokesRef.current, wrongKeystrokesRef.current, elapsed));
        }
      }, 500);
    }
    return () => clearInterval(wpmTimer);
  }, [isActive]);

  // Global keyboard shortcuts: Alt+R to restart
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        initTest();
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [initTest]);

  const finishTest = () => {
    setIsActive(false);
    const elapsedMs = performance.now() - startTimeRef.current;
    const wpm = calculateWpm(correctKeystrokesRef.current, wrongKeystrokesRef.current, elapsedMs);
    const rawWpm = calculateRawWpm(correctKeystrokesRef.current + wrongKeystrokesRef.current, elapsedMs);
    const accuracy = calculateAccuracy(correctWordsCountRef.current, totalWordsTypedRef.current);

    const result: TestResult = {
      wpm, rawWpm, accuracy,
      errors: mistakesRef.current,
      correctKeystrokes: correctKeystrokesRef.current,
      wrongKeystrokes: wrongKeystrokesRef.current,
      duration, language,
    };
    setResults(result);
    onFinish?.(result);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("lastWpm", wpm.toString());
    }
    setPreviousWpm(wpm);
  };

  /** Mark current word as skipped (wrong) and move to next */
  const skipWord = () => {
    if (results) return;
    if (!isActive && words.length > 0) {
      setIsActive(true);
      startTimeRef.current = performance.now();
    }

    // Count as wrong word
    setCorrectWords((prev) => [...prev, false]);
    totalWordsTypedRef.current += 1;
    const penalty = calculatePenalty(words[currentWordIndex].length);
    wrongKeystrokesRef.current += penalty;
    setWrongKeystrokes(wrongKeystrokesRef.current);
    setMistakes((p) => p + 1);
    mistakesRef.current += 1;

    setCurrentWordIndex((prev) => prev + 1);
    setCurrentInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Tab = skip word (counts as wrong)
    if (e.key === "Tab") {
      e.preventDefault();
      skipWord();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Anti-cheat: reject paste/autofill (input jump > 2 chars at once)
    if (value.length > currentInput.length + 2) return;
    if (!isActive && value.length > 0) {
      setIsActive(true);
      startTimeRef.current = performance.now();
    }

    if (value.endsWith(" ")) {
      const trimmed = value.trim();
      if (trimmed.length === 0) return; // empty space = ignore
      const isCorrect = trimmed === words[currentWordIndex];
      setCorrectWords((prev) => [...prev, isCorrect]);
      totalWordsTypedRef.current += 1;

      if (isCorrect) {
        correctWordsCountRef.current += 1;
        const ks = words[currentWordIndex].length + 1;
        correctKeystrokesRef.current += ks;
        setCorrectKeystrokes(correctKeystrokesRef.current);
      } else {
        const penalty = calculatePenalty(words[currentWordIndex].length);
        wrongKeystrokesRef.current += penalty;
        setWrongKeystrokes(wrongKeystrokesRef.current);
        setMistakes((p) => p + 1);
        mistakesRef.current += 1;
      }

      const nextIndex = currentWordIndex + 1;
      setCurrentWordIndex(nextIndex);
      setCurrentInput("");

      if (onProgress && words.length > 0) {
        const progress = Math.round((nextIndex / words.length) * 100);
        const elapsed = performance.now() - startTimeRef.current;
        const currentWpm = calculateWpm(correctKeystrokesRef.current, wrongKeystrokesRef.current, elapsed);
        onProgress(progress, currentWpm);
      }
    } else {
      setCurrentInput(value);
    }
  };

  const handleShare = () => {
    if (!results) return;
    const text = `I just scored ${results.wpm} WPM with ${results.accuracy}% accuracy on FastTyping.com! 🎯`;
    if (navigator.share) {
      navigator.share({ title: "FastTyping Result", text, url: window.location.href });
    } else {
      navigator.clipboard.writeText(text);
    }
  };

  // ─── Word display font ──────────────────────────────────────────────
  const wordFontStyle: React.CSSProperties = {
    fontSize: "clamp(18px, 2.4vw, 24px)", // responsive: 18px mobile → 24px desktop
    lineHeight: "44px",
    fontFamily: '"Open Sans", "Inter", system-ui, sans-serif',
    letterSpacing: "0.02em",
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      {/* ─── Live Stats Bar (compact) ─── */}
      <div className="flex items-center gap-4 px-5 py-3 rounded-xl bg-slate-50/80 border border-slate-100">
        <div className="text-center">
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Live WPM</span>
          <span className="text-2xl font-black tabular-nums" style={{ color: "var(--color-primary)" }}>
            {isActive ? liveWpm : previousWpm}
          </span>
        </div>
        <div className="h-8 w-px bg-slate-200"></div>
        <div className="text-center">
          <span className="block text-[9px] font-bold text-emerald-500/80 uppercase tracking-wider">Keystrokes</span>
          <div>
            <span className="text-base font-black text-emerald-600 tabular-nums">{correctKeystrokes}</span>
            <span className="text-slate-300 mx-0.5">|</span>
            <span className="text-base font-black text-red-500 tabular-nums">{wrongKeystrokes}</span>
          </div>
        </div>
      </div>

      {/* ─── Word Display (2 lines, 10FF style) ─── */}
      <div
        className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 relative overflow-hidden cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        <div
          ref={wordsContainerRef}
          className="overflow-hidden w-full select-none"
          style={{
            ...wordFontStyle,
            height: "88px", // exactly 2 lines × 44px line-height
          }}
        >
          {words.map((word, index) => {
            const isCurrent = index === currentWordIndex;

            if (isCurrent) {
              return (
                <span
                  key={index}
                  ref={currentWordRef}
                  className="inline-block relative rounded"
                  style={{
                    padding: "0 6px",
                    margin: "0 3px",
                    // 10FF style: blue underline border highlight
                    borderBottom: "3px solid #2563eb",
                    backgroundColor: "rgba(37,99,235,0.06)",
                  }}
                >
                  {word.split("").map((char, ci) => {
                    let style: React.CSSProperties = { color: "#333" };
                    if (ci < currentInput.length) {
                      if (currentInput[ci] !== char) {
                        style = { color: "#dc3545", backgroundColor: "rgba(220,53,69,0.12)", borderRadius: "2px" };
                      }
                    }
                    return <span key={ci} style={style}>{char}</span>;
                  })}
                  {currentInput.length > word.length && (
                    <span style={{ color: "#dc3545", backgroundColor: "rgba(220,53,69,0.12)", borderRadius: "2px" }}>
                      {currentInput.slice(word.length)}
                    </span>
                  )}
                </span>
              );
            }

            if (index < currentWordIndex) {
              return correctWords[index] ? (
                <span key={index} className="inline-block" style={{ padding: "0 6px", margin: "0 3px", color: "#aaa", transition: "color 0.15s" }}>{word}</span>
              ) : (
                <span key={index} className="inline-block line-through" style={{ padding: "0 6px", margin: "0 3px", color: "#dc3545", backgroundColor: "rgba(220,53,69,0.08)", borderRadius: "3px", transition: "all 0.15s" }}>{word}</span>
              );
            }

            return (
              <span key={index} className="inline-block" style={{ padding: "0 6px", margin: "0 3px", color: "#444" }}>{word}</span>
            );
          })}
        </div>
      </div>

      {/* ─── Input + Timer Row ─── */}
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-white rounded-xl border border-slate-200 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <input
            ref={inputRef}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full bg-transparent px-5 py-3.5 border-none focus:ring-0 text-slate-800 placeholder-slate-300 outline-none"
            style={{ fontSize: "1.1em", fontFamily: '"Open Sans", "Inter", system-ui, sans-serif' }}
            placeholder="Start typing here..."
            value={currentInput}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            disabled={!!results}
          />
        </div>
        {/* Timer — next to input like 10FF */}
        <div
          className="shrink-0 w-16 h-12 rounded-xl flex items-center justify-center font-black text-lg tabular-nums border"
          style={{
            color: timeLeft <= 10 && isActive ? "#dc3545" : "var(--color-primary)",
            borderColor: timeLeft <= 10 && isActive ? "rgba(220,53,69,0.3)" : "rgba(37,99,235,0.2)",
            backgroundColor: timeLeft <= 10 && isActive ? "rgba(220,53,69,0.05)" : "rgba(37,99,235,0.05)",
          }}
        >
          {timeLeft}s
        </div>
        {/* Refresh — with Alt+R tooltip */}
        <div className="relative group">
          <button
            onClick={initTest}
            className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-all"
            aria-label="Restart test"
          >
            <RefreshCw className={`w-4.5 h-4.5 ${isActive ? "animate-spin" : ""}`} />
          </button>
          {/* Tooltip */}
          <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-800 text-white text-[11px] font-medium rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
            Restart (Alt+R)
          </div>
        </div>
      </div>

      {/* ─── Results ─── */}
      {results && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Hero WPM */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Your Speed</span>
            <div className="mt-1">
              <span className="text-6xl md:text-7xl font-black tabular-nums" style={{ color: "var(--color-primary)" }}>
                {results.wpm}
              </span>
              <span className="text-xl font-bold text-slate-300 ml-2">WPM</span>
            </div>
            {results.wpm > previousWpm && previousWpm > 0 && (
              <div className="mt-2 text-sm text-emerald-600 font-bold">
                ↑ {results.wpm - previousWpm} WPM improvement!
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Accuracy</span>
                <div className="text-lg font-bold text-slate-800">{results.accuracy}%</div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Keystrokes</span>
                <div className="text-lg font-bold text-slate-800">
                  <span className="text-emerald-600">{results.correctKeystrokes}</span>
                  <span className="text-slate-300 mx-0.5">|</span>
                  <span className="text-red-500">{results.wrongKeystrokes}</span>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Raw WPM</span>
                <div className="text-lg font-bold text-slate-800">{results.rawWpm}</div>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={initTest}
              className="flex-1 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              style={{ backgroundColor: "var(--color-primary)" }}
            >
              <RotateCcw className="w-4 h-4" /> Try Again
            </button>
            <button
              onClick={handleShare}
              className="px-5 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
        </div>
      )}

      {/* ─── Keyboard Shortcuts Help (bottom-right corner) ─── */}
      <div
        className="fixed bottom-4 right-4 z-40"
        onMouseEnter={() => setShowShortcuts(true)}
        onMouseLeave={() => setShowShortcuts(false)}
      >
        {/* Trigger button */}
        <button
          className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="w-4 h-4" />
        </button>

        {/* Shortcuts panel */}
        {showShortcuts && (
          <div className="absolute bottom-12 right-0 w-56 max-h-64 overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-xl p-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
              Keyboard Shortcuts
            </h4>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Restart test</span>
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-mono font-bold text-slate-500">Alt+R</kbd>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600">Skip word</span>
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-mono font-bold text-slate-500">Tab</kbd>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600">Submit word</span>
                <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-mono font-bold text-slate-500">Space</kbd>
              </div>

              <div className="border-t border-slate-100 pt-3 mt-3">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Skipped words count as errors and affect your final score.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
