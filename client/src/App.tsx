import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Home from "@/pages/home";
import Mining from "@/pages/mining";
import NotFound from "@/pages/not-found";
import { useMiningGame } from "@/hooks/use-mining-game";
import { useWordFinder } from "@/hooks/use-word-finder";
// @ts-ignore
import missionCompleteMp3 from "@assets/gta-san-andreas-mission-complete-sound-hq_4ZVTov6_1768627936480.mp3";

function Router({ 
  wordFinderState, 
  miningState 
}: { 
  wordFinderState: any, 
  miningState: any 
}) {
  return (
    <Switch>
      <Route path="/">
        <Home wordFinder={wordFinderState} />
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

  const wordFinder = useWordFinder();
  const mining = useMiningGame();

  return (
    <ThemeProvider defaultTheme="light" storageKey="monkey-typing-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router wordFinderState={wordFinder} miningState={mining} />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
