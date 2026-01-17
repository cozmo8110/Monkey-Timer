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
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [geniusPrediction, setGeniusPrediction] = useState("");

  useEffect(() => {
    // Load a common English word list
    fetch("https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json")
      .then(res => res.json())
      .then(data => {
        setDictionary(new Set(Object.keys(data).filter(w => w.length >= 3)));
      })
      .catch(err => console.error("Failed to load dictionary:", err));
  }, []);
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
      let newAttempt: string;

      if (monkeyType === "genius" && geniusPrediction) {
        // Genius monkey types the whole prediction at once
        newAttempt = geniusPrediction;
      } else {
        // All other monkeys also type the target length at once
        newAttempt = "";
        for (let i = 0; i < targetText.length; i++) {
          const char = generateRandomChar();
          newAttempt += char;
        }
        // Log only the first char for history to keep it clean, 
        // or a snippet if you prefer, but let's keep one random char per batch for visual
        const randomLogChar = newAttempt[Math.floor(Math.random() * newAttempt.length)];
        setTypingLog((prevLog) => [randomLogChar, ...prevLog].slice(0, 100));
      }

      const match = checkMatch(newAttempt, targetText);

      // Extract real words from the attempt (English words, 3+ chars)
      const words = newAttempt.match(/[a-zA-Z]{3,}/g);
      if (words && dictionary.size > 0) {
        setFoundWords(prev => {
          const newWords = words
            .map(w => w.toLowerCase())
            .filter(w => dictionary.has(w) && !prev.includes(w));
          if (newWords.length > 0) {
            return [...prev, ...newWords].slice(-50);
          }
          return prev;
        });
      }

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
        
        if (monkeyType === "genius") {
          const correctPrefix = targetText.substring(0, matchedLength);
          const feedback = `Mistake in prediction. Predicted: "${newAttempt}", but target is "${targetText}". Correct prefix was: "${correctPrefix}"`;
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
    foundWords,
    start,
    pause,
    reset,
  };
}
