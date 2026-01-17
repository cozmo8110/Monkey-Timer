import { useState, useCallback, useRef, useEffect } from "react";

export type TimerMode = "normal" | "pomodoro";

export function useTimer(onPomodoroWorkComplete?: () => void) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>("normal");
  const [pomodoroState, setPomodoroState] = useState<"work" | "break">("work");
  const [completedCycles, setCompletedCycles] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);
  const onPomodoroWorkCompleteRef = useRef(onPomodoroWorkComplete);

  useEffect(() => {
    onPomodoroWorkCompleteRef.current = onPomodoroWorkComplete;
  }, [onPomodoroWorkComplete]);

  const POMODORO_WORK_TIME = 0.1 * 60 * 1000; // 25 minutes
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
            
            // Work cycle completed - trigger gift box
            if (pomodoroState === "work") {
              setCompletedCycles(c => c + 1);
              if (onPomodoroWorkCompleteRef.current) {
                onPomodoroWorkCompleteRef.current();
              }
              
              // Play completion sound
              if (typeof window !== "undefined" && (window as any).MISSION_COMPLETE_SOUND) {
                const audio = new Audio((window as any).MISSION_COMPLETE_SOUND);
                audio.volume = 1.0;
                audio.play().catch(err => console.error("Audio play failed:", err));
              }
            }
            
            // Notification with safety check
            if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
              try {
                new Notification(nextState === "work" ? "休憩終了！" : "作業終了！ギフトボックス獲得！", {
                  body: nextState === "work" ? "作業を再開しましょう。" : "5分間の休憩です。ギフトボックスを確認してください！",
                  icon: "/favicon.png"
                });
              } catch (err) {
                console.error("Failed to show notification:", err);
              }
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
    completedCycles,
    start,
    pause,
    reset,
    toggleMode,
  };
}
