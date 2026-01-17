import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { type MonkeyType } from "@/hooks/use-monkey-typing";
import { TextInput } from "@/components/text-input";
import { MonkeyDisplay } from "@/components/monkey-display";
import { TimerDisplay } from "@/components/timer-display";
import { EstimatedTime } from "@/components/estimated-time";
import { Celebration } from "@/components/celebration";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Banana, History, Brain, Zap, Shuffle, BookOpen, Trophy, Pickaxe, Squirrel, Clock } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";

const MONKEY_TYPES: { type: MonkeyType; name: string; description: string; icon: typeof Banana }[] = [
  { type: "normal", name: "ノーマル猿", description: "英語小文字のみ", icon: Banana },
  { type: "baka", name: "バカ猿", description: "全キーボードランダム", icon: Shuffle },
  { type: "genius", name: "天才猿", description: "AI搭載の賢い猿", icon: Brain },
  { type: "pomodoro", name: "ポモドーロ猿", description: "休憩中はお休みする猿", icon: Clock },
];

interface HomeProps {
  monkey: any;
  timer: any;
  monkeyType: MonkeyType;
  setMonkeyType: (type: MonkeyType) => void;
  targetText: string;
  setTargetText: (text: string) => void;
  hasStarted: boolean;
  setHasStarted: (val: boolean) => void;
}

