import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { useMonkeyTyping } from "@/hooks/use-monkey-typing";
import { useTimer } from "@/hooks/use-timer";
import { TextInput } from "@/components/text-input";
import { MonkeyDisplay } from "@/components/monkey-display";
import { TimerDisplay } from "@/components/timer-display";
import { EstimatedTime } from "@/components/estimated-time";
import { Celebration } from "@/components/celebration";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Sparkles, Banana, History } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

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
    // Notification permission request
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [targetText, monkey, timer]);

  useEffect(() => {
    if (monkey.isCompleted) {
      // Play timer completion sound (tri-tone chime)
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, startTime: number, duration: number) => {
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(freq, startTime);

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      };

      const now = audioCtx.currentTime;
      playTone(523.25, now, 0.5);       // C5
      playTone(659.25, now + 0.3, 0.5); // E5
      playTone(783.99, now + 0.6, 0.8); // G5

      if (Notification.permission === "granted") {
        new Notification("猿がタイピングを完了しました！", {
          body: `「${targetText}」を打ち出しました！`,
          icon: "/favicon.png"
        });
      }
    }
  }, [monkey.isCompleted, targetText]);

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
                猿のタイピング集中タイマー
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground" data-testid="text-subtitle">
                無限の猿定理シミュレーター
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="hidden md:flex items-center gap-1" data-testid="badge-focus-timer">
              <Sparkles className="w-3 h-3" />
              集中タイマー
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8" data-testid="main-content">
        <div className="space-y-6">
          <div className="text-center mb-8">
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-description">
              <strong>無限の猿定理</strong>とは、猿がタイピングをランダムに永遠に続ければ、
              いつか必ずどんな文章でも（例えばシェイクスピアでも）打ち出すという定理です。
              仮想の猿があなたの設定した文章を偶然打ち出すまで、集中して作業しましょう！
            </p>
          </div>

          <TextInput
            value={targetText}
            onChange={handleTextChange}
            onClear={handleClearText}
            disabled={monkey.isRunning}
          />

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <TimerDisplay
                formattedTime={timer.formattedTime}
                isRunning={monkey.isRunning}
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
                disabled={!targetText.trim()}
              />
              <Card className="p-6 bg-card overflow-hidden" data-testid="monkey-typing-animation">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="text-sm font-medium text-muted-foreground">猿が猛烈にタイピング中...</div>
                  <div className="relative">
                    <motion.div
                      animate={monkey.isRunning ? {
                        x: [0, -2, 2, -2, 2, 0],
                        y: [0, 1, -1, 1, -1, 0]
                      } : {}}
                      transition={{ duration: 0.1, repeat: Infinity }}
                      className="text-6xl"
                    >
                      🐵
                    </motion.div>
                    <motion.div
                      animate={monkey.isRunning ? {
                        opacity: [0, 1, 0],
                        scale: [0.8, 1.2, 0.8],
                        x: [-20, 20, -10, 30],
                        y: [-10, -30, -20, -40]
                      } : { opacity: 0 }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="absolute top-0 right-0 text-xl"
                    >
                      ✨
                    </motion.div>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        animate={monkey.isRunning ? {
                          y: [0, -10, 0],
                        } : {}}
                        transition={{ duration: 0.2, repeat: Infinity, delay: i * 0.1 }}
                        className="w-8 h-2 bg-primary/20 rounded-full"
                      />
                    ))}
                  </div>
                </div>
              </Card>
            </div>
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

          <Card className="p-6" data-testid="typing-log-card">
            <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
              <History className="w-4 h-4" />
              タイピング履歴 (最近の100文字)
            </h3>
            <ScrollArea className="h-32 rounded-md border border-border p-4 bg-muted/20">
              <div className="flex flex-wrap gap-1 font-mono text-sm" data-testid="typing-log-content">
                {monkey.typingLog.length === 0 ? (
                  <span className="text-muted-foreground italic">まだ履歴はありません</span>
                ) : (
                  monkey.typingLog.map((char, i) => (
                    <motion.span
                      key={`${i}-${char}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-block min-w-[0.8rem] text-center"
                    >
                      {char === " " ? "␣" : char}
                    </motion.span>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          {targetText && (
            <div className="bg-muted/30 rounded-lg p-4 border border-border">
              <h3 className="text-sm font-medium mb-2" data-testid="label-target-preview">目標テキストのプレビュー</h3>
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
            <a
              href="https://ja.wikipedia.org/wiki/%E7%84%A1%E9%99%90%E3%81%AE%E7%8C%BF%E5%AE%9A%E7%90%86"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground transition-colors"
              data-testid="link-wikipedia"
            >
              無限の猿定理
            </a>
            に基づいています。猿がタイピングしている間に集中を！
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
