import { useState, useCallback, useRef, useEffect } from "react";

export type TimerMode = "normal" | "pomodoro";

type TimerCallbacks = {
  onPomodoroWorkComplete?: () => void;
  onWorkCycleEnd?: () => void;
  onBreakEnd?: () => void;
};

export function useTimer(callbacks?: TimerCallbacks | (() => void)) {
  const normalizedCallbacks = typeof callbacks === 'function' 
    ? { onPomodoroWorkComplete: callbacks }
    : callbacks || {};
    
  const { onPomodoroWorkComplete, onWorkCycleEnd, onBreakEnd } = normalizedCallbacks;
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>("normal");
  const [pomodoroState, setPomodoroState] = useState<"work" | "break">("work");
  const [completedCycles, setCompletedCycles] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);
  const onPomodoroWorkCompleteRef = useRef(onPomodoroWorkComplete);
  const onWorkCycleEndRef = useRef(onWorkCycleEnd);
  const onBreakEndRef = useRef(onBreakEnd);

  useEffect(() => {
    onPomodoroWorkCompleteRef.current = onPomodoroWorkComplete;
    onWorkCycleEndRef.current = onWorkCycleEnd;
    onBreakEndRef.current = onBreakEnd;
  }, [onPomodoroWorkComplete, onWorkCycleEnd, onBreakEnd]);

  const [workMinutes, setWorkMinutes] = useState(() => {
    const saved = localStorage.getItem("monkey_pomodoro_work");
    return saved ? parseInt(saved) : 25;
  });
  const [breakMinutes, setBreakMinutes] = useState(() => {
    const saved = localStorage.getItem("monkey_pomodoro_break");
    return saved ? parseInt(saved) : 5;
  });

  const [workTime, setWorkTime] = useState(workMinutes * 60 * 1000);
  const [breakTime, setBreakTime] = useState(breakMinutes * 60 * 1000);

  const adjustTime = useCallback((type: "work" | "break", amountMs: number) => {
    if (isRunning) return;
    if (type === "work") {
      const nextMinutes = Math.max(1, Math.floor((workTime + amountMs) / 60000));
      setWorkMinutes(nextMinutes);
      setWorkTime(nextMinutes * 60 * 1000);
      localStorage.setItem("monkey_pomodoro_work", nextMinutes.toString());
    } else {
      const nextMinutes = Math.max(1, Math.floor((breakTime + amountMs) / 60000));
      setBreakMinutes(nextMinutes);
      setBreakTime(nextMinutes * 60 * 1000);
      localStorage.setItem("monkey_pomodoro_break", nextMinutes.toString());
    }
    reset();
  }, [isRunning, reset, workTime, breakTime]);

  const toggleMode = useCallback(() => {
    setMode(prev => prev === "normal" ? "pomodoro" : "normal");
    reset();
  }, [reset]);

  useEffect(() => {
    reset();
  }, [workTime, breakTime, mode]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const currentElapsed = accumulatedTimeRef.current + (Date.now() - startTimeRef.current);
        
        if (mode === "pomodoro") {
          const targetTime = pomodoroState === "work" ? workTime : breakTime;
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
              if (onWorkCycleEndRef.current) {
                onWorkCycleEndRef.current();
              }
            } else {
              if (onBreakEndRef.current) {
                onBreakEndRef.current();
              }
            }
            
            // Notification with safety check
            if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
              try {
                const title = nextState === "work" ? "休憩終了！" : "作業終了！ギフトボックス獲得！";
                const options = {
                  body: nextState === "work" ? "作業を再開しましょう。" : "5分間の休憩です。ギフトボックスを確認してください！",
                  icon: "/favicon.png"
                };
                
                if ('ServiceWorkerRegistration' in window && 'showNotification' in ServiceWorkerRegistration.prototype) {
                  // Service worker check for some mobile browsers
                } else {
                  new Notification(title, options);
                }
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
      const targetTime = pState === "work" ? workTime : breakTime;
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
    workMinutes,
    breakMinutes,
    start,
    pause,
    reset,
    toggleMode,
    adjustTime,
  };
}
