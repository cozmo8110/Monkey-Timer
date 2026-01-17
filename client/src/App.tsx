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
import Encyclopedia from "@/pages/encyclopedia";
import NotFound from "@/pages/not-found";
import { useMonkeyTyping, type MonkeyType } from "@/hooks/use-monkey-typing";
import { useMiningGame } from "@/hooks/use-mining-game";
import { useTimer } from "@/hooks/use-timer";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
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
      <Route path="/encyclopedia" component={Encyclopedia} />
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
          </SidebarProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
