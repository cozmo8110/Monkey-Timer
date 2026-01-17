import { useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { 
  Banana, 
  Play, 
  Pause, 
  RotateCcw, 
  Pickaxe, 
  Target, 
  Timer, 
  Trophy,
  Sparkles,
  Hash,
  Clock,
  BookOpen,
  Brain,
  Coffee,
  History
} from "lucide-react";
import { Link } from "wouter";
import type { TimerMode } from "@/hooks/use-word-finder";

interface HomeProps {
  wordFinder: ReturnType<typeof import("@/hooks/use-word-finder").useWordFinder>;
}

export default function Home({ wordFinder }: HomeProps) {
  const {
    isRunning,
    isCompleted,
    currentText,
    foundWords,
    totalAttempts,
    attemptsPerSecond,
    elapsedTime,
    remainingTime,
    isDictionaryLoading,
    dictionarySize,
    allTimeFoundWords,
    mode,
    setMode,
    targetWord,
    setTargetWord,
    targetWordCount,
    setTargetWordCount,
    timeTrialMinutes,
    setTimeTrialMinutes,
    focusMinutes,
    setFocusMinutes,
    breakMinutes,
    setBreakMinutes,
    focusHistory,
    predictedWords,
    setPredictedWords,
    start,
    pause,
    reset,
    getResultMessage,
  } = wordFinder;

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    if (isCompleted) {
      const audio = new Audio((window as any).MISSION_COMPLETE_SOUND);
      audio.volume = 1.0;
      audio.play().catch(err => console.error("Audio play failed:", err));

      if (Notification.permission === "granted") {
        new Notification("猿がタイピングを完了しました！", {
          body: getResultMessage() || "完了しました！",
          icon: "/favicon.png"
        });
      }
    }
  }, [isCompleted, getResultMessage]);

  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const handleModeChange = useCallback((newMode: string) => {
    reset();
    setMode(newMode as TimerMode);
  }, [reset, setMode]);

  const canStart = useCallback(() => {
    if (isDictionaryLoading || dictionarySize === 0) return false;
    if (mode === "targetWord") {
      return targetWord.trim().length >= 2;
    }
    return true;
  }, [mode, targetWord, isDictionaryLoading, dictionarySize]);

  const getEstimatedTime = useCallback(() => {
    if (!isRunning || attemptsPerSecond === 0 || mode === "timeTrial") return null;
    
    // Total combinations of lowercase letters for length L is 26^L
    // This is a VERY rough estimation because we are looking for ANY word
    // or a specific word among all possible random strings.
    
    if (mode === "targetWord") {
      const L = targetWord.length;
      if (L === 0) return null;
      const combinations = Math.pow(26, L);
      const remainingAttempts = combinations - totalAttempts;
      if (remainingAttempts <= 0) return "まもなく発見...";
      const seconds = remainingAttempts / attemptsPerSecond;
      
      if (seconds > 31536000) return "数年以上...";
      if (seconds > 86400) return `${Math.floor(seconds / 86400)}日以上...`;
      if (seconds > 3600) return `${Math.floor(seconds / 3600)}時間以上...`;
      return `${Math.floor(seconds / 60)}分${Math.floor(seconds % 60)}秒`;
    }
    
    return null;
  }, [isRunning, attemptsPerSecond, mode, targetWord, totalAttempts]);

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
                猿のタイピングタイマー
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
              いつか必ずどんな文章でも打ち出すという定理です。3つのモードで遊べます！
            </p>
          </div>

          <Tabs value={mode} onValueChange={handleModeChange} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="targetWord" className="gap-2" data-testid="tab-target-word" disabled={isRunning}>
                <Target className="w-4 h-4" />
                <span className="hidden sm:inline">単語探し</span>
              </TabsTrigger>
              <TabsTrigger value="wordCount" className="gap-2" data-testid="tab-word-count" disabled={isRunning}>
                <Hash className="w-4 h-4" />
                <span className="hidden sm:inline">単語数</span>
              </TabsTrigger>
              <TabsTrigger value="timeTrial" className="gap-2" data-testid="tab-time-trial" disabled={isRunning}>
                <Clock className="w-4 h-4" />
                <span className="hidden sm:inline">時間制限</span>
              </TabsTrigger>
              <TabsTrigger value="focus" className="gap-2" data-testid="tab-focus" disabled={isRunning}>
                <Brain className="w-4 h-4" />
                <span className="hidden sm:inline">集中</span>
              </TabsTrigger>
              <TabsTrigger value="break" className="gap-2" data-testid="tab-break" disabled={isRunning}>
                <Coffee className="w-4 h-4" />
                <span className="hidden sm:inline">休憩</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="targetWord" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="target-word">探す単語（英単語、2文字以上）</Label>
                    <Input
                      id="target-word"
                      placeholder="例: cat, hello, monkey..."
                      value={targetWord}
                      onChange={(e) => setTargetWord(e.target.value.toLowerCase())}
                      disabled={isRunning}
                      data-testid="input-target-word"
                    />
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="wordCount" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="word-count">発見する単語数</Label>
                    <Input
                      id="word-count"
                      type="number"
                      min={1}
                      max={100}
                      value={targetWordCount}
                      onChange={(e) => setTargetWordCount(Math.max(1, parseInt(e.target.value) || 1))}
                      disabled={isRunning}
                      data-testid="input-word-count"
                    />
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="timeTrial" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="time-limit">制限時間（分）</Label>
                      <Input
                        id="time-limit"
                        type="number"
                        min={1}
                        max={60}
                        value={timeTrialMinutes}
                        onChange={(e) => setTimeTrialMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                        disabled={isRunning}
                        data-testid="input-time-limit"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="predicted-words">予測する単語数</Label>
                      <Input
                        id="predicted-words"
                        type="number"
                        min={1}
                        max={100}
                        value={predictedWords}
                        onChange={(e) => setPredictedWords(Math.max(1, parseInt(e.target.value) || 5))}
                        disabled={isRunning}
                        data-testid="input-predicted-words"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="focus" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="focus-limit">集中時間（分）</Label>
                    <Input
                      id="focus-limit"
                      type="number"
                      min={1}
                      max={60}
                      value={focusMinutes}
                      onChange={(e) => setFocusMinutes(Math.max(1, parseInt(e.target.value) || 25))}
                      disabled={isRunning}
                      data-testid="input-focus-limit"
                    />
                    <p className="text-xs text-muted-foreground">集中して学習しましょう。猿がタイピングで応援します。</p>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="break" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="break-limit">休憩時間（分）</Label>
                    <Input
                      id="break-limit"
                      type="number"
                      min={1}
                      max={30}
                      value={breakMinutes}
                      onChange={(e) => setBreakMinutes(Math.max(1, parseInt(e.target.value) || 5))}
                      disabled={isRunning}
                      data-testid="input-break-limit"
                    />
                    <p className="text-xs text-muted-foreground">リラックスしましょう。猿も少し休みます。</p>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>

          <Card className="p-6 bg-gradient-to-br from-primary/10 to-amber-500/10 border-primary/30" data-testid="monkey-display-card">
            <div className="flex flex-col items-center gap-4">
              <motion.div
                animate={isRunning ? {
                  y: [0, -15, 0],
                  scale: [1, 1.2, 1],
                  rotate: [0, -5, 5, -5, 0]
                } : {
                  y: [0, -5, 0]
                }}
                transition={{ 
                  duration: isRunning ? 0.15 : 2, 
                  repeat: Infinity 
                }}
                className="flex flex-col items-center gap-2"
              >
                <span className={`text-8xl select-none ${isRunning ? 'animate-bounce' : ''}`} role="img" aria-label="monkey">
                  {isRunning ? "🐒" : "🐵"}
                </span>
                <span className={`text-sm font-bold ${isRunning ? 'text-primary' : 'text-muted-foreground'}`}>
                  {isRunning ? "爆速タイピング中！！！" : isCompleted ? "完了！" : "待機中..."}
                </span>
              </motion.div>

              <div className="font-mono text-lg md:text-xl tracking-wider text-center min-h-[2.5rem] flex items-center bg-background/30 px-4 py-2 rounded border border-primary/20" data-testid="current-text-display">
                {currentText || "---"}
              </div>

              <div className="flex gap-3">
                {isDictionaryLoading && (
                  <Badge variant="outline" className="animate-pulse">辞書を読み込み中...</Badge>
                )}
                {!isRunning && !isCompleted ? (
                  <Button 
                    size="lg" 
                    onClick={start} 
                    className="gap-2" 
                    disabled={!canStart()}
                    data-testid="button-start"
                  >
                    <Play className="w-4 h-4" />
                    {isDictionaryLoading ? "読み込み中..." : "スタート"}
                  </Button>
                ) : isRunning ? (
                  <Button size="lg" variant="outline" onClick={pause} className="gap-2" data-testid="button-pause">
                    <Pause className="w-4 h-4" />
                    一時停止
                  </Button>
                ) : (
                  <Button size="lg" onClick={reset} className="gap-2" data-testid="button-restart">
                    <RotateCcw className="w-4 h-4" />
                    もう一度
                  </Button>
                )}
                {(isRunning || isCompleted) && (
                  <Button size="icon" variant="ghost" onClick={reset} data-testid="button-reset">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full text-center">
                <div className="p-3 rounded-lg bg-background/50">
                  <div className="text-4xl font-mono font-bold text-primary">
                    {mode === "timeTrial" || mode === "focus" || mode === "break" ? formatTime(remainingTime) : formatTime(elapsedTime)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {mode === "timeTrial" || mode === "focus" || mode === "break" ? "残り時間" : "経過時間"}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-green-500">{foundWords.length}</div>
                  <div className="text-xs text-muted-foreground">発見単語</div>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-amber-500">{attemptsPerSecond.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">文字/秒</div>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-blue-500">{totalAttempts.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">総試行</div>
                </div>
              </div>

              {isRunning && mode === "targetWord" && (
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  推定残り時間: {getEstimatedTime()}
                </div>
              )}

              {mode === "wordCount" && !isCompleted && (
                <div className="w-full space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>進捗</span>
                    <span>{foundWords.length} / {targetWordCount}</span>
                  </div>
                  <Progress value={(foundWords.length / targetWordCount) * 100} className="h-2" />
                </div>
              )}

              {(mode === "timeTrial" || mode === "focus" || mode === "break") && !isCompleted && (
                <div className="w-full space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>残り時間</span>
                    <span>{formatTime(remainingTime)}</span>
                  </div>
                  <Progress 
                    value={(remainingTime / ((mode === "timeTrial" ? timeTrialMinutes : mode === "focus" ? focusMinutes : breakMinutes) * 60)) * 100} 
                    className="h-2" 
                  />
                </div>
              )}
            </div>
          </Card>

          <AnimatePresence>
            {isCompleted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="p-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/50" data-testid="result-card">
                  <div className="flex flex-col items-center gap-4 text-center">
                    <Trophy className="w-12 h-12 text-green-500" />
                    <h2 className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {getResultMessage()}
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div className="p-3 rounded bg-background/50">
                        <div className="font-bold text-lg">{formatTime(elapsedTime)}</div>
                        <div className="text-muted-foreground">経過時間</div>
                      </div>
                      <div className="p-3 rounded bg-background/50">
                        <div className="font-bold text-lg">{foundWords.length}</div>
                        <div className="text-muted-foreground">発見単語</div>
                      </div>
                      <div className="p-3 rounded bg-background/50">
                        <div className="font-bold text-lg">{totalAttempts.toLocaleString()}</div>
                        <div className="text-muted-foreground">総試行回数</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <Card className="p-4" data-testid="found-words-card">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              発見した単語
            </h3>
            <ScrollArea className="h-32 rounded-md border border-border p-3 bg-muted/20">
              <div className="flex flex-wrap gap-1.5" data-testid="found-words-content">
                {foundWords.length === 0 ? (
                  <span className="text-muted-foreground italic text-sm">まだ単語は見つかっていません</span>
                ) : (
                  foundWords.map((word: string, i: number) => (
                    <Badge 
                      key={`${i}-${word}`} 
                      variant={mode === "targetWord" && word === targetWord ? "default" : "outline"} 
                      className={`text-xs ${mode === "targetWord" && word === targetWord ? "bg-green-500" : "bg-background"}`}
                    >
                      {word}
                    </Badge>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          <Card className="p-4" data-testid="focus-history-card">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
              <History className="w-4 h-4" />
              集中・学習記録
            </h3>
            <ScrollArea className="h-32 rounded-md border border-border p-3 bg-muted/10">
              <div className="space-y-2">
                {focusHistory.length === 0 ? (
                  <span className="text-muted-foreground italic text-sm">記録はまだありません</span>
                ) : (
                  focusHistory.map((entry, i) => (
                    <div key={i} className="flex items-center justify-between text-sm p-1 border-b border-border/50 last:border-0">
                      <div className="flex items-center gap-2">
                        <Badge variant={entry.type === "focus" ? "default" : "secondary"}>
                          {entry.type === "focus" ? "集中" : "休憩"}
                        </Badge>
                        <span className="font-mono text-xs">{new Date(entry.date).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex gap-4">
                        <span className="font-medium">{entry.duration}分</span>
                        <span className="text-muted-foreground text-xs">{entry.words}単語発見</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          <Card className="bg-primary/5 border-primary/20 overflow-hidden" data-testid="word-collection-card">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      単語図鑑 (全期間)
                      <Badge variant="outline" className="ml-2 font-mono">
                        {allTimeFoundWords.length}
                      </Badge>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      猿がこれまでに発見した単語の記録
                    </p>
                  </div>
                </div>
              </div>
              <ScrollArea className="h-48 mt-4 rounded-md border border-border p-3 bg-background">
                <div className="flex flex-wrap gap-1.5">
                  {allTimeFoundWords.length === 0 ? (
                    <span className="text-muted-foreground italic text-sm">まだ単語は見つかっていません</span>
                  ) : (
                    allTimeFoundWords.slice().reverse().map((word: string, i: number) => (
                      <Badge key={`${i}-${word}`} variant="secondary" className="text-xs">
                        {word}
                      </Badge>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
