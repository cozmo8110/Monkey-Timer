import { useState, useCallback, useRef, useEffect, useMemo } from "react";

const LOWERCASE_ALPHABET = "abcdefghijklmnopqrstuvwxyz";

// Point values based on word length
const POINT_VALUES: Record<number, number> = {
  2: 1,
  3: 3,
  4: 10,
  5: 25,
  6: 50,
  7: 100,
  8: 200,
  9: 400,
  10: 800,
};

const getPointsForWord = (word: string): number => {
  const len = word.length;
  if (len >= 10) return POINT_VALUES[10];
  return POINT_VALUES[len] || len * 100;
};

// Upgrade definitions
export interface Upgrade {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  maxLevel: number;
  effect: (level: number) => any;
  effectDescription: (level: number) => string;
}

export const UPGRADES: Upgrade[] = [
  {
    id: "speed",
    name: "採掘速度",
    description: "1秒あたりの文字生成数を増加",
    baseCost: 50,
    costMultiplier: 1.5,
    maxLevel: 1000,
    effect: (level) => 5 + level * 5,
    effectDescription: (level) => `${5 + level * 5}文字/秒`,
  },
  {
    id: "multiplier",
    name: "ポイント倍率",
    description: "獲得ポイントを増加",
    baseCost: 200,
    costMultiplier: 2,
    maxLevel: 1000,
    effect: (level) => 1 + level * 0.5,
    effectDescription: (level) => `${(1 + level * 0.5).toFixed(1)}倍`,
  },
  {
    id: "luck",
    name: "幸運の守り",
    description: "長い単語が出現しやすくなる(疑似的)",
    baseCost: 1000,
    costMultiplier: 3,
    maxLevel: 1000,
    effect: (level) => level * 2, // Affects word generation logic subtly
    effectDescription: (level) => `幸運度 Lv.${level}`,
  },
  {
    id: "autoMiner",
    name: "オート採掘",
    description: "エナジーがなくても自動で採掘",
    baseCost: 1000,
    costMultiplier: 3,
    maxLevel: 10,
    effect: (level) => level * 2,
    effectDescription: (level) => level === 0 ? "無効" : `${level * 2}文字/秒`,
  },
  {
    id: "wordRadar",
    name: "単語レーダー",
    description: "長い単語のポイントボーナス",
    baseCost: 500,
    costMultiplier: 2.5,
    maxLevel: 1000,
    effect: (level) => level * 50,
    effectDescription: (level) => level === 0 ? "無効" : `5文字以上+${level * 10}%`,
  },
  {
    id: "focus",
    name: "集中力アップ",
    description: "採掘中のボーナス発生率アップ",
    baseCost: 2000,
    costMultiplier: 2.2,
    maxLevel: 1000,
    effect: (level) => level * 5,
    effectDescription: (level) => `集中ボーナス +${level * 5}%`,
  },
  {
    id: "banana",
    name: "バナナ供給機",
    description: "エナジー自動回復と、エナジー切れ時の自動補給",
    baseCost: 5000,
    costMultiplier: 3.0,
    maxLevel: 1000,
    effect: (level) => level,
    effectDescription: (level) => level === 0 ? "無効" : `回復力 Lv.${level}`,
  },
];

// Mission definitions
export interface Mission {
  id: string;
  name: string;
  description: string;
  target: number;
  reward: number;
  type: "words" | "points" | "wordLengthExact" | "wordLengthMin" | "speed";
  param?: number;
}

