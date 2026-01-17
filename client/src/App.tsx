import { useState, useCallback, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Home from "@/pages/home";
import Mining from "@/pages/mining";
import History from "@/pages/history";
import Wordbook from "@/pages/wordbook";
import NotFound from "@/pages/not-found";
import { useMonkeyTyping, type MonkeyType } from "@/hooks/use-monkey-typing";
import { useMiningGame } from "@/hooks/use-mining-game";
import { useTimer } from "@/hooks/use-timer";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { GiftBox } from "@/components/gift-box";
import { type GiftBoxType, GIFT_BOX_WORD_COUNTS } from "@shared/schema";
// @ts-ignore
import missionCompleteMp3 from "@assets/gta-san-andreas-mission-complete-sound-hq_4ZVTov6_1768627936480.mp3";

function Router({ 
  timerState, 
  miningState 
}: { 
  timerState: any, 
  miningState: any 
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
        />
      </Route>
      <Route path="/mining">
        <Mining mining={miningState} />
      </Route>
      <Route path="/history" component={History} />
      <Route path="/encyclopedia" component={Wordbook} />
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
  const [currentGiftBox, setCurrentGiftBox] = useState<{ type: GiftBoxType; words: string[] } | null>(null);
  const [longWords, setLongWords] = useState<string[]>([]);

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
    if (longWords.length === 0) return;
    
    // Random box type with weighted probability (bronze most common, diamond rarest)
    const rand = Math.random();
    let boxType: GiftBoxType;
    if (rand < 0.01) {
      boxType = "legendary"; // 1%
    } else if (rand < 0.06) {
      boxType = "diamond"; // 5%
    } else if (rand < 0.21) {
      boxType = "gold"; // 15%
    } else if (rand < 0.51) {
      boxType = "silver"; // 30%
    } else {
      boxType = "bronze"; // 49%
    }

    const wordCount = GIFT_BOX_WORD_COUNTS[boxType];
    const selectedWords: string[] = [];
    const usedIndices = new Set<number>();

    while (selectedWords.length < wordCount && usedIndices.size < longWords.length) {
      const idx = Math.floor(Math.random() * longWords.length);
      if (!usedIndices.has(idx)) {
        usedIndices.add(idx);
        selectedWords.push(longWords[idx]);
      }
    }

    setCurrentGiftBox({ type: boxType, words: selectedWords });
    setShowGiftBox(true);
  }, [longWords]);

  const handleClaimWords = useCallback((words: string[]) => {
    // Add words to localStorage found words
    const saved = localStorage.getItem("monkey_found_words");
    let foundWords: string[] = [];
    if (saved) {
      try {
        foundWords = JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved words");
      }
    }
    const newWords = Array.from(new Set([...foundWords, ...words]));
    localStorage.setItem("monkey_found_words", JSON.stringify(newWords));
  }, []);

  const handleFocusComplete = useCallback(() => {
    generateGiftBox();
    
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
  }, [generateGiftBox]);

  const monkey = useMonkeyTyping(targetText, monkeyType);
  const timer = useTimer(handleFocusComplete);
  const mining = useMiningGame();

  const timerState = {
    monkey,
    timer,
    monkeyType,
    setMonkeyType,
    targetText,
    setTargetText,
    hasStarted,
    setHasStarted
  };

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <ThemeProvider defaultTheme="light" storageKey="monkey-typing-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full overflow-hidden">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center justify-between p-2 border-b bg-background">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <div className="flex items-center gap-2">
                    <ThemeToggle />
                  </div>
                </header>
                <main className="flex-1 overflow-auto">
                  <Router timerState={timerState} miningState={mining} />
                </main>
              </div>
            </div>
            <Toaster />
            {currentGiftBox && (
              <GiftBox
                isVisible={showGiftBox}
                boxType={currentGiftBox.type}
                words={currentGiftBox.words}
                onClose={() => setShowGiftBox(false)}
                onClaimWords={handleClaimWords}
              />
            )}
          </SidebarProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
