import { useState, useCallback, useRef, useEffect } from "react";

export type MonkeyType = "normal" | "baka" | "genius" | "pomodoro";

const LOWERCASE_ALPHABET = "abcdefghijklmnopqrstuvwxyz ";
const FULL_KEYBOARD = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;':\",./<>?`~ ";

export function useMonkeyTyping(targetText: string, monkeyType: MonkeyType = "normal") {
  const [currentAttempt, setCurrentAttempt] = useState("");
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [matchedLength, setMatchedLength] = useState(0);
  const [longestMatch, setLongestMatch] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPausedByPomodoro, setIsPausedByPomodoro] = useState(false);
  const [attemptsPerSecond, setAttemptsPerSecond] = useState(0);
  const [typingLog, setTypingLog] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [allTimeFoundWords, setAllTimeFoundWords] = useState<Set<string>>(new Set());
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [totalDictionaryCount, setTotalDictionaryCount] = useState(0);
  const [geniusPrediction, setGeniusPrediction] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("monkey_found_words");
    if (saved) {
      try {
        setAllTimeFoundWords(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error("Failed to parse saved words");
      }
    }
  }, []);

  useEffect(() => {
    if (allTimeFoundWords.size > 0) {
      localStorage.setItem("monkey_found_words", JSON.stringify(Array.from(allTimeFoundWords)));
    }
  }, [allTimeFoundWords]);

  useEffect(() => {
    // Load a common English word list
    fetch("https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json")
      .then(res => res.json())
      .then(data => {
        const words = Object.keys(data).filter(w => w.length >= 2);
        setDictionary(new Set(words));
        setTotalDictionaryCount(words.length);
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
    if (monkeyType === "normal" || monkeyType === "pomodoro") {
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

  const typeNextBatch = useCallback(() => {
    // In pomodoro mode, only type during work sessions
    if (monkeyType === "pomodoro" && isPausedByPomodoro) return;
    
    // Safety check for isPausedByPomodoro not being set correctly
    // or if we just want to be sure it doesn't type during break
    
    // Allow typing without target text in pomodoro mode
    if (!targetText && monkeyType !== "pomodoro") return;
    if (isCompleted) return;

    // Type 10 characters per batch to increase perceived speed and reduce React updates
    const batchSize = 10;
    
    setCurrentAttempt((prev) => {
      let newAttempt = "";
      let foundMatch = false;
      let finalMatchLength = 0;

      for (let b = 0; b < batchSize; b++) {
        let currentBatchAttempt = "";
        // In pomodoro mode without target, we just type random strings of length 10
        const typingLength = targetText ? targetText.length : 10;
        for (let i = 0; i < typingLength; i++) {
          const char = generateRandomChar();
          currentBatchAttempt += char;
        }

        const match = targetText ? checkMatch(currentBatchAttempt, targetText) : 0;
        
        // Extract real words from the attempt
        const words = currentBatchAttempt.match(/[a-zA-Z]{2,}/g);
        if (words && dictionary.size > 0) {
          const lowerWords = words.map(w => w.toLowerCase()).filter(w => dictionary.has(w));
          if (lowerWords.length > 0) {
            setAllTimeFoundWords(prevWords => {
              const next = new Set(prevWords);
              let changed = false;
              lowerWords.forEach(w => {
                if (!next.has(w)) {
                  next.add(w);
                  changed = true;
                }
              });
              return changed ? next : prevWords;
            });
          }
        }

        if (targetText && match === targetText.length) {
          setIsCompleted(true);
          setIsRunning(false);
          foundMatch = true;
          finalMatchLength = match;
          newAttempt = currentBatchAttempt;
          break;
        }

        if (match > finalMatchLength) {
          finalMatchLength = match;
          newAttempt = currentBatchAttempt;
        }
      }

      setTotalAttempts((t) => t + batchSize);
      attemptsInLastSecond.current += batchSize;
      
      if (targetText) {
        if (!foundMatch) {
          setMatchedLength(finalMatchLength);
          if (finalMatchLength > longestMatch) {
            setLongestMatch(finalMatchLength);
          }
        } else {
          setMatchedLength(targetText.length);
          setLongestMatch(targetText.length);
        }
      }

      // Visual log update (just one char from the last batch for performance)
      const logChar = newAttempt[Math.floor(Math.random() * newAttempt.length)] || generateRandomChar();
      setTypingLog((prevLog) => [logChar, ...prevLog].slice(0, 50));

      return foundMatch ? newAttempt : "";
    });
  }, [targetText, monkeyType, isPausedByPomodoro, generateRandomChar, checkMatch, longestMatch, isCompleted, dictionary]);

  const start = useCallback(() => {
    // Allow starting without targetText if in pomodoro mode
    if (!targetText && monkeyType !== "pomodoro") return;
    if (isCompleted) return;
    setIsRunning(true);
    setCurrentAttempt("");
    setMatchedLength(0);
  }, [targetText, monkeyType, isCompleted]);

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
      // 10ms interval with 10 chars per batch = 1000 chars/sec
      const interval = 10;
      intervalRef.current = setInterval(typeNextBatch, interval);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCompleted, typeNextBatch]);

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
    allTimeFoundWordsCount: allTimeFoundWords.size,
    allTimeFoundWords: Array.from(allTimeFoundWords),
    dictionary: Array.from(dictionary),
    totalDictionaryCount,
    start,
    pause,
    reset,
  };
}