export const MISSIONS: Mission[] = [
  { id: "m1", name: "初めての発掘", description: "単語を5個発見する", target: 5, reward: 25, type: "words" },
  { id: "m2", name: "単語コレクター", description: "単語を25個発見する", target: 25, reward: 100, type: "words" },
  { id: "m3", name: "単語マスター", description: "単語を100個発見する", target: 100, reward: 500, type: "words" },
  { id: "m4", name: "ポイントハンター", description: "100ポイント獲得", target: 100, reward: 50, type: "points" },
  { id: "m5", name: "ポイントマニア", description: "1000ポイント獲得", target: 1000, reward: 300, type: "points" },
  { id: "m6", name: "4文字の達人", description: "4文字単語を10個発見", target: 10, reward: 150, type: "wordLengthExact", param: 4 },
  { id: "m7", name: "5文字の達人", description: "5文字単語を5個発見", target: 5, reward: 200, type: "wordLengthExact", param: 5 },
  { id: "m8", name: "長文発見者", description: "6文字以上の単語を発見", target: 1, reward: 100, type: "wordLengthMin", param: 6 },
  { id: "m9", name: "スピードスター", description: "採掘速度を20文字/秒に", target: 20, reward: 200, type: "speed" },
  { id: "m10", name: "究極の発掘者", description: "単語を500個発見する", target: 500, reward: 2000, type: "words" },
  { id: "m11", name: "ミリオネア", description: "10000ポイント獲得", target: 10000, reward: 1000, type: "points" },
  { id: "m12", name: "伝説の発見者", description: "7文字以上の単語を発見", target: 1, reward: 500, type: "wordLengthMin", param: 7 },
  { id: "m13", name: "音速の猿", description: "採掘速度を50文字/秒に", target: 50, reward: 1000, type: "speed" },
  { id: "m14", name: "ボキャブラリー王", description: "単語を1000個発見する", target: 1000, reward: 5000, type: "words" },
  { id: "m15", name: "4文字マニア", description: "4文字単語を50個発見", target: 50, reward: 500, type: "wordLengthExact", param: 4 },
  { id: "m16", name: "5文字マスター", description: "5文字単語を25個発見", target: 25, reward: 1000, type: "wordLengthExact", param: 5 },
  { id: "m17", name: "6文字コレクター", description: "6文字単語を10個発見", target: 10, reward: 2000, type: "wordLengthExact", param: 6 },
  { id: "m18", name: "ビリオネア", description: "100000ポイント獲得", target: 100000, reward: 10000, type: "points" },
  { id: "m19", name: "光速の猿", description: "採掘速度を100文字/秒に", target: 100, reward: 5000, type: "speed" },
  { id: "m20", name: "神の猿", description: "単語を5000個発見する", target: 5000, reward: 20000, type: "words" },
];

interface GameState {
  points: number;
  totalPointsEarned: number;
  upgradeLevels: Record<string, number>;
  completedMissions: string[];
  missionProgress: Record<string, number>;
  wordsFoundByLength: Record<number, number>;
  energy: number;
}

const DEFAULT_GAME_STATE: GameState = {
  points: 0,
  totalPointsEarned: 0,
  upgradeLevels: { speed: 0, multiplier: 0, autoMiner: 0, wordRadar: 0, luck: 0, focus: 0, banana: 0 },
  completedMissions: [],
  missionProgress: {},
  wordsFoundByLength: {},
  energy: 1000,
};

const BASE_MAX_ENERGY = 1000;

