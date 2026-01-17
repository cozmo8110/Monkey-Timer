import { useState, useCallback, useRef, useEffect } from "react";

const LOWERCASE_ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const TYPING_LENGTH = 10;

export function useMonkeyMining() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const [wordsMinedSession, setWordsMinedSession] = useState<string[]>([]);
  const [allTimeFoundWords, setAllTimeFoundWords] = useState<Set<string>>(new Set());
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [totalDictionaryCount, setTotalDictionaryCount] = useState(0);
  const [miningSpeed, setMiningSpeed] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [recentlyFound, setRecentlyFound] = useState<string | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const attemptsInLastSecond = useRef(0);
  const lastSecondRef = useRef<NodeJS.Timeout | null>(null);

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
    fetch("https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json")
      .then(res => res.json())
      .then(data => {
        const words = Object.keys(data).filter(w => w.length >= 2);
        setDictionary(new Set(words));
        setTotalDictionaryCount(words.length);
      })
      .catch(err => console.error("Failed to load dictionary:", err));
  }, []);

  const generateRandomString = useCallback(() => {
    let result = "";
    for (let i = 0; i < TYPING_LENGTH; i++) {
      result += LOWERCASE_ALPHABET[Math.floor(Math.random() * LOWERCASE_ALPHABET.length)];
    }
    return result;
  }, []);

  const mine = useCallback(() => {
    const text = generateRandomString();
    setCurrentText(text);
    setTotalAttempts(prev => prev + 1);
    attemptsInLastSecond.current += 1;

    if (dictionary.size === 0) return;

    const words = text.match(/[a-zA-Z]{2,}/g);
    if (words) {
      const lowerWords = words.map(w => w.toLowerCase()).filter(w => dictionary.has(w));
      
      if (lowerWords.length > 0) {
        setWordsMinedSession(prev => {
          const newWords = lowerWords.filter(w => !prev.includes(w));
          if (newWords.length > 0) {
            setRecentlyFound(newWords[0]);
            setTimeout(() => setRecentlyFound(null), 1000);
            return [...newWords, ...prev].slice(0, 100);
          }
          return prev;
        });

        setAllTimeFoundWords(prev => {
          const next = new Set(prev);
          let changed = false;
          lowerWords.forEach(w => {
            if (!next.has(w)) {
              next.add(w);
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      }
    }
  }, [generateRandomString, dictionary]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setCurrentText("");
    setWordsMinedSession([]);
    setTotalAttempts(0);
    setMiningSpeed(0);
    attemptsInLastSecond.current = 0;
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(mine, 5);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, mine]);

  useEffect(() => {
    if (isRunning) {
      lastSecondRef.current = setInterval(() => {
        setMiningSpeed(attemptsInLastSecond.current);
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
    isRunning,
    currentText,
    wordsMinedSession,
    allTimeFoundWordsCount: allTimeFoundWords.size,
    allTimeFoundWords: Array.from(allTimeFoundWords),
    dictionary: Array.from(dictionary),
    totalDictionaryCount,
    miningSpeed,
    totalAttempts,
    recentlyFound,
    start,
    pause,
    reset,
  };
}
