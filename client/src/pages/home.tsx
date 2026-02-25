import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type MonkeyType } from "@/hooks/use-monkey-typing";
import { TextInput } from "@/components/text-input";
import { TimerDisplay } from "@/components/timer-display";
import { Celebration } from "@/components/celebration";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Settings, History, Sparkles, BookOpen, Clock, Ticket, RotateCw, X, Plus, Minus, HelpCircle, Flame, Shirt } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { type FocusSession, type DailyMission, type GiftBoxType } from "@shared/schema";
import { CheckCircle2, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import Roulette from "./roulette";

const COSTUMES = [
  { id: "none", name: "なし", overlay: "", unlockType: "always", unlockCount: 0, description: "" },
  { id: "tophat", name: "シルクハット", overlay: "🎩", unlockType: "pomodoro", unlockCount: 1, description: "ポモドーロ1回達成" },
  { id: "cap", name: "キャップ", overlay: "🧢", unlockType: "pomodoro", unlockCount: 5, description: "ポモドーロ5回達成" },
  { id: "santa", name: "サンタ", overlay: "🎅", unlockType: "streak", unlockCount: 3, description: "3日連続達成" },
  { id: "wizard", name: "魔法使い帽", overlay: "🧙", unlockType: "words", unlockCount: 50, description: "単語50個発見" },
  { id: "crown", name: "王冠", overlay: "👑", unlockType: "streak", unlockCount: 7, description: "7日連続達成" },
  { id: "ninja", name: "忍者", overlay: "🥷", unlockType: "words", unlockCount: 500, description: "単語500個発見" },
  { id: "military", name: "軍帽", overlay: "🪖", unlockType: "pomodoro", unlockCount: 30, description: "ポモドーロ30回達成" },
];

function calculateStreak(history: any[]): number {
  if (!history || history.length === 0) return 0;
  const days = Array.from(new Set(
    history.map((s: any) => new Date(s.startTime).toDateString())
  )).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  let streak = 0;
  let checkDate = new Date();
  checkDate.setHours(0, 0, 0, 0);

  for (const dayStr of days) {
    const day = new Date(dayStr);
    day.setHours(0, 0, 0, 0);
    const diff = Math.round((checkDate.getTime() - day.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0 || diff === 1) {
      streak++;
      checkDate = day;
    } else {
      break;
    }
  }
  return streak;
}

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
  useRouletteTicket,
  bananaCount = 0,
  speedMultiplier = 1,
  addBanana,
  consumeBananas,
  resetSpeedMultiplier,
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
  bananaCount?: number;
  speedMultiplier?: number;
  addBanana?: () => void;
  consumeBananas?: () => void;
  resetSpeedMultiplier?: () => void;
}) {
  const [showRouletteModal, setShowRouletteModal] = useState(false);
  const [showCostumePicker, setShowCostumePicker] = useState(false);
  const [selectedCostume, setSelectedCostume] = useState<string>(() => {
    try { return localStorage.getItem("monkey_costume") || "none"; } catch { return "none"; }
  });

  const streak = useMemo(() => {
    try {
      const saved = localStorage.getItem("monkey_focus_history");
      if (!saved) return 0;
      return calculateStreak(JSON.parse(saved));
    } catch { return 0; }
  }, [timer.completedCycles]);

  const pomodoroCount = useMemo(() => {
    try {
      const saved = localStorage.getItem("monkey_focus_history");
      if (!saved) return 0;
      return JSON.parse(saved).length;
    } catch { return 0; }
  }, [timer.completedCycles]);

  const wordsFound = monkey.allTimeFoundWordsCount || 0;

  const unlockedCostumes = useMemo(() => {
    return COSTUMES.filter(c => {
      if (c.unlockType === "always") return true;
      if (c.unlockType === "pomodoro") return pomodoroCount >= c.unlockCount;
      if (c.unlockType === "streak") return streak >= c.unlockCount;
      if (c.unlockType === "words") return wordsFound >= c.unlockCount;
      return false;
    });
  }, [pomodoroCount, streak, wordsFound]);

  const currentCostume = COSTUMES.find(c => c.id === selectedCostume) || COSTUMES[0];

  const handleSelectCostume = useCallback((id: string) => {
    setSelectedCostume(id);
    localStorage.setItem("monkey_costume", id);
    setShowCostumePicker(false);
  }, []);

  const handleStart = useCallback(() => {
    const isPomodoro = timer.mode === "pomodoro";
    if (!isPomodoro && !targetText.trim()) return;
    
    if (typeof window !== "undefined") {
      const silentAudio = new Audio();
      silentAudio.play().catch(() => {});
    }

    consumeBananas?.();
    setHasStarted(true);
    monkey.start();
    timer.start();
    
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission().catch(err => {
          console.warn("Notification request permission failed:", err);
        });
      }
    }
  }, [targetText, monkey, timer, setHasStarted, consumeBananas]);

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
                  <div className="flex flex-col items-center gap-3 mt-4">
                    <Badge variant="outline" className={`px-4 py-1 text-sm font-semibold border-2 ${
                      timer.pomodoroState === "work" 
                        ? "text-primary border-primary/20 bg-primary/5" 
                        : "text-cyan-600 border-cyan-200 bg-cyan-50 dark:bg-cyan-900/20 dark:text-cyan-400 dark:border-cyan-900/30"
                    }`}>
                      {timer.pomodoroState === "work" ? `集中フェーズ (${timer.workMinutes}分)` : `休憩フェーズ (${timer.breakMinutes}分)`}
                    </Badge>
                    {timer.pomodoroState === "break" && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center gap-2"
                      >
                        <p className="text-xs text-muted-foreground font-medium">🍌 バナナをあげて次の集中を強化！</p>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            {[0, 1, 2].map(i => (
                              <span key={i} className={`text-2xl transition-all ${i < bananaCount ? "opacity-100 scale-110" : "opacity-25"}`}>🍌</span>
                            ))}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-3 text-xs border-yellow-400 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                            onClick={addBanana}
                            disabled={bananaCount >= 3}
                            data-testid="button-add-banana"
                          >
                            {bananaCount >= 3 ? "満タン！" : "あげる"}
                          </Button>
                        </div>
                        {bananaCount > 0 && (
                          <p className="text-[10px] text-yellow-600 font-bold">
                            次のセッションの速度 ×{(1 + bananaCount * 0.5).toFixed(1)}
                          </p>
                        )}
                      </motion.div>
                    )}
                    {timer.pomodoroState === "work" && speedMultiplier > 1 && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700"
                      >
                        <span className="text-base">🍌</span>
                        <span className="text-xs font-bold text-yellow-700 dark:text-yellow-400">バナナブースト ×{speedMultiplier.toFixed(1)}</span>
                      </motion.div>
                    )}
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
                    {currentCostume.overlay && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-2xl z-10 select-none" role="img">
                        {currentCostume.overlay}
                      </span>
                    )}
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
                    <button
                      onClick={() => setShowCostumePicker(true)}
                      className="mt-1 flex items-center gap-0.5 text-[9px] text-muted-foreground hover:text-primary transition-colors"
                      data-testid="button-costume-picker"
                    >
                      <Shirt className="w-2.5 h-2.5" />
                      着替え
                    </button>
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

            <Card className={`p-3 border ${streak >= 7 ? "bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-900/30" : streak >= 3 ? "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700/30" : "bg-muted/30"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className={`w-3 h-3 ${streak >= 7 ? "text-orange-500" : streak >= 3 ? "text-yellow-500" : "text-muted-foreground"}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">連続記録</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`font-black font-mono text-sm ${streak >= 7 ? "text-orange-500" : streak >= 3 ? "text-yellow-500" : "text-foreground"}`}>
                    {streak}
                  </span>
                  <span className="text-[10px] text-muted-foreground">日</span>
                  {streak >= 3 && (
                    <span className="text-base ml-1">
                      {streak >= 7 ? "🔥" : "⭐"}
                    </span>
                  )}
                </div>
              </div>
              {streak >= 3 && (
                <p className="text-[9px] text-muted-foreground mt-1">
                  {streak >= 7 ? "🎁 ボーナス確率が大幅アップ中！" : "🎁 ボーナス確率がアップ中！"}
                </p>
              )}
              {streak === 0 && (
                <p className="text-[9px] text-muted-foreground mt-1">毎日ポモドーロを続けよう！</p>
              )}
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

      <Dialog open={showCostumePicker} onOpenChange={setShowCostumePicker}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shirt className="w-5 h-5" />
              コスチュームを選ぼう
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            {COSTUMES.map(costume => {
              const isUnlocked = unlockedCostumes.some(c => c.id === costume.id);
              const isSelected = selectedCostume === costume.id;
              return (
                <button
                  key={costume.id}
                  onClick={() => isUnlocked && handleSelectCostume(costume.id)}
                  disabled={!isUnlocked}
                  data-testid={`button-costume-${costume.id}`}
                  className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    isSelected
                      ? "border-primary bg-primary/10"
                      : isUnlocked
                        ? "border-border hover:border-primary/50 hover:bg-muted/50"
                        : "border-border/30 bg-muted/20 opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    {costume.overlay && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-lg z-10">{costume.overlay}</span>
                    )}
                    <span className="text-4xl">🐵</span>
                  </div>
                  <span className="text-[11px] font-bold">{costume.name}</span>
                  {!isUnlocked && costume.description && (
                    <span className="text-[9px] text-muted-foreground text-center leading-tight">{costume.description}</span>
                  )}
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 text-[9px] font-bold text-primary bg-primary/10 rounded px-1">ON</span>
                  )}
                  {!isUnlocked && (
                    <span className="absolute top-1.5 right-1.5 text-base">🔒</span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-muted-foreground text-center">ポモドーロ達成・連続記録・単語発見でアンロック！</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
