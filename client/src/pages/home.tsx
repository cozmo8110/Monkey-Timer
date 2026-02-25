import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type MonkeyType } from "@/hooks/use-monkey-typing";
import { TextInput } from "@/components/text-input";
import { TimerDisplay } from "@/components/timer-display";
import { Celebration } from "@/components/celebration";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Settings, History, Sparkles, BookOpen, Clock, Ticket, RotateCw, X, Plus, Minus, HelpCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import { type FocusSession, type DailyMission, type GiftBoxType } from "@shared/schema";
import { CheckCircle2, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import Roulette from "./roulette";

export default function Home({
  monkey,
  timer,
  monkeyType,
  setMonkeyType,
  targetText,
  setTargetText,
  hasStarted,
  setHasStarted,
  dailyMissions,
  onClaimReward,
  rouletteTickets = 0,
  specialTickets = 0,
  useRouletteTicket
}: {
  monkey: any;
  timer: any;
  monkeyType: MonkeyType;
  setMonkeyType: (type: MonkeyType) => void;
  targetText: string;
  setTargetText: (text: string) => void;
  hasStarted: boolean;
  setHasStarted: (val: boolean) => void;
  dailyMissions?: DailyMission[];
  onClaimReward?: (id: string) => void;
  rouletteTickets?: number;
  specialTickets?: number;
  useRouletteTicket: (isSpecial: boolean, forcedType: GiftBoxType) => void;
}) {
  const [showRouletteModal, setShowRouletteModal] = useState(false);

  const handleStart = useCallback(() => {
    const isPomodoro = timer.mode === "pomodoro";
    if (!isPomodoro && !targetText.trim()) return;
    
    // Resume audio context or play a silent sound to unlock audio on mobile
    if (typeof window !== "undefined") {
      const silentAudio = new Audio();
      silentAudio.play().catch(() => {});
    }

    setHasStarted(true);
    monkey.start();
    timer.start();
    
    // Safety check for Notification API
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission().catch(err => {
          console.warn("Notification request permission failed:", err);
        });
      }
    }
  }, [targetText, monkey, timer, setHasStarted]);

  useEffect(() => {
    if (monkey.isCompleted) {
      const audio = new Audio((window as any).MISSION_COMPLETE_SOUND);
      audio.volume = 1.0;
      audio.play().catch(err => console.error("Audio play failed:", err));

      // Safety check for Notification API and permission
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("猿がタイピングを完了しました！", {
            body: `「${targetText}」を打ち出しました！`,
            icon: "/favicon.png"
          });
        } catch (err) {
          console.error("Failed to show notification:", err);
        }
      }
    }
  }, [monkey.isCompleted, targetText]);

  const handlePause = useCallback(() => {
    monkey.pause();
    timer.pause();
  }, [monkey, timer]);

  useEffect(() => {
    if (timer.mode === "pomodoro") {
      if (timer.pomodoroState === "break") {
        monkey.pause();
      } else if (timer.isRunning && !monkey.isRunning) {
        monkey.start();
      }
    }
  }, [timer.pomodoroState, timer.isRunning, timer.mode, monkey]);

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

  useEffect(() => {
    if (timer.mode === "pomodoro") {
      setMonkeyType("pomodoro");
    } else {
      setMonkeyType("normal");
    }
  }, [timer.mode, setMonkeyType]);

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shrink-0 lg:hidden">
        <div className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-full bg-primary/10 flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className="p-1 rounded-full hover:bg-primary/20 transition-colors"
                    title="設定"
                    data-testid="button-settings"
                  >
                    <Settings className="w-5 h-5 text-primary" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-4" align="start">
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm">設定</h4>
                    
                    {timer.mode === "normal" ? (
                      <div className="space-y-3">
                        <Label className="text-xs text-muted-foreground uppercase font-bold">猿の種類</Label>
                        <RadioGroup
                          value={monkeyType}
                          onValueChange={(val) => setMonkeyType(val as MonkeyType)}
                          disabled={monkey.isRunning}
                          className="grid grid-cols-1 gap-2"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="normal" id="type-normal" />
                            <Label htmlFor="type-normal" className="text-sm font-medium">普通（a-z, スペース）</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="baka" id="type-baka" />
                            <Label htmlFor="type-baka" className="text-sm font-medium">バカ（フルキーボード）</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="genius" id="type-genius" />
                            <Label htmlFor="type-genius" className="text-sm font-medium">天才（AIが予測）</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground uppercase font-bold">集中時間</Label>
                          <div className="flex items-center justify-between gap-4">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8 shrink-0"
                              onClick={() => timer.adjustTime("work", -60000)}
                              disabled={monkey.isRunning || timer.workMinutes <= 1}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <div className="flex-1 flex flex-col gap-1">
                              <Slider
                                value={[timer.workMinutes]}
                                min={1}
                                max={60}
                                step={1}
                                onValueChange={(val) => timer.adjustTime("work", (val[0] - timer.workMinutes) * 60000)}
                                disabled={monkey.isRunning}
                                className="py-2"
                              />
                              <div className="text-center">
                                <span className="font-mono font-bold text-xs text-primary">{timer.workMinutes}分</span>
                              </div>
                            </div>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8 shrink-0"
                              onClick={() => timer.adjustTime("work", 60000)}
                              disabled={monkey.isRunning}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground uppercase font-bold">休憩時間</Label>
                          <div className="flex items-center justify-between gap-4">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8 shrink-0"
                              onClick={() => timer.adjustTime("break", -60000)}
                              disabled={monkey.isRunning || timer.breakMinutes <= 1}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <div className="flex-1 flex flex-col gap-1">
                              <Slider
                                value={[timer.breakMinutes]}
                                min={1}
                                max={30}
                                step={1}
                                onValueChange={(val) => timer.adjustTime("break", (val[0] - timer.breakMinutes) * 60000)}
                                disabled={monkey.isRunning}
                                className="py-2"
                              />
                              <div className="text-center">
                                <span className="font-mono font-bold text-xs text-green-600">{timer.breakMinutes}分</span>
                              </div>
                            </div>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8 shrink-0"
                              onClick={() => timer.adjustTime("break", 60000)}
                              disabled={monkey.isRunning}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              <div className="w-[1px] h-4 bg-primary/20 mx-1" />
              <button
                onClick={() => setShowRouletteModal(true)}
                className="p-1 rounded-full hover:bg-primary/20 transition-colors relative group"
                title="ルーレット"
                data-testid="button-open-roulette-header"
              >
                <RotateCw className={`w-5 h-5 text-primary ${(rouletteTickets > 0 || specialTickets > 0) ? "animate-[spin_4s_linear_infinite]" : ""}`} />
                {(rouletteTickets > 0 || specialTickets > 0) && (
                  <span className={`absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-sm ${specialTickets > 0 ? "bg-purple-500" : "bg-primary"}`}>
                    {rouletteTickets + specialTickets}
                  </span>
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center bg-muted p-1 rounded-lg">
            <button
              onClick={() => timer.mode !== "normal" && timer.toggleMode()}
              disabled={monkey.isRunning}
              className={`px-4 py-1 text-sm font-medium rounded-md transition-all ${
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
              className={`px-4 py-1 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${
                timer.mode === "pomodoro"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              ポモドーロ
            </button>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                <HelpCircle className="w-5 h-5 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4">
              <div className="space-y-3">
                <h4 className="font-bold text-sm border-b pb-1">🐒 遊び方</h4>
                <div className="space-y-2 text-xs leading-relaxed">
                  <p><span className="font-bold text-primary">目標:</span> 猿がランダムにキーを叩き、あなたが入力した「目標テキスト」を完成させるのを見守ります。</p>
                  <p><span className="font-bold text-primary">通常モード:</span> 自由なテキストを入力して、猿のタイピング速度や一致率を楽しめます。</p>
                  <p><span className="font-bold text-primary">ポモドーロモード:</span> 集中時間中に猿がひたすらタイピングし、完了するとご褒美のギフトボックスがもらえます。</p>
                  <p><span className="font-bold text-primary">図鑑:</span> 猿がたまたま打ち出した英単語は図鑑に登録されます。全コンプリートを目指しましょう！</p>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-4 overflow-hidden flex flex-col">
        <div className="grid lg:grid-cols-[1fr,300px] gap-4 flex-1 overflow-hidden">
          <div className="flex flex-col gap-4 overflow-hidden">
            <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6 overflow-hidden min-h-[300px]">
              <div className="w-full overflow-visible">
                <TimerDisplay
                  formattedTime={timer.formattedTime}
                  isRunning={monkey.isRunning}
                  onStart={handleStart}
                  onPause={handlePause}
                  onReset={handleReset}
                  disabled={timer.mode !== "pomodoro" && !targetText.trim()}
                  isBreak={timer.mode === "pomodoro" && timer.pomodoroState === "break"}
                />
                {timer.mode === "pomodoro" && (
                  <div className="flex justify-center mt-4">
                    <Badge variant="outline" className={`px-4 py-1 text-sm font-semibold border-2 ${
                      timer.pomodoroState === "work" 
                        ? "text-primary border-primary/20 bg-primary/5" 
                        : "text-green-600 border-green-200 bg-green-50 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30"
                    }`}>
                      {timer.pomodoroState === "work" ? `集中フェーズ (${timer.workMinutes}分)` : `休憩フェーズ (${timer.breakMinutes}分)`}
                    </Badge>
                  </div>
                )}
              </div>

              {timer.mode !== "pomodoro" && (
                <div className="w-full max-w-md shrink-0">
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

          </div>

          <aside className="space-y-4 shrink-0 lg:overflow-y-auto pr-1">
            <Card className="p-4 bg-card relative overflow-hidden">
              <div className="flex gap-4">
                <div className="flex flex-col items-center justify-center gap-2 w-24 shrink-0">
                  <div className="relative w-20 h-20 flex items-center justify-center">
                    <motion.div
                      animate={monkey.isRunning ? { y: [0, -3, 0] } : {}}
                      transition={{ duration: 0.2, repeat: Infinity }}
                    >
                      <span className="text-6xl select-none" role="img" aria-label="monkey">
                        {monkeyType === "baka" ? "🤡" : monkeyType === "genius" ? "🎓" : "🐵"}
                      </span>
                    </motion.div>
                  </div>
                  <div className="text-center">
                    {monkey.attemptsPerSecond > 0 && (
                      <div className="text-[10px] text-primary font-black font-mono">
                        {monkey.attemptsPerSecond.toLocaleString()} k/s
                      </div>
                    )}
                    <div className={`text-[9px] font-bold uppercase tracking-wider ${monkey.isRunning && !monkey.isCompleted ? 'text-primary' : 'text-muted-foreground'}`}>
                      {monkey.isRunning && !monkey.isCompleted ? "Typing" : "Idle"}
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-2 min-w-0">
                  <div className="flex items-center gap-2 text-muted-foreground border-b border-border/50 pb-1">
                    <History className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">打った文字</span>
                  </div>
                  <ScrollArea className="h-24 rounded bg-muted/20">
                    <div className="p-2 flex flex-wrap gap-0.5 font-mono text-[11px] break-all leading-tight">
                      {monkey.typingLog.length === 0 ? (
                        <span className="text-muted-foreground italic text-[10px]">待機中</span>
                      ) : (
                        monkey.typingLog.map((char: string, i: number) => (
                          <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            {char === " " ? "_" : char}
                          </motion.span>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </Card>

            <Card className="p-3 bg-primary/5 border-primary/20">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 shrink-0">
                  <BookOpen className="w-3 h-3 text-primary" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">図鑑</span>
                </div>
                <div className="flex-1 flex items-center gap-3">
                  <Progress value={(monkey.allTimeFoundWordsCount / (monkey.totalDictionaryCount || 1)) * 100} className="h-1.5" />
                  <span className="text-[10px] font-bold font-mono min-w-[50px] text-right">
                    {((monkey.allTimeFoundWordsCount / (monkey.totalDictionaryCount || 1)) * 100).toFixed(4)}%
                  </span>
                </div>
              </div>
            </Card>

            {dailyMissions && dailyMissions.length > 0 && (
              <Card className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[10px] font-bold text-muted-foreground flex items-center gap-2 uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    デイリーミッション
                  </h3>
                  {rouletteTickets !== undefined && rouletteTickets > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary">
                        <Ticket className="w-3 h-3" />
                        {rouletteTickets}
                      </div>
                      <Button 
                        size="sm" 
                        className="h-6 px-2 text-[9px] gap-1"
                        onClick={() => setShowRouletteModal(true)}
                        data-testid="button-use-roulette"
                      >
                        <RotateCw className="w-2.5 h-2.5" />
                        ルーレット
                      </Button>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  {dailyMissions.map((mission) => (
                    <div key={mission.id} className="space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-medium truncate pr-2">{mission.description}</span>
                        <span className="text-muted-foreground whitespace-nowrap">{mission.current}/{mission.target}</span>
                      </div>
                      <div className="flex gap-2 items-center">
                        <Progress value={(mission.current / mission.target) * 100} className="h-1 flex-1" />
                        {mission.completed && !mission.rewardClaimed && (
                          <Button 
                            size="sm" 
                            variant="default"
                            className="h-5 px-2 text-[9px] shrink-0 animate-pulse"
                            onClick={() => onClaimReward?.(mission.id)}
                          >
                            <Gift className="w-2.5 h-2.5 mr-1" />
                            受取
                          </Button>
                        )}
                        {mission.rewardClaimed && (
                          <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {targetText && (
              <Card className="p-3 bg-muted/30">
                <h3 className="text-[9px] font-bold uppercase tracking-wider mb-1">目標</h3>
                <div className="font-mono text-[11px] break-all leading-tight max-h-32 overflow-y-auto">
                  {targetText.split("").map((char, index) => (
                    <span key={index} className={index < monkey.matchedLength ? "text-primary font-bold" : "text-muted-foreground/40"}>
                      {char}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </aside>
        </div>
      </main>

      <Celebration
        isVisible={monkey.isCompleted}
        targetText={targetText}
        elapsedTime={timer.formattedTime}
        totalAttempts={monkey.totalAttempts}
        onReset={handleReset}
      />

      <AnimatePresence>
        {showRouletteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-background rounded-3xl overflow-hidden shadow-2xl border border-border"
            >
              <button
                onClick={() => setShowRouletteModal(false)}
                className="absolute top-4 right-4 z-[110] p-1.5 rounded-full bg-muted/50 hover:bg-muted text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="max-h-[90vh] overflow-y-auto overflow-x-hidden pb-4 scrollbar-none">
                <Roulette 
                  tickets={rouletteTickets} 
                  specialTickets={specialTickets}
                  useTicket={useRouletteTicket} 
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
