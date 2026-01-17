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
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
// @ts-ignore
import missionCompleteMp3 from "@assets/gta-san-andreas-mission-complete-sound-hq_4ZVTov6_1768627936480.mp3";

import HistoryPage from "@/pages/history";
import CollectionPage from "@/pages/collection";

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
      <Route path="/history">
        <HistoryPage focusHistory={wordFinderState.focusHistory} />
      </Route>
      <Route path="/collection">
        <CollectionPage 
          allTimeFoundWords={wordFinderState.allTimeFoundWords} 
          dictionarySize={wordFinderState.dictionarySize}
        />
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

  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <ThemeProvider defaultTheme="light" storageKey="monkey-typing-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar focusHistory={wordFinder.focusHistory} />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center justify-between p-2 border-b bg-background/95 backdrop-blur z-50">
                  <div className="flex items-center gap-2">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    <span className="font-bold text-sm hidden sm:inline-block">猿のタイピングタイマー</span>
                  </div>
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto bg-background">
                  <Router wordFinderState={wordFinder} miningState={mining} />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
