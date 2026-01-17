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
    if (!targetText.trim()) return;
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
            <Link href="/mining">
              <Button variant="outline" size="sm" className="gap-2" data-testid="link-mining">
                <Pickaxe className="w-4 h-4" />
                マイニングモード
              </Button>
            </Link>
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

          <Card className="p-4" data-testid="monkey-type-selector">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">猿のタイプを選択</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MONKEY_TYPES.map((mt) => {
                const Icon = mt.icon;
                const isSelected = monkeyType === mt.type;
                return (
                  <Button
                    key={mt.type}
                    variant={isSelected ? "default" : "outline"}
                    className="h-auto flex flex-col items-center gap-2 py-4"
                    onClick={() => {
                      if (!monkey.isRunning) {
                        setMonkeyType(mt.type);
                        monkey.reset();
                        timer.reset();
                        setHasStarted(false);
                      }
                    }}
                    disabled={monkey.isRunning}
                    data-testid={`button-monkey-type-${mt.type}`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="font-medium">{mt.name}</span>
                    <span className="text-xs opacity-70">{mt.description}</span>
                  </Button>
                );
              })}
            </div>
          </Card>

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
              <Card className="p-4 bg-muted/30">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">タイマーモード</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={timer.mode === "normal" ? "default" : "outline"}
                      onClick={() => timer.mode !== "normal" && timer.toggleMode()}
                      disabled={monkey.isRunning}
                    >
                      通常
                    </Button>
                    <Button
                      size="sm"
                      variant={timer.mode === "pomodoro" ? "default" : "outline"}
                      onClick={() => timer.mode !== "pomodoro" && timer.toggleMode()}
                      disabled={monkey.isRunning}
                    >
                      ポモドーロ
                    </Button>
                  </div>
                </div>
                {timer.mode === "pomodoro" && (
                  <div className="mt-2 text-center">
                    <Badge variant="secondary" className="px-3 py-1">
                      {timer.pomodoroState === "work" ? "作業フェーズ (25分)" : "休憩フェーズ (5分)"}
                    </Badge>
                  </div>
                )}
              </Card>
              <Card className="p-6 bg-card overflow-hidden" data-testid="monkey-typing-animation">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="text-sm font-medium text-muted-foreground">猿が猛烈にタイピング中...</div>
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border bg-muted/10 flex items-center justify-center">
                    <motion.div
                      animate={monkey.isRunning ? {
                        y: [0, -15, 0],
                        scale: [1, 1.2, 1],
                        rotate: [0, -5, 5, -5, 0],
                        filter: ["brightness(1)", "brightness(1.5)", "brightness(1)"]
                      } : {
                        y: [0, -5, 0]
                      }}
                      transition={{ 
                        duration: monkey.isRunning ? 0.1 : 2, 
                        repeat: Infinity 
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className={`text-8xl select-none ${monkey.isRunning ? 'animate-bounce' : ''}`} role="img" aria-label="monkey">
                        {monkey.isRunning ? "🐵" : "🐵"}
                      </span>
                      <span className={`text-sm font-bold ${monkey.isRunning ? 'text-primary' : 'text-muted-foreground'}`}>
                        {monkey.isRunning ? "爆速タイピング中！！！" : "待機中..."}
                      </span>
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
                        <span>{len}文字</span>
                        <span>{foundCount} / {totalCount}</span>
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
                    monkey.typingLog.map((char, i) => (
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
                    monkey.foundWords.map((word, i) => (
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