export function useMiningGame(onTicketFound?: (isSpecial: boolean) => void) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const [wordsMinedSession, setWordsMinedSession] = useState<string[]>([]);
  const [allTimeFoundWords, setAllTimeFoundWords] = useState<Set<string>>(new Set());
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [totalDictionaryCount, setTotalDictionaryCount] = useState(0);
  const [miningSpeed, setMiningSpeed] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [recentlyFound, setRecentlyFound] = useState<{ word: string; points: number } | null>(null);
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);
  const [newMissionComplete, setNewMissionComplete] = useState<Mission | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const autoMinerRef = useRef<NodeJS.Timeout | null>(null);
  const autoMinerBufferRef = useRef(0);
  const attemptsInLastSecond = useRef(0);
  const lastSecondRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved data
  useEffect(() => {
    const savedWords = localStorage.getItem("monkey_found_words");
    if (savedWords) {
      try {
        setAllTimeFoundWords(new Set(JSON.parse(savedWords)));
      } catch (e) {
        console.error("Failed to parse saved words");
      }
    }
    
    const savedGame = localStorage.getItem("mining_game_state");
    if (savedGame) {
      try {
        const parsed = JSON.parse(savedGame);
        setGameState({ ...DEFAULT_GAME_STATE, ...parsed });
      } catch (e) {
        console.error("Failed to parse game state");
      }
    }
  }, []);

  // Save data
  useEffect(() => {
    if (allTimeFoundWords.size > 0) {
      localStorage.setItem("monkey_found_words", JSON.stringify(Array.from(allTimeFoundWords)));
    }
  }, [allTimeFoundWords]);

  useEffect(() => {
    localStorage.setItem("mining_game_state", JSON.stringify(gameState));
  }, [gameState]);

  // Load dictionary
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

  // Calculate current stats based on upgrades
  const currentSpeed = useMemo(() => {
    const speedUpgrade = UPGRADES.find(u => u.id === "speed")!;
    const bananaUpgrade = UPGRADES.find(u => u.id === "banana")!;
    const baseSpeed = speedUpgrade.effect(gameState.upgradeLevels.speed || 0);
    const bananaMultiplier = 1 + (bananaUpgrade.effect(gameState.upgradeLevels.banana || 0) * 0.1);
    return Math.floor(baseSpeed * bananaMultiplier);
  }, [gameState.upgradeLevels.speed, gameState.upgradeLevels.banana]);

  const pointMultiplier = useMemo(() => {
    const multiplierUpgrade = UPGRADES.find(u => u.id === "multiplier")!;
    const focusUpgrade = UPGRADES.find(u => u.id === "focus")!;
    const bananaUpgrade = UPGRADES.find(u => u.id === "banana")!;
    const baseMult = multiplierUpgrade.effect(gameState.upgradeLevels.multiplier || 0);
    const focusBonus = 1 + (focusUpgrade.effect(gameState.upgradeLevels.focus || 0) / 100);
    const bananaBonus = 1 + (bananaUpgrade.effect(gameState.upgradeLevels.banana || 0) * 0.1);
    return baseMult * focusBonus * bananaBonus;
  }, [gameState.upgradeLevels.multiplier, gameState.upgradeLevels.focus, gameState.upgradeLevels.banana]);

  const autoMinerSpeed = useMemo(() => {
    const autoUpgrade = UPGRADES.find(u => u.id === "autoMiner")!;
    const bananaUpgrade = UPGRADES.find(u => u.id === "banana")!;
    const baseAuto = autoUpgrade.effect(gameState.upgradeLevels.autoMiner || 0);
    const bananaBonus = 1 + (bananaUpgrade.effect(gameState.upgradeLevels.banana || 0) * 0.1);
    return Math.floor(baseAuto * bananaBonus);
  }, [gameState.upgradeLevels.autoMiner, gameState.upgradeLevels.banana]);

  const wordRadarBonus = useMemo(() => {
    const radarUpgrade = UPGRADES.find(u => u.id === "wordRadar")!;
    return radarUpgrade.effect(gameState.upgradeLevels.wordRadar || 0);
  }, [gameState.upgradeLevels.wordRadar]);

  const maxEnergy = useMemo(() => {
    const totalLevels = Object.values(gameState.upgradeLevels).reduce((a, b) => a + b, 0);
    return BASE_MAX_ENERGY + (totalLevels * 50);
  }, [gameState.upgradeLevels]);

  const restoreEnergy = useCallback((amount: number = maxEnergy) => {
    setGameState(prev => ({
      ...prev,
      energy: Math.min(maxEnergy, prev.energy + amount)
    }));
  }, [maxEnergy]);

  const getUpgradeCost = useCallback((upgradeId: string): number => {
    const upgrade = UPGRADES.find(u => u.id === upgradeId);
    if (!upgrade) return Infinity;
    const level = gameState.upgradeLevels[upgradeId] || 0;
    if (level >= upgrade.maxLevel) return Infinity;
    return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, level));
  }, [gameState.upgradeLevels]);

  const canAffordUpgrade = useCallback((upgradeId: string): boolean => {
    return gameState.points >= getUpgradeCost(upgradeId);
  }, [gameState.points, getUpgradeCost]);

  const purchaseUpgrade = useCallback((upgradeId: string): boolean => {
    const cost = getUpgradeCost(upgradeId);
    if (gameState.points < cost) return false;
    
    const upgrade = UPGRADES.find(u => u.id === upgradeId);
    if (!upgrade) return false;
    
    const currentLevel = gameState.upgradeLevels[upgradeId] || 0;
    if (currentLevel >= upgrade.maxLevel) return false;

    setGameState(prev => ({
      ...prev,
      points: prev.points - cost,
      upgradeLevels: {
        ...prev.upgradeLevels,
        [upgradeId]: currentLevel + 1,
      },
    }));
    return true;
  }, [gameState.points, gameState.upgradeLevels, getUpgradeCost]);

  // Award points and update mission progress in a single state update
  const awardPointsAndUpdateMissions = useCallback((word: string, basePoints: number, radarBonus: number) => {
    setGameState(prev => {
      // Calculate final points with multiplier and radar bonus
      let finalPoints = Math.floor(basePoints * pointMultiplier);
      
      // Apply word radar bonus for 5+ character words
      if (word.length >= 5 && radarBonus > 0) {
        finalPoints = Math.floor(finalPoints * (1 + radarBonus / 100));
      }

      const newProgress = { ...prev.missionProgress };
      const newCompleted = [...prev.completedMissions];
      const newWordsFoundByLength = { ...prev.wordsFoundByLength };
      let bonusPoints = 0;

      // Update word length tracking
      const len = word.length;
      newWordsFoundByLength[len] = (newWordsFoundByLength[len] || 0) + 1;

      // Calculate new total points for mission tracking
      const newTotalPointsEarned = prev.totalPointsEarned + finalPoints;

      MISSIONS.forEach(mission => {
        if (newCompleted.includes(mission.id)) return;

        let progress = newProgress[mission.id] || 0;

        switch (mission.type) {
          case "words":
            progress += 1;
            break;
          case "points":
            progress = newTotalPointsEarned;
            break;
          case "wordLengthExact":
            if (word.length === (mission.param || 0)) {
              progress += 1;
            }
            break;
          case "wordLengthMin":
            if (word.length >= (mission.param || 0)) {
              progress += 1;
            }
            break;
          case "speed":
            progress = currentSpeed;
            break;
        }

        newProgress[mission.id] = progress;

        if (progress >= mission.target && !newCompleted.includes(mission.id)) {
          newCompleted.push(mission.id);
          bonusPoints += mission.reward;
          setNewMissionComplete(mission);
          setTimeout(() => setNewMissionComplete(null), 3000);
        }
      });

      return {
        ...prev,
        points: prev.points + finalPoints + bonusPoints,
        totalPointsEarned: newTotalPointsEarned + bonusPoints,
        missionProgress: newProgress,
        completedMissions: newCompleted,
        wordsFoundByLength: newWordsFoundByLength,
      };
    });
  }, [currentSpeed, pointMultiplier]);

  const mine = useCallback(() => {
    // Energy recovery when paused
    if (!isRunning) {
      const bananaLevel = gameState.upgradeLevels.banana || 0;
      const recoveryRate = 1 + (bananaLevel * 0.5); // Base 1 + 0.5 per level
      setGameState(prev => ({
        ...prev,
        energy: Math.min(maxEnergy, prev.energy + (recoveryRate / 10)) // 100ms interval
      }));
    }

    if (isRunning && gameState.energy <= 0) {
      // Auto-recovery using points if banana upgrade exists
      const bananaLevel = gameState.upgradeLevels.banana || 0;
      if (bananaLevel > 0) {
        // Higher level = better efficiency. 
        // Level 1: 100pt -> 10 energy (10pt/energy)
        // Level 10: 100pt -> 50 energy (2pt/energy)
        // Level 100: 100pt -> 500 energy (0.2pt/energy)
        const efficiency = 1 + (bananaLevel * 0.1); 
        const costPerEnergy = Math.max(0.1, 10 / efficiency);
        const autoRecoverAmount = 10;
        const totalCost = Math.ceil(autoRecoverAmount * costPerEnergy);

        if (gameState.points >= totalCost) {
          setGameState(prev => ({
            ...prev,
            points: prev.points - totalCost,
            energy: prev.energy + autoRecoverAmount
          }));
          return; // Continue mining next tick
        }
      }
      
      setIsRunning(false);
      return;
    }

    const luckLevel = gameState.upgradeLevels.luck || 0;
    
    // Calculate batch size based on 100ms interval (1/10th of per-second speed)
    const effectiveSpeed = isRunning ? currentSpeed : autoMinerSpeed;
    
    // For auto-mining, we use exactly 1/10th of the speed to avoid over-typing
    // For manual mining, we also use 1/10th.
    let batchSize = effectiveSpeed / 10;
    
    // If it's manual mining, we consume energy and handle floor
    if (isRunning) {
      batchSize = Math.max(1, Math.floor(batchSize));
      batchSize = Math.min(batchSize, gameState.energy);
      if (batchSize <= 0) return;

      setGameState(prev => ({
        ...prev,
        energy: Math.max(0, prev.energy - batchSize)
      }));
    } else {
      // Auto-mining: handle fractional characters across calls
      // to maintain exact average speed
      autoMinerBufferRef.current += batchSize;
      if (autoMinerBufferRef.current < 1) return;
      batchSize = Math.floor(autoMinerBufferRef.current);
      autoMinerBufferRef.current -= batchSize;
    }

    setCurrentText(prev => {
      let next = prev;
      
      // Use for-loop to generate characters
      for (let i = 0; i < batchSize; i++) {
        let char = LOWERCASE_ALPHABET[Math.floor(Math.random() * LOWERCASE_ALPHABET.length)];
        if (luckLevel > 0 && Math.random() < (luckLevel * 0.05)) {
          const vowels = "aeiou";
          char = vowels[Math.floor(Math.random() * vowels.length)];
        }
        
        next = (next + char).slice(-20);

        if (dictionary.size > 0) {
          for (let len = 2; len <= Math.min(next.length, 15); len++) {
            const word = next.slice(-len).toLowerCase();
            if (dictionary.has(word)) {
              
              setWordsMinedSession(sessionWords => {
                if (!sessionWords.includes(word)) {
                  const basePoints = getPointsForWord(word);
                  const displayPoints = Math.floor(basePoints * pointMultiplier * (word.length >= 5 && wordRadarBonus > 0 ? (1 + wordRadarBonus / 100) : 1));
                  
                  setRecentlyFound({ word, points: displayPoints });
                  setTimeout(() => setRecentlyFound(null), 1500);
                  
                  awardPointsAndUpdateMissions(word, basePoints, wordRadarBonus);
                  
                  // Rare chance to find tickets (0.1% for regular, 0.02% for special)
                  const ticketRand = Math.random();
                  if (ticketRand < 0.0002) { // 0.02% for SP
                    if (onTicketFound) onTicketFound(true);
                  } else if (ticketRand < 0.001) { // 0.1% for Normal
                    if (onTicketFound) onTicketFound(false);
                  }
                  
                  return [word, ...sessionWords].slice(0, 100);
                }
                return sessionWords;
              });

              setAllTimeFoundWords(prevAll => {
                if (!prevAll.has(word)) {
                  const nextAll = new Set(prevAll);
                  nextAll.add(word);
                  return nextAll;
                }
                return prevAll;
              });
            }
          }
        }
      }
      
      return next;
    });

    setTotalAttempts(prev => prev + batchSize);
    attemptsInLastSecond.current += batchSize;
  }, [dictionary, pointMultiplier, wordRadarBonus, awardPointsAndUpdateMissions, gameState.upgradeLevels.luck, currentSpeed, autoMinerSpeed, isRunning, onTicketFound, gameState.energy]);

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
    
    // Reset points and progress but keep dictionary and allTimeFoundWords
    setGameState(prev => ({
      ...DEFAULT_GAME_STATE,
      points: 0,
      totalPointsEarned: 0,
      upgradeLevels: { ...DEFAULT_GAME_STATE.upgradeLevels },
      completedMissions: [],
      missionProgress: {},
      wordsFoundByLength: {},
      energy: BASE_MAX_ENERGY,
    }));
  }, []);

  const hardReset = useCallback(() => {
    if (confirm("全てのゲームデータ（所持ポイント、強化、ミッション進捗、発見した単語、所持チケット）を完全に消去しますか？この操作は取り消せません。")) {
      localStorage.removeItem("monkey_found_words");
      localStorage.removeItem("mining_game_state");
      localStorage.removeItem("monkey_roulette_tickets");
      localStorage.removeItem("monkey_special_tickets");
      // Page reload is the simplest way to clear all state and re-initialize from defaults
      window.location.reload();
    }
  }, []);

  // Main mining interval
  useEffect(() => {
    if (isRunning) {
      // Use a fixed interval of 100ms and calculate batch size accordingly
      // This is more stable than trying to run intervals at very high frequencies
      const interval = 100;
      intervalRef.current = setInterval(mine, interval);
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

  // Auto-miner interval (works when paused)
  useEffect(() => {
    if (!isRunning && autoMinerSpeed > 0) {
      const interval = 100;
      autoMinerRef.current = setInterval(mine, interval);
    } else if (autoMinerRef.current) {
      clearInterval(autoMinerRef.current);
      autoMinerRef.current = null;
    }

    return () => {
      if (autoMinerRef.current) {
        clearInterval(autoMinerRef.current);
      }
    };
  }, [isRunning, autoMinerSpeed, mine]);

  // Speed tracking
  useEffect(() => {
    if (isRunning || autoMinerSpeed > 0) {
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
  }, [isRunning, autoMinerSpeed]);

  // Update speed-based missions when speed changes
  useEffect(() => {
    MISSIONS.filter(m => m.type === "speed").forEach(mission => {
      if (!gameState.completedMissions.includes(mission.id) && currentSpeed >= mission.target) {
        setGameState(prev => {
          if (prev.completedMissions.includes(mission.id)) return prev;
          setNewMissionComplete(mission);
          setTimeout(() => setNewMissionComplete(null), 3000);
          return {
            ...prev,
            completedMissions: [...prev.completedMissions, mission.id],
            points: prev.points + mission.reward,
            totalPointsEarned: prev.totalPointsEarned + mission.reward,
            missionProgress: { ...prev.missionProgress, [mission.id]: currentSpeed },
          };
        });
      }
    });
  }, [currentSpeed, gameState.completedMissions]);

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
    
    // Game state
    points: gameState.points,
    totalPointsEarned: gameState.totalPointsEarned,
    upgradeLevels: gameState.upgradeLevels,
    completedMissions: gameState.completedMissions,
    missionProgress: gameState.missionProgress,
    wordsFoundByLength: gameState.wordsFoundByLength,
    
    // Computed values
    currentSpeed,
    pointMultiplier,
    autoMinerSpeed,
    wordRadarBonus,
    newMissionComplete,
    
    // Upgrade functions
    getUpgradeCost,
    canAffordUpgrade,
    purchaseUpgrade,
    
    // Actions
    start,
    pause,
    reset,
    hardReset,
    restoreEnergy,
    energy: gameState.energy,
    maxEnergy,
  };
}
