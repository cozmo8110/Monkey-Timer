import { useState, useCallback, useRef, useEffect } from "react";

const LOWERCASE_ALPHABET = "abcdefghijklmnopqrstuvwxyz";

export type TimerMode = "targetWord" | "wordCount" | "timeTrial";

export function useWordFinder() {
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [attemptsPerSecond, setAttemptsPerSecond] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [isDictionaryLoading, setIsDictionaryLoading] = useState(true);
  
  const [mode, setMode] = useState<TimerMode>("targetWord");
  const [targetWord, setTargetWord] = useState("");
  const [targetWordCount, setTargetWordCount] = useState(10);
  const [timeTrialSeconds, setTimeTrialSeconds] = useState(60);
  const [predictedWords, setPredictedWords] = useState(5);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const attemptsInLastSecond = useRef(0);
  const lastSecondRef = useRef<NodeJS.Timeout | null>(null);
  const foundWordsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setIsDictionaryLoading(true);
    fetch("https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json")
      .then(res => res.json())
      .then(data => {
        const words = Object.keys(data).filter(w => w.length >= 2);
        setDictionary(new Set(words));
        setIsDictionaryLoading(false);
      })
      .catch(err => {
        console.error("Failed to load dictionary:", err);
        setIsDictionaryLoading(false);
      });
  }, []);

  const generateBatch = useCallback(() => {
    if (isCompleted || dictionary.size === 0) return;

    const batchSize = 20;
    const batchNewWords: string[] = [];
    let text = currentText;
    let shouldComplete = false;
    
    for (let i = 0; i < batchSize; i++) {
      const char = LOWERCASE_ALPHABET[Math.floor(Math.random() * LOWERCASE_ALPHABET.length)];
      text = (text + char).slice(-30);

      for (let len = 2; len <= Math.min(text.length, 15); len++) {
        const word = text.slice(-len).toLowerCase();
        if (dictionary.has(word) && !foundWordsRef.current.has(word)) {
          foundWordsRef.current.add(word);
          batchNewWords.push(word);
          
          if (mode === "targetWord" && word === targetWord.toLowerCase()) {
            shouldComplete = true;
          }
        }
      }
      
      if (shouldComplete) break;
    }
    
    setCurrentText(text);
    
    if (batchNewWords.length > 0) {
      setFoundWords(prev => {
        const newWords = [...prev, ...batchNewWords];
        
        if (mode === "wordCount" && newWords.length >= targetWordCount) {
          shouldComplete = true;
        }
        
        return newWords;
      });
    }
    
    if (shouldComplete) {
      setIsCompleted(true);
      setIsRunning(false);
    }

    setTotalAttempts(prev => prev + batchSize);
    attemptsInLastSecond.current += batchSize;
  }, [dictionary, isCompleted, mode, targetWord, targetWordCount, currentText]);

  const start = useCallback(() => {
    if (isDictionaryLoading || dictionary.size === 0) return;
    if (mode === "targetWord" && !targetWord.trim()) return;
    if (mode === "timeTrial") {
      setRemainingTime(timeTrialSeconds);
    }
    foundWordsRef.current = new Set();
    setIsRunning(true);
    setIsCompleted(false);
    setFoundWords([]);
    setCurrentText("");
    setTotalAttempts(0);
    setElapsedTime(0);
  }, [mode, targetWord, timeTrialSeconds, isDictionaryLoading, dictionary.size]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsCompleted(false);
    setCurrentText("");
    setFoundWords([]);
    setTotalAttempts(0);
    setAttemptsPerSecond(0);
    setElapsedTime(0);
    setRemainingTime(0);
    attemptsInLastSecond.current = 0;
    foundWordsRef.current = new Set();
  }, []);

  // Clear completion when settings change
  useEffect(() => {
    if (isCompleted && !isRunning) {
      // Settings changed while completed, clear stale results
    }
  }, [targetWord, targetWordCount, timeTrialSeconds, predictedWords]);

  useEffect(() => {
    if (isRunning && !isCompleted) {
      intervalRef.current = setInterval(generateBatch, 5);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCompleted, generateBatch]);

  useEffect(() => {
    if (isRunning && !isCompleted) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
        
        if (mode === "timeTrial") {
          setRemainingTime(prev => {
            if (prev <= 1) {
              setIsCompleted(true);
              setIsRunning(false);
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, isCompleted, mode]);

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

  const getResultMessage = useCallback(() => {
    if (!isCompleted) return null;
    
    if (mode === "targetWord") {
      return `「${targetWord}」を発見しました！`;
    } else if (mode === "wordCount") {
      return `${targetWordCount}個の単語を発見しました！`;
    } else if (mode === "timeTrial") {
      const diff = foundWords.length - predictedWords;
      if (diff === 0) {
        return `完璧な予測！ ${foundWords.length}個の単語を発見しました！`;
      } else if (diff > 0) {
        return `${foundWords.length}個発見！予測より${diff}個多かった！`;
      } else {
        return `${foundWords.length}個発見。予測より${Math.abs(diff)}個少なかった。`;
      }
    }
    return null;
  }, [isCompleted, mode, targetWord, targetWordCount, foundWords.length, predictedWords]);

  return {
    isRunning,
    isCompleted,
    currentText,
    foundWords,
    totalAttempts,
    attemptsPerSecond,
    elapsedTime,
    remainingTime,
    isDictionaryLoading,
    dictionarySize: dictionary.size,
    
    mode,
    setMode,
    targetWord,
    setTargetWord,
    targetWordCount,
    setTargetWordCount,
    timeTrialSeconds,
    setTimeTrialSeconds,
    predictedWords,
    setPredictedWords,
    
    start,
    pause,
    reset,
    getResultMessage,
  };
}
