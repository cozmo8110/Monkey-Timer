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
// @ts-ignore
import missionCompleteMp3 from "@assets/gta-san-andreas-mission-complete-sound-hq_4ZVTov6_1768627936480.mp3";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/mining" component={Mining} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    (window as any).MISSION_COMPLETE_SOUND = missionCompleteMp3;
  }, []);

  return (
    <ThemeProvider defaultTheme="light" storageKey="monkey-typing-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
