import { useState, useCallback, useEffect } from "react";
import { Switch, Route } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Home from "@/pages/home";
import Mining from "@/pages/mining";
import History from "@/pages/history";
import Wordbook from "@/pages/wordbook";
import Roulette from "@/pages/roulette";
import SettingsPage from "@/pages/settings";
import StatsPage from "@/pages/stats";
import AchievementsPage from "@/pages/achievements";
import NotFound from "@/pages/not-found";
import { useMonkeyTyping, type MonkeyType } from "@/hooks/use-monkey-typing";
import { useMiningGame } from "@/hooks/use-mining-game";
import { useTimer } from "@/hooks/use-timer";
import { useSound } from "@/hooks/use-sound";
import { useNotifications } from "@/hooks/use-notifications";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { GiftBox } from "@/components/gift-box";
import { type GiftBoxType, GIFT_BOX_WORD_COUNTS, type DailyMission } from "@shared/schema";
// @ts-ignore
import missionCompleteMp3 from "@assets/gta-san-andreas-mission-complete-sound-hq_4ZVTov6_1768627936480.mp3";

function Router({ 
  timerState, 
  miningState,
  dailyMissions,
  handleClaimReward,
  rouletteTickets,
  specialTickets,
  useRouletteTicket
}: { 
  timerState: any, 
  miningState: any,
  dailyMissions: DailyMission[],
  handleClaimReward: (id: string) => void,
  rouletteTickets: number,
  specialTickets: number,
  useRouletteTicket: (isSpecial: boolean, forcedType: GiftBoxType) => void,
}) {
  return (
    <Switch>
      <Route path="/">
        <Home 
          monkey={timerState.monkey} 
          timer={timerState.timer} 
          monkeyType={timerState.monkeyType}
          setMonkeyType={timerState.setMonkeyType}
          targetText={timerState.targetText}
          setTargetText={timerState.setTargetText}
          hasStarted={timerState.hasStarted}
          setHasStarted={timerState.setHasStarted}
          dailyMissions={dailyMissions}
          onClaimReward={handleClaimReward}
          rouletteTickets={rouletteTickets}
          specialTickets={specialTickets}
          useRouletteTicket={useRouletteTicket}
          bananaCount={timerState.bananaCount}
          speedMultiplier={timerState.speedMultiplier}
          addBanana={timerState.addBanana}
          consumeBananas={timerState.consumeBananas}
          resetSpeedMultiplier={timerState.resetSpeedMultiplier}
        />
      </Route>
      <Route path="/mining">
        <Mining mining={miningState} />
      </Route>
      <Route path="/history" component={History} />
      <Route path="/encyclopedia" component={Wordbook} />
      <Route path="/stats" component={StatsPage} />
      <Route path="/achievements" component={AchievementsPage} />
      <Route path="/roulette">
        <Roulette 
          tickets={rouletteTickets} 
          specialTickets={specialTickets}
          useTicket={useRouletteTicket} 
        />
      </Route>
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    (window as any).MISSION_COMPLETE_SOUND = missionCompleteMp3;
  }, []);

  // Persistent states
  const [targetText, setTargetText] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const [monkeyType, setMonkeyType] = useState<MonkeyType>("normal");
  
  // Gift box state
  const [showGiftBox, setShowGiftBox] = useState(false);
  const [currentGiftBox, setCurrentGiftBox] = useState<{ type: GiftBoxType; words: string[]; tickets?: number; isSpecial?: boolean } | null>(null);
  const [longWords, setLongWords] = useState<string[]>([]);

  // Roulette tickets
  const [rouletteTickets, setRouletteTickets] = useState(() => {
    try { return parseInt(localStorage.getItem("monkey_roulette_tickets") || "0"); } catch { return 0; }
  });
  const [specialTickets, setSpecialTickets] = useState(() => {
    try { return parseInt(localStorage.getItem("monkey_special_tickets") || "0"); } catch { return 0; }
  });

  // Load 7+ letter words from dictionary
  useEffect(() => {
    fetch("https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json")
      .then(res => res.json())
      .then(data => {
        const words = Object.keys(data).filter(w => w.length >= 7);
        setLongWords(words);
      })
      .catch(err => console.error("Failed to load dictionary for gift boxes:", err));
  }, []);

  const generateGiftBox = useCallback(() => {
    if (longWords.length === 0) {
      console.warn("Dictionary not loaded yet, cannot generate gift box");
      return;
    }
    
    // Calculate dynamic probabilities based on work duration
    const workMinutes = timer.workMinutes || 25;
    const factor = Math.min(1, workMinutes / 60);

    // Streak bonus
    let streakBonus = 0;
    try {
      const histSaved = localStorage.getItem("monkey_focus_history");
      if (histSaved) {
        const hist = JSON.parse(histSaved);
        const days = Array.from(new Set(hist.map((s: any) => new Date(s.startTime).toDateString())))
          .sort((a: any, b: any) => new Date(b).getTime() - new Date(a).getTime());
        let streak = 0;
        let checkDate = new Date(); checkDate.setHours(0, 0, 0, 0);
        for (const dayStr of days as string[]) {
          const day = new Date(dayStr); day.setHours(0, 0, 0, 0);
          const diff = Math.round((checkDate.getTime() - day.getTime()) / (86400000));
          if (diff === 0 || diff === 1) { streak++; checkDate = day; } else break;
        }
        if (streak >= 7) streakBonus = 0.05;
        else if (streak >= 3) streakBonus = 0.02;
      }
    } catch (_) {}

    // Legendary: 1% base, up to 10%, +streak bonus
    const legendaryProb = 0.01 + (0.09 * factor) + streakBonus;
    // Diamond: 5% base, up to 20%, +streak bonus
    const diamondProb = 0.05 + (0.15 * factor) + streakBonus;
    // Gold: 15% base, up to 40%, +streak bonus
    const goldProb = 0.15 + (0.25 * factor) + streakBonus;
    
    const rand = Math.random();
    let boxType: GiftBoxType;
    
    if (rand < legendaryProb) {
      boxType = "legendary";
    } else if (rand < legendaryProb + diamondProb) {
      boxType = "diamond";
    } else if (rand < legendaryProb + diamondProb + goldProb) {
      boxType = "gold";
    } else if (rand < 0.8) { // silver probability remains relatively high
      boxType = "silver";
    } else {
      boxType = "bronze";
    }

    const wordCount = GIFT_BOX_WORD_COUNTS[boxType];
    const selectedWords: string[] = [];
    const usedIndices = new Set<number>();

    while (selectedWords.length < wordCount && usedIndices.size < (longWords?.length || 0)) {
      const idx = Math.floor(Math.random() * (longWords?.length || 0));
      if (!usedIndices.has(idx)) {
        usedIndices.add(idx);
        if (longWords && longWords[idx]) {
          selectedWords.push(longWords[idx]);
        }
      }
    }

    // Roulette ticket logic: 10% chance
    let tickets = 0;
    let isSpecial = false;
    const isSpecialTicketRoll = Math.random() < 0.2;
    if (Math.random() < 0.1) {
      if (isSpecialTicketRoll) {
        isSpecial = true;
        tickets = 1;
      } else {
        tickets = 1;
      }
    }

    setCurrentGiftBox({ type: boxType, words: selectedWords, tickets, isSpecial });
    setShowGiftBox(true);
  }, [longWords]);

  const handleClaimWords = useCallback((words: string[], tickets: number = 0, isSpecial: boolean = false) => {
    // Add words to localStorage found words
    const savedWords = localStorage.getItem("monkey_found_words");
    let foundWords: string[] = [];
    if (savedWords) {
      try {
        foundWords = JSON.parse(savedWords);
        if (!Array.isArray(foundWords)) foundWords = [];
      } catch (e) {
        console.error("Failed to parse saved words");
      }
    }
    const newWordsArray = Array.from(new Set([...foundWords, ...words]));
    localStorage.setItem("monkey_found_words", JSON.stringify(newWordsArray));

    // Dispatch event to notify Wordbook to refresh
    window.dispatchEvent(new Event("monkey_words_updated"));

    if (tickets > 0) {
      if (isSpecial) {
        setSpecialTickets(prev => {
          const next = prev + tickets;
          localStorage.setItem("monkey_special_tickets", next.toString());
          return next;
        });
      } else {
        setRouletteTickets(prev => {
          const next = prev + tickets;
          localStorage.setItem("monkey_roulette_tickets", next.toString());
          return next;
        });
      }
    }
  }, []);

  const useRouletteTicket = useCallback((isSpecial: boolean = false, forcedType?: GiftBoxType) => {
    if (isSpecial) {
      if (specialTickets <= 0) return;
      setSpecialTickets(prev => {
        const next = prev - 1;
        localStorage.setItem("monkey_special_tickets", next.toString());
        return next;
      });
    } else {
      if (rouletteTickets <= 0) return;
      setRouletteTickets(prev => {
        const next = prev - 1;
        localStorage.setItem("monkey_roulette_tickets", next.toString());
        return next;
      });
    }
    
    let boxType: GiftBoxType;
    if (forcedType) {
      boxType = forcedType;
    } else {
      // Fallback
      const rand = Math.random();
      if (rand < 0.2) boxType = "legendary";
      else if (rand < 0.4) boxType = "diamond";
      else if (rand < 0.6) boxType = "gold";
      else if (rand < 0.8) boxType = "silver";
      else boxType = "bronze";
    }

    const multiplier = isSpecial ? 10 : 1;
    const wordCount = GIFT_BOX_WORD_COUNTS[boxType] * multiplier;
    const selectedWords: string[] = [];
    const usedIndices = new Set<number>();

    while (selectedWords.length < wordCount && usedIndices.size < (longWords?.length || 0)) {
      const idx = Math.floor(Math.random() * (longWords?.length || 0));
      if (!usedIndices.has(idx)) {
        usedIndices.add(idx);
        if (longWords && longWords[idx]) {
          selectedWords.push(longWords[idx]);
        }
      }
    }

    setCurrentGiftBox({ type: boxType, words: selectedWords, tickets: 0 });
    setShowGiftBox(true);
  }, [rouletteTickets, specialTickets, longWords]);

  // Daily mission state
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>([]);

  // Initialize/Reset daily missions
  useEffect(() => {
    const saved = localStorage.getItem("monkey_daily_missions");
    const lastReset = localStorage.getItem("monkey_mission_reset_date");
    const today = new Date().toDateString();

    if (!saved || lastReset !== today) {
      const initialMissions: DailyMission[] = [
        {
          id: "typing_1000",
          type: "typing_count",
          description: "合計100000回タイピングする",
          target: 100000,
          current: 0,
          completed: false,
          rewardClaimed: false,
          lastUpdated: new Date().toISOString()
        },
        {
          id: "pomo_2",
          type: "pomodoro_count",
          description: "ポモドーロを2回完了する",
          target: 2,
          current: 0,
          completed: false,
          rewardClaimed: false,
          lastUpdated: new Date().toISOString()
        },
        {
          id: "word_long",
          type: "word_length",
          description: "10文字以上の単語を1つ見つける",
          target: 1,
          current: 0,
          completed: false,
          rewardClaimed: false,
          lastUpdated: new Date().toISOString()
        }
      ];
      setDailyMissions(initialMissions);
      localStorage.setItem("monkey_daily_missions", JSON.stringify(initialMissions));
      localStorage.setItem("monkey_mission_reset_date", today);
    } else {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setDailyMissions(parsed);
        } else {
          setDailyMissions([]);
        }
      } catch (e) {
        console.error("Failed to parse daily missions");
        setDailyMissions([]);
      }
    }
  }, []);

  const updateMissionProgress = useCallback((type: DailyMission["type"], amount: number = 1, absolute: boolean = false) => {
    setDailyMissions(prev => {
      if (!Array.isArray(prev)) return [];
      const next = prev.map(m => {
        if (m.type === type && !m.completed) {
          const newCurrent = absolute ? amount : (m.current || 0) + amount;
          const completed = newCurrent >= m.target;
          return { ...m, current: Math.min(newCurrent, m.target), completed, lastUpdated: new Date().toISOString() };
        }
        return m;
      });
      localStorage.setItem("monkey_daily_missions", JSON.stringify(next));
      return next;
    });
  }, []);

  const handleClaimReward = useCallback((missionId: string) => {
    setDailyMissions(prev => {
      if (!Array.isArray(prev)) return [];
      const next = prev.map(m => {
        if (m.id === missionId && m.completed && !m.rewardClaimed) {
          // generateGiftBox uses current state of longWords via closure if called directly
          // Using setTimeout to ensure state updates don't conflict
          setTimeout(() => generateGiftBox(), 0);
          return { ...m, rewardClaimed: true };
        }
        return m;
      });
      localStorage.setItem("monkey_daily_missions", JSON.stringify(next));
      return next;
    });
  }, [generateGiftBox]);

  const { playTimerComplete, playBreakComplete, vibrate } = useSound();
  const { showTimerComplete, showBreakComplete } = useNotifications();

  const handleWorkCycleEnd = useCallback(() => {
    playTimerComplete?.();
    showTimerComplete?.();
  }, [playTimerComplete, showTimerComplete]);

  const handleBreakEnd = useCallback(() => {
    playBreakComplete?.();
    showBreakComplete?.();
  }, [playBreakComplete, showBreakComplete]);

  const handleFocusComplete = useCallback(() => {
    generateGiftBox();
    updateMissionProgress("pomodoro_count", 1);
    
    // Restore mining energy on pomodoro complete
    mining.restoreEnergy();

    // Record focus session
    const saved = localStorage.getItem("monkey_focus_history");
    let history: any[] = [];
    if (saved) {
      try {
        history = JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse focus history");
      }
    }
    
    const newSession = {
      id: Math.random().toString(36).substring(2, 9),
      startTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      endTime: new Date().toISOString(),
      durationMinutes: 25,
      status: "completed"
    };
    
    localStorage.setItem("monkey_focus_history", JSON.stringify([newSession, ...history]));
  }, [generateGiftBox, updateMissionProgress]);

  const handleMiningTicketFound = useCallback((isSpecial: boolean) => {
    if (isSpecial) {
      setSpecialTickets(prev => {
        const next = prev + 1;
        localStorage.setItem("monkey_special_tickets", next.toString());
        return next;
      });
    } else {
      setRouletteTickets(prev => {
        const next = prev + 1;
        localStorage.setItem("monkey_roulette_tickets", next.toString());
        return next;
      });
    }
    
    // Show toast
    import("@/hooks/use-toast").then(({ toast }) => {
      toast({
        title: isSpecial ? "SPチケット発見！" : "チケット発見！",
        description: `猿が採掘中に${isSpecial ? "スペシャルチケット" : "ルーレットチケット"}を掘り当てました！`,
        variant: isSpecial ? "default" : "default",
      });
    });
  }, []);

  // Banana boost state
  const [bananaCount, setBananaCount] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  const addBanana = useCallback(() => {
    setBananaCount(prev => {
      if (prev >= 3) return prev;
      return prev + 1;
    });
  }, []);

  const consumeBananas = useCallback(() => {
    setBananaCount(prev => {
      if (prev > 0) {
        setSpeedMultiplier(1 + prev * 0.5);
        return 0;
      }
      return prev;
    });
  }, []);

  const resetSpeedMultiplier = useCallback(() => {
    setSpeedMultiplier(1);
  }, []);

  const monkey = useMonkeyTyping(targetText, monkeyType, speedMultiplier);
  const timer = useTimer({
    onPomodoroWorkComplete: handleFocusComplete,
    onWorkCycleEnd: handleWorkCycleEnd,
    onBreakEnd: handleBreakEnd,
  });
  const mining = useMiningGame(handleMiningTicketFound);

  // Track typing progress
  useEffect(() => {
    if (monkey.totalAttempts > 0) {
      updateMissionProgress("typing_count", 10);
    }
  }, [monkey.totalAttempts, updateMissionProgress]);

  const timerState = {
    monkey,
    timer,
    monkeyType,
    setMonkeyType,
    targetText,
    setTargetText,
    hasStarted,
    setHasStarted,
    bananaCount,
    speedMultiplier,
    addBanana,
    consumeBananas,
    resetSpeedMultiplier,
  };

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <ThemeProvider defaultTheme="light" storageKey="monkey-typing-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SidebarProvider style={style}>
            <div className="flex h-screen w-full overflow-hidden relative">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center justify-between p-2 border-b bg-background lg:h-14 lg:px-6">
                  <div className="flex items-center gap-4">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    <h1 className="text-sm font-bold lg:text-lg tracking-tight">Monkey Typing</h1>
                  </div>
                  <div className="flex items-center gap-2">
                    <ThemeToggle />
                  </div>
                </header>
                <main className="flex-1 overflow-auto bg-background">
                  <Router 
                    timerState={timerState} 
                    miningState={mining} 
                    dailyMissions={dailyMissions} 
                    handleClaimReward={handleClaimReward} 
                    rouletteTickets={rouletteTickets}
                    specialTickets={specialTickets}
                    useRouletteTicket={useRouletteTicket}
                  />
                </main>
              </div>
              
              <AnimatePresence>
                {showGiftBox && currentGiftBox && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
                  >
                    <GiftBox
                      isVisible={showGiftBox}
                      boxType={currentGiftBox.type}
                      words={currentGiftBox.words}
                      tickets={currentGiftBox.tickets}
                      isSpecialTicket={currentGiftBox.isSpecial}
                      onClose={() => setShowGiftBox(false)}
                      onClaimWords={(words, tickets) => handleClaimWords(words, tickets, currentGiftBox.isSpecial)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Toaster />
          </SidebarProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
