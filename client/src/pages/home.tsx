import { useState, useCallback } from "react";
import { useMonkeyTyping } from "@/hooks/use-monkey-typing";
import { useTimer } from "@/hooks/use-timer";
import { TextInput } from "@/components/text-input";
import { MonkeyDisplay } from "@/components/monkey-display";
import { TimerDisplay } from "@/components/timer-display";
import { EstimatedTime } from "@/components/estimated-time";
import { Celebration } from "@/components/celebration";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Banana } from "lucide-react";

export default function Home() {
  const [targetText, setTargetText] = useState("");
  const [hasStarted, setHasStarted] = useState(false);

  const monkey = useMonkeyTyping(targetText);
  const timer = useTimer();

  const handleStart = useCallback(() => {
    if (!targetText.trim()) return;
    setHasStarted(true);
    monkey.start();
    timer.start();
  }, [targetText, monkey, timer]);

  const handlePause = useCallback(() => {
    monkey.pause();
    timer.pause();
  }, [monkey, timer]);

  const handleReset = useCallback(() => {
    setHasStarted(false);
    monkey.reset();
    timer.reset();
  }, [monkey, timer]);

  const handleClearText = useCallback(() => {
    setTargetText("");
    handleReset();
  }, [handleReset]);

  const handleTextChange = useCallback((text: string) => {
    if (hasStarted) {
      handleReset();
    }
    setTargetText(text);
  }, [hasStarted, handleReset]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10" data-testid="icon-monkey-header">
              <Banana className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight" data-testid="app-title">
                Monkey Typing Timer
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground" data-testid="text-subtitle">
                Infinite Monkey Theorem Visualizer
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="hidden md:flex items-center gap-1" data-testid="badge-focus-timer">
              <Sparkles className="w-3 h-3" />
              Focus Timer
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8" data-testid="main-content">
        <div className="space-y-6">
          <div className="text-center mb-8">
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-description">
              The <strong>Infinite Monkey Theorem</strong> states that a monkey typing randomly 
              will eventually produce any given text. Watch as our virtual monkey attempts to 
              type your text through pure random chance!
            </p>
          </div>

          <TextInput
            value={targetText}
            onChange={handleTextChange}
            onClear={handleClearText}
            disabled={monkey.isRunning}
          />

          <div className="grid md:grid-cols-2 gap-6">
            <TimerDisplay
              formattedTime={timer.formattedTime}
              isRunning={monkey.isRunning}
              onStart={handleStart}
              onPause={handlePause}
              onReset={handleReset}
              disabled={!targetText.trim()}
            />
            <EstimatedTime
              targetText={targetText}
              attemptsPerSecond={monkey.attemptsPerSecond}
            />
          </div>

          <MonkeyDisplay
            currentAttempt={monkey.currentAttempt}
            targetText={targetText}
            matchedLength={monkey.matchedLength}
            totalAttempts={monkey.totalAttempts}
            longestMatch={monkey.longestMatch}
            isRunning={monkey.isRunning}
            isCompleted={monkey.isCompleted}
          />

          {targetText && (
            <div className="bg-muted/30 rounded-lg p-4 border border-border">
              <h3 className="text-sm font-medium mb-2" data-testid="label-target-preview">Target Text Preview</h3>
              <div className="font-mono text-lg break-all p-3 bg-background rounded border border-border" data-testid="target-preview">
                {targetText.split("").map((char, index) => {
                  const isMatched = index < monkey.matchedLength;
                  return (
                    <span
                      key={index}
                      className={
                        isMatched
                          ? "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-0.5 rounded"
                          : "text-muted-foreground"
                      }
                      data-testid={`target-char-${index}`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-border mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p data-testid="text-footer">
            Based on the{" "}
            <a
              href="https://en.wikipedia.org/wiki/Infinite_monkey_theorem"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground transition-colors"
              data-testid="link-wikipedia"
            >
              Infinite Monkey Theorem
            </a>
            . Keep focused while the monkey types!
          </p>
        </div>
      </footer>

      <Celebration
        isVisible={monkey.isCompleted}
        targetText={targetText}
        elapsedTime={timer.formattedTime}
        totalAttempts={monkey.totalAttempts}
        onReset={handleReset}
      />
    </div>
  );
}
