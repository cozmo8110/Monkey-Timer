import { useState, useCallback, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Home from "@/pages/home";
import Mining from "@/pages/mining";
import NotFound from "@/pages/not-found";
import { useMonkeyTyping, type MonkeyType } from "@/hooks/use-monkey-typing";
import { useMonkeyMining } from "@/hooks/use-monkey-mining";
import { useTimer } from "@/hooks/use-timer";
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
  
  const monkey = useMonkeyTyping(targetText, monkeyType);
  const timer = useTimer();
  const mining = useMonkeyMining();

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

  return (
    <ThemeProvider defaultTheme="light" storageKey="monkey-typing-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router timerState={timerState} miningState={mining} />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