export default function Home({
  monkey,
  timer,
  monkeyType,
  setMonkeyType,
  targetText,
  setTargetText,
  hasStarted,
  setHasStarted
}: HomeProps) {

  const handleStart = useCallback(() => {
    const isPomodoro = timer.mode === "pomodoro";
    if (!isPomodoro && !targetText.trim()) return;
    setHasStarted(true);
    monkey.start();
    timer.start();
    // Notification permission request
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [targetText, monkey, timer, setHasStarted]);

  useEffect(() => {
    if (monkey.isCompleted) {
      // Play mission complete sound
      const audio = new Audio((window as any).MISSION_COMPLETE_SOUND);
      audio.volume = 1.0;
      audio.play().catch(err => console.error("Audio play failed:", err));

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
  }, [monkey, timer, setHasStarted]);

  const handleClearText = useCallback(() => {
    setTargetText("");
    handleReset();
  }, [handleReset, setTargetText]);

  const handleTextChange = useCallback((text: string) => {
    if (hasStarted) {
      handleReset();
    }
    setTargetText(text);
  }, [hasStarted, handleReset, setTargetText]);

  // Use pomodoro monkey automatically if in pomodoro mode
  useEffect(() => {
    if (timer.mode === "pomodoro") {
      setMonkeyType("pomodoro");
    } else {
      setMonkeyType("normal");
    }
  }, [timer.mode, setMonkeyType]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-4xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-full bg-primary/10" data-testid="icon-monkey-header">
              <Banana className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div className="flex items-center bg-muted p-1 rounded-lg">
            <button
              onClick={() => timer.mode !== "normal" && timer.toggleMode()}
              disabled={monkey.isRunning}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                timer.mode === "normal"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              通常
            </button>
            <button
              onClick={() => timer.mode !== "pomodoro" && timer.toggleMode()}
              disabled={monkey.isRunning}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${
                timer.mode === "pomodoro"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              ポモドーロ
            </button>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-4" data-testid="main-content">
        <div className="grid lg:grid-cols-[1fr,350px] gap-6">
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-8 bg-muted/5 rounded-3xl border border-border/50 p-8">
              <div className="w-full space-y-4">
                <TimerDisplay
                  formattedTime={timer.formattedTime}
                  isRunning={monkey.isRunning}
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                  disabled={timer.mode !== "pomodoro" && !targetText.trim()}
                />
                {timer.mode === "pomodoro" && (
                  <div className="flex justify-center">
                    <Badge variant="outline" className={`px-4 py-1 text-base font-semibold border-2 ${
                      timer.pomodoroState === "work" 
                        ? "text-primary border-primary/20 bg-primary/5" 
                        : "text-green-600 border-green-200 bg-green-50 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30"
                    }`}>
                      {timer.pomodoroState === "work" ? "集中フェーズ (25分)" : "休憩フェーズ (5分)"}
                    </Badge>
                  </div>
                )}
              </div>

              {timer.mode !== "pomodoro" && (
                <div className="w-full max-w-md">
                  <TextInput
                    value={targetText}
                    onChange={handleTextChange}
                    onClear={handleClearText}
                    disabled={monkey.isRunning}
                    placeholder="猿に打たせるテキストを入力..."
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4" data-testid="typing-log-card">
                <h3 className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2 uppercase tracking-wider">
                  <History className="w-3 h-3" />
                  ログ
                </h3>
                <ScrollArea className="h-24 rounded-md border border-border p-3 bg-muted/20">
                  <div className="flex flex-wrap gap-1 font-mono text-xs" data-testid="typing-log-content">
                    {monkey.typingLog.length === 0 ? (
                      <span className="text-muted-foreground italic">待機中</span>
                    ) : (
                      monkey.typingLog.map((char: string, i: number) => (
                        <motion.span
                          key={`${i}-${char}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          {char === " " ? "_" : char}
                        </motion.span>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </Card>

              <Card className="p-4" data-testid="found-words-card">
                <h3 className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2 uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  発見した単語
                </h3>
                <ScrollArea className="h-24 rounded-md border border-border p-3 bg-muted/20">
                  <div className="flex flex-wrap gap-2" data-testid="found-words-content">
                    {monkey.foundWords.length === 0 ? (
                      <span className="text-muted-foreground italic">なし</span>
                    ) : (
                      monkey.foundWords.map((word: string, i: number) => (
                        <Badge key={`${i}-${word}`} variant="outline" className="text-[10px] h-5">
                          {word}
                        </Badge>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </Card>
            </div>
          </div>

          <aside className="space-y-4">
            <Card className="p-6 bg-card" data-testid="monkey-typing-animation">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <motion.div
                    animate={monkey.isRunning ? {
                      y: [0, -5, 0],
                      scale: [1, 1.02, 1],
                    } : {}}
                    transition={{ duration: 0.2, repeat: Infinity }}
                  >
                    <span className="text-8xl select-none" role="img" aria-label="monkey">
                      🐵
                    </span>
                  </motion.div>
                </div>
                <div className="text-center">
                  <div className={`text-sm font-bold ${monkey.isRunning ? 'text-primary' : 'text-muted-foreground'}`}>
                    {monkey.isRunning ? "タイピング中" : "待機中"}
                  </div>
                  {monkey.attemptsPerSecond > 0 && (
                    <div className="text-[10px] text-muted-foreground font-mono">
                      {monkey.attemptsPerSecond.toLocaleString()} keys/s
                    </div>
                  )}
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold uppercase tracking-wider">単語図鑑</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>進捗</span>
                    <span>{((monkey.allTimeFoundWordsCount / (monkey.totalDictionaryCount || 1)) * 100).toFixed(4)}%</span>
                  </div>
                  <Progress value={(monkey.allTimeFoundWordsCount / (monkey.totalDictionaryCount || 1)) * 100} className="h-1.5" />
                </div>
              </div>
            </Card>

            {targetText && (
              <Card className="p-4 bg-muted/30">
                <h3 className="text-[10px] font-bold uppercase tracking-wider mb-2">目標</h3>
                <div className="font-mono text-sm break-all leading-relaxed">
                  {targetText.split("").map((char, index) => (
                    <span
                      key={index}
                      className={index < monkey.matchedLength ? "text-primary font-bold" : "text-muted-foreground/50"}
                    >
                      {char}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </aside>
        </div>
      </main>

          <MonkeyDisplay
            currentAttempt={monkey.currentAttempt}
            targetText={targetText}
            matchedLength={monkey.matchedLength}
            totalAttempts={monkey.totalAttempts}
            longestMatch={monkey.longestMatch}
            isRunning={monkey.isRunning}
            isCompleted={monkey.isCompleted}
          />

          <Card className="bg-primary/5 border-primary/20 overflow-hidden" data-testid="word-collection-card">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      単語図鑑
                      <Badge variant="outline" className="ml-2 font-mono">
                        {monkey.allTimeFoundWordsCount} / {monkey.totalDictionaryCount}
                      </Badge>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      猿がこれまでに発見した実在する英単語のコレクション
                    </p>
                  </div>
                </div>
                <div className="w-full md:w-64 space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span>コンプリート率</span>
                    <span>{((monkey.allTimeFoundWordsCount / (monkey.totalDictionaryCount || 1)) * 100).toFixed(4)}%</span>
                  </div>
                  <Progress value={(monkey.allTimeFoundWordsCount / (monkey.totalDictionaryCount || 1)) * 100} className="h-2" />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                {[2, 3, 4, 5, 6, "7+"].map((len) => {
                  const isPlus = len === "7+";
                  const foundCount = monkey.allTimeFoundWords.filter((w: string) => isPlus ? w.length >= 7 : w.length === len).length;
                  const totalCount = monkey.dictionary.filter((w: string) => isPlus ? w.length >= 7 : w.length === (len as number)).length;
                  const percentage = totalCount > 0 ? (foundCount / totalCount) * 100 : 0;

                  return (
                    <div key={len.toString()} className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                        {monkey.allTimeFoundWords.filter((w: string) => isPlus ? w.length >= 7 : w.length === len).length} / {monkey.dictionary.filter((w: string) => isPlus ? w.length >= 7 : w.length === (len as number)).length}
                      </div>
                      <Progress value={percentage} className="h-1" />
                      <div className="text-[10px] text-right text-muted-foreground/70">
                        {percentage.toFixed(2)}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6" data-testid="typing-log-card">
              <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                <History className="w-4 h-4" />
                タイピング履歴 (最近の100文字)
              </h3>
              <ScrollArea className="h-48 rounded-md border border-border p-4 bg-muted/20">
                <div className="flex flex-wrap gap-1 font-mono text-sm" data-testid="typing-log-content">
                  {monkey.typingLog.length === 0 ? (
                    <span className="text-muted-foreground italic">まだ履歴はありません</span>
                  ) : (
                    monkey.typingLog.map((char: string, i: number) => (
                      <motion.span
                        key={`${i}-${char}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-block min-w-[0.8rem] text-center"
                      >
                        {char === " " ? <span className="text-muted-foreground/50">[sp]</span> : char}
                      </motion.span>
                    ))
                  )}
                </div>
              </ScrollArea>
            </Card>

            <Card className="p-6" data-testid="found-words-card">
              <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                猿が偶然生み出した単語
              </h3>
              <ScrollArea className="h-48 rounded-md border border-border p-4 bg-muted/20">
                <div className="flex flex-wrap gap-2" data-testid="found-words-content">
                  {monkey.foundWords.length === 0 ? (
                    <span className="text-muted-foreground italic">まだ単語は見つかっていません</span>
                  ) : (
                    monkey.foundWords.map((word: string, i: number) => (
                      <motion.div
                        key={`${i}-${word}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <Badge variant="outline" className="bg-background">
                          {word}
                        </Badge>
                      </motion.div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>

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
