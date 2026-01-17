import { useState, useCallback, useRef, useEffect } from "react";

export type TimerMode = "normal" | "pomodoro";

export function useTimer() {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>("normal");
  const [pomodoroState, setPomodoroState] = useState<"work" | "break">("work");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);

  const POMODORO_WORK_TIME = 25 * 60 * 1000; // 25 minutes
  const POMODORO_BREAK_TIME = 5 * 60 * 1000; // 5 minutes

  const start = useCallback(() => {
    if (!isRunning) {
      startTimeRef.current = Date.now();
      setIsRunning(true);
    }
  }, [isRunning]);

  const pause = useCallback(() => {
    if (isRunning) {
      accumulatedTimeRef.current += Date.now() - startTimeRef.current;
      setIsRunning(false);
    }
  }, [isRunning]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setElapsedTime(0);
    accumulatedTimeRef.current = 0;
    startTimeRef.current = 0;
    setPomodoroState("work");
  }, []);

  const toggleMode = useCallback(() => {
    setMode(prev => prev === "normal" ? "pomodoro" : "normal");
    reset();
  }, [reset]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const currentElapsed = accumulatedTimeRef.current + (Date.now() - startTimeRef.current);
        
        if (mode === "pomodoro") {
          const targetTime = pomodoroState === "work" ? POMODORO_WORK_TIME : POMODORO_BREAK_TIME;
          if (currentElapsed >= targetTime) {
            // Switch state
            const nextState = pomodoroState === "work" ? "break" : "work";
            setPomodoroState(nextState);
            accumulatedTimeRef.current = 0;
            startTimeRef.current = Date.now();
            setElapsedTime(0);
            
            // Notification
            if (Notification.permission === "granted") {
              new Notification(nextState === "work" ? "休憩終了！" : "作業終了！", {
                body: nextState === "work" ? "作業を再開しましょう。" : "5分間の休憩です。猿も休みます。",
                icon: "/favicon.png"
              });
            }
            return;
          }
        }
        
        setElapsedTime(currentElapsed);
      }, 100);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, mode, pomodoroState]);

  const formatTime = useCallback((ms: number, timerMode: TimerMode, pState: "work" | "break") => {
    if (timerMode === "pomodoro") {
      const targetTime = pState === "work" ? POMODORO_WORK_TIME : POMODORO_BREAK_TIME;
      const remaining = Math.max(0, targetTime - ms);
      const totalSeconds = Math.floor(remaining / 1000);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }

    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }, []);

  return {
    elapsedTime,
    formattedTime: formatTime(elapsedTime, mode, pomodoroState),
    isRunning,
    mode,
    pomodoroState,
    start,
    pause,
    reset,
    toggleMode,
  };
}
