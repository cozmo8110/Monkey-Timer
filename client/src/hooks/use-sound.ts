import { useCallback } from "react";

type SoundType = "timer-complete" | "break-complete" | "reward" | "click";

const SOUNDS: Record<SoundType, string> = {
  "timer-complete": "/sounds/timer-complete.mp3",
  "break-complete": "/sounds/break-complete.mp3",
  "reward": "/sounds/reward.mp3",
  "click": "/sounds/click.mp3",
};

export function useSound() {
  const isSoundEnabled = useCallback(() => {
    return localStorage.getItem("monkey_sound_enabled") !== "false";
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (!isSoundEnabled()) return;
    
    try {
      const audio = new Audio(SOUNDS[type]);
      audio.volume = 0.5;
      audio.play().catch((e) => {
        console.log("Audio play failed:", e);
      });
    } catch (e) {
      console.log("Audio creation failed:", e);
    }
  }, [isSoundEnabled]);

  const vibrate = useCallback((pattern: number | number[] = [200, 100, 200]) => {
    if ("vibrate" in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        console.log("Vibration failed:", e);
      }
    }
  }, []);

  const playTimerComplete = useCallback(() => {
    playSound("timer-complete");
    vibrate([200, 100, 200, 100, 200]);
  }, [playSound, vibrate]);

  const playBreakComplete = useCallback(() => {
    playSound("break-complete");
    vibrate([100, 50, 100]);
  }, [playSound, vibrate]);

  const playReward = useCallback(() => {
    playSound("reward");
    vibrate(100);
  }, [playSound, vibrate]);

  const playClick = useCallback(() => {
    playSound("click");
    vibrate(50);
  }, [playSound, vibrate]);

  return {
    playSound,
    vibrate,
    playTimerComplete,
    playBreakComplete,
    playReward,
    playClick,
    isSoundEnabled,
  };
}
