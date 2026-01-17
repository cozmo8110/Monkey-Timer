import { useState, useCallback, useRef, useEffect } from "react";

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?'-\"";

export function useMonkeyTyping(targetText: string) {
  const [currentAttempt, setCurrentAttempt] = useState("");
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [matchedLength, setMatchedLength] = useState(0);
  const [longestMatch, setLongestMatch] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [attemptsPerSecond, setAttemptsPerSecond] = useState(0);
  const [typingLog, setTypingLog] = useState<string[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const attemptsInLastSecond = useRef(0);
  const lastSecondRef = useRef<NodeJS.Timeout | null>(null);

  const generateRandomChar = useCallback(() => {
    return ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }, []);

  const checkMatch = useCallback((attempt: string, target: string): number => {
    let matchLength = 0;
    const lowerAttempt = attempt.toLowerCase();
    const lowerTarget = target.toLowerCase();
    for (let i = 0; i < Math.min(lowerAttempt.length, lowerTarget.length); i++) {
      if (lowerAttempt[i] === lowerTarget[i]) {
        matchLength++;
      } else {
        break;
      }
    }
    return matchLength;
  }, []);

  const typeNextChar = useCallback(() => {
    if (!targetText || isCompleted) return;

    setCurrentAttempt((prev) => {
      const newChar = generateRandomChar();
      const newAttempt = prev + newChar;
      const match = checkMatch(newAttempt, targetText);

      setTypingLog((prevLog) => [newChar, ...prevLog].slice(0, 100));

      if (match === newAttempt.length && match > 0) {
        setMatchedLength(match);
        if (match > longestMatch) {
          setLongestMatch(match);
        }
        if (match === targetText.length) {
          setIsCompleted(true);
          setIsRunning(false);
        }
        return newAttempt;
      } else {
        setTotalAttempts((t) => t + 1);
        attemptsInLastSecond.current += 1;
        setMatchedLength(0);
        return "";
      }
    });
  }, [targetText, generateRandomChar, checkMatch, longestMatch, isCompleted]);

  const start = useCallback(() => {
    if (!targetText || isCompleted) return;
    setIsRunning(true);
    setCurrentAttempt("");
    setMatchedLength(0);
  }, [targetText, isCompleted]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setCurrentAttempt("");
    setTotalAttempts(0);
    setMatchedLength(0);
    setLongestMatch(0);
    setIsCompleted(false);
    setAttemptsPerSecond(0);
    setTypingLog([]);
    attemptsInLastSecond.current = 0;
  }, []);

  useEffect(() => {
    if (isRunning && !isCompleted) {
      intervalRef.current = setInterval(typeNextChar, 50);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCompleted, typeNextChar]);

  useEffect(() => {
    if (isRunning) {
      lastSecondRef.current = setInterval(() => {
        setAttemptsPerSecond(attemptsInLastSecond.current);
        attemptsInLastSecond.current = 0;
      }, 1000);
    } else if (lastSecondRef.current) {
      clearInterval(lastSecondRef.current);
      lastSecondRef.current = null;
    }

    return () => {
      if (lastSecondRef.current) {
        clearInterval(lastSecondRef.current);
      }
    };
  }, [isRunning]);

  return {
    currentAttempt,
    totalAttempts,
    matchedLength,
    longestMatch,
    isRunning,
    isCompleted,
    attemptsPerSecond,
    typingLog,
    start,
    pause,
    reset,
  };
}
