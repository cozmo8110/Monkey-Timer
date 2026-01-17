import { useState, useCallback, useRef, useEffect } from "react";

export type MonkeyType = "normal" | "baka" | "genius";

const LOWERCASE_ALPHABET = "abcdefghijklmnopqrstuvwxyz ";
const FULL_KEYBOARD = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;':\",./<>?`~ ";

export function useMonkeyTyping(targetText: string, monkeyType: MonkeyType = "normal") {
  const [currentAttempt, setCurrentAttempt] = useState("");
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [matchedLength, setMatchedLength] = useState(0);
  const [longestMatch, setLongestMatch] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [attemptsPerSecond, setAttemptsPerSecond] = useState(0);
  const [typingLog, setTypingLog] = useState<string[]>([]);
  const [geniusPrediction, setGeniusPrediction] = useState("");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const attemptsInLastSecond = useRef(0);
  const lastSecondRef = useRef<NodeJS.Timeout | null>(null);
  const geniusIndexRef = useRef(0);
  const isFetchingRef = useRef(false);
  const lastFeedbackRef = useRef("");

  const generateRandomChar = useCallback(() => {
    if (monkeyType === "normal") {
      return LOWERCASE_ALPHABET[Math.floor(Math.random() * LOWERCASE_ALPHABET.length)];
    } else if (monkeyType === "baka") {
      return FULL_KEYBOARD[Math.floor(Math.random() * FULL_KEYBOARD.length)];
    }
    return LOWERCASE_ALPHABET[Math.floor(Math.random() * LOWERCASE_ALPHABET.length)];
  }, [monkeyType]);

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

  const fetchGeniusPrediction = useCallback(async (feedback?: string, matched?: string) => {
    if (isFetchingRef.current || !targetText) return;
    isFetchingRef.current = true;
    try {
      const response = await fetch("/api/genius-predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          targetText, 
          feedback, 
          currentMatched: matched || targetText.substring(0, matchedLength) 
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setGeniusPrediction(data.prediction || "");
        geniusIndexRef.current = 0;
      }
    } catch (error) {
      console.error("Genius prediction failed:", error);
    } finally {
      isFetchingRef.current = false;
    }
  }, [targetText, matchedLength]);

  const typeNextChar = useCallback(() => {
    if (!targetText || isCompleted) return;

    setCurrentAttempt((prev) => {
      let newChar: string;

      if (monkeyType === "genius" && geniusPrediction) {
        if (geniusIndexRef.current < geniusPrediction.length) {
          newChar = geniusPrediction[geniusIndexRef.current];
          geniusIndexRef.current++;
        } else {
          newChar = generateRandomChar();
        }
      } else {
        newChar = generateRandomChar();
      }

      const newAttempt = prev + newChar;
      const match = checkMatch(newAttempt, targetText);

      setTypingLog((prevLog) => [newChar, ...prevLog].slice(0, 100));

      if (match === newAttempt.length && match > 0) {
        // Still matching the prefix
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
        // Mistake made
        setTotalAttempts((t) => t + 1);
        attemptsInLastSecond.current += 1;
        
        // If we made a mistake, we need to decide where to restart from.
        // The current implementation resets currentAttempt to "", but the user wants to keep context.
        // However, the Infinite Monkey Theorem logic usually implies a full restart on mistake.
        // To make it "Genius", we'll keep the matched prefix in the next AI prompt.
        
        if (monkeyType === "genius") {
          const correctPrefix = targetText.substring(0, matchedLength);
          const feedback = `Mistake at position ${newAttempt.length}. Typed "${newChar}" but expected "${targetText[matchedLength] || ""}". Full attempt: "${newAttempt}"`;
          lastFeedbackRef.current = feedback;
          fetchGeniusPrediction(feedback, correctPrefix);
        }
        
        setMatchedLength(0);
        geniusIndexRef.current = 0;
        return "";
      }
    });
  }, [targetText, generateRandomChar, checkMatch, longestMatch, isCompleted, monkeyType, geniusPrediction, fetchGeniusPrediction, matchedLength]);

  const start = useCallback(() => {
    if (!targetText || isCompleted) return;
    setIsRunning(true);
    setCurrentAttempt("");
    setMatchedLength(0);
    geniusIndexRef.current = 0;
    
    if (monkeyType === "genius") {
      fetchGeniusPrediction();
    }
  }, [targetText, isCompleted, monkeyType, fetchGeniusPrediction]);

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
    setGeniusPrediction("");
    attemptsInLastSecond.current = 0;
    geniusIndexRef.current = 0;
  }, []);

  useEffect(() => {
    if (isRunning && !isCompleted) {
      const interval = monkeyType === "genius" ? 50 : 10;
      intervalRef.current = setInterval(typeNextChar, interval);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCompleted, typeNextChar, monkeyType]);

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
