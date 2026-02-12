import { Trophy, Star, Flame, Clock, Zap, Target, Crown, Sparkles, Lock, Medal, Award, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import { 
  parseISO, 
  startOfDay, 
  differenceInDays,
  format
} from "date-fns";
import type { FocusSession } from "@shared/schema";
import { motion } from "framer-motion";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: typeof Trophy;
  iconColor: string;
  bgColor: string;
  requirement: number;
  type: "sessions" | "minutes" | "streak" | "words" | "level";
  tier: "bronze" | "silver" | "gold" | "platinum" | "diamond";
}

const ACHIEVEMENTS: Achievement[] = [
  { id: "first_session", title: "はじめの一歩", description: "最初のポモドーロを完了", icon: Star, iconColor: "text-yellow-500", bgColor: "bg-yellow-500/10", requirement: 1, type: "sessions", tier: "bronze" },
  { id: "sessions_10", title: "習慣の始まり", description: "10セッション完了", icon: Flame, iconColor: "text-orange-500", bgColor: "bg-orange-500/10", requirement: 10, type: "sessions", tier: "bronze" },
  { id: "sessions_50", title: "集中マスター", description: "50セッション完了", icon: Flame, iconColor: "text-orange-500", bgColor: "bg-orange-500/10", requirement: 50, type: "sessions", tier: "silver" },
  { id: "sessions_100", title: "ポモドーロ達人", description: "100セッション完了", icon: Flame, iconColor: "text-orange-500", bgColor: "bg-orange-500/10", requirement: 100, type: "sessions", tier: "gold" },
  { id: "sessions_500", title: "集中の神", description: "500セッション完了", icon: Crown, iconColor: "text-amber-500", bgColor: "bg-amber-500/10", requirement: 500, type: "sessions", tier: "diamond" },
  
  { id: "minutes_60", title: "1時間達成", description: "累計1時間集中", icon: Clock, iconColor: "text-blue-500", bgColor: "bg-blue-500/10", requirement: 60, type: "minutes", tier: "bronze" },
  { id: "minutes_300", title: "5時間達成", description: "累計5時間集中", icon: Clock, iconColor: "text-blue-500", bgColor: "bg-blue-500/10", requirement: 300, type: "minutes", tier: "silver" },
  { id: "minutes_600", title: "10時間達成", description: "累計10時間集中", icon: Clock, iconColor: "text-blue-500", bgColor: "bg-blue-500/10", requirement: 600, type: "minutes", tier: "gold" },
  { id: "minutes_3000", title: "50時間達成", description: "累計50時間集中", icon: Zap, iconColor: "text-purple-500", bgColor: "bg-purple-500/10", requirement: 3000, type: "minutes", tier: "platinum" },
  { id: "minutes_6000", title: "100時間達成", description: "累計100時間集中", icon: Crown, iconColor: "text-amber-500", bgColor: "bg-amber-500/10", requirement: 6000, type: "minutes", tier: "diamond" },
  
  { id: "streak_3", title: "3日連続", description: "3日連続で集中", icon: Target, iconColor: "text-green-500", bgColor: "bg-green-500/10", requirement: 3, type: "streak", tier: "bronze" },
  { id: "streak_7", title: "1週間連続", description: "7日連続で集中", icon: Target, iconColor: "text-green-500", bgColor: "bg-green-500/10", requirement: 7, type: "streak", tier: "silver" },
  { id: "streak_14", title: "2週間連続", description: "14日連続で集中", icon: Target, iconColor: "text-green-500", bgColor: "bg-green-500/10", requirement: 14, type: "streak", tier: "gold" },
  { id: "streak_30", title: "1ヶ月連続", description: "30日連続で集中", icon: Medal, iconColor: "text-rose-500", bgColor: "bg-rose-500/10", requirement: 30, type: "streak", tier: "platinum" },
  { id: "streak_100", title: "100日連続", description: "100日連続で集中", icon: Crown, iconColor: "text-amber-500", bgColor: "bg-amber-500/10", requirement: 100, type: "streak", tier: "diamond" },
  
  { id: "words_10", title: "単語収集家", description: "10単語発見", icon: Sparkles, iconColor: "text-cyan-500", bgColor: "bg-cyan-500/10", requirement: 10, type: "words", tier: "bronze" },
  { id: "words_50", title: "語彙マスター", description: "50単語発見", icon: Sparkles, iconColor: "text-cyan-500", bgColor: "bg-cyan-500/10", requirement: 50, type: "words", tier: "silver" },
  { id: "words_100", title: "辞書博士", description: "100単語発見", icon: Award, iconColor: "text-indigo-500", bgColor: "bg-indigo-500/10", requirement: 100, type: "words", tier: "gold" },
  { id: "words_500", title: "言語の達人", description: "500単語発見", icon: Crown, iconColor: "text-amber-500", bgColor: "bg-amber-500/10", requirement: 500, type: "words", tier: "diamond" },
];

const TIER_COLORS = {
  bronze: { bg: "bg-amber-700/20", border: "border-amber-700/30", text: "text-amber-700" },
  silver: { bg: "bg-slate-400/20", border: "border-slate-400/30", text: "text-slate-400" },
  gold: { bg: "bg-yellow-500/20", border: "border-yellow-500/30", text: "text-yellow-500" },
  platinum: { bg: "bg-cyan-400/20", border: "border-cyan-400/30", text: "text-cyan-400" },
  diamond: { bg: "bg-violet-400/20", border: "border-violet-400/30", text: "text-violet-400" },
};

const TIER_NAMES = {
  bronze: "ブロンズ",
  silver: "シルバー",
  gold: "ゴールド",
  platinum: "プラチナ",
  diamond: "ダイヤモンド",
};

function calculateLevel(totalMinutes: number): { level: number; currentXP: number; requiredXP: number; progress: number } {
  const xpPerMinute = 10;
  const totalXP = totalMinutes * xpPerMinute;
  
  let level = 1;
  let xpForNextLevel = 100;
  let accumulatedXP = 0;
  
  while (accumulatedXP + xpForNextLevel <= totalXP) {
    accumulatedXP += xpForNextLevel;
    level++;
    xpForNextLevel = Math.floor(100 * Math.pow(1.2, level - 1));
  }
  
  const currentXP = totalXP - accumulatedXP;
  const progress = (currentXP / xpForNextLevel) * 100;
  
  return { level, currentXP, requiredXP: xpForNextLevel, progress };
}

export default function AchievementsPage() {
  const [history, setHistory] = useState<FocusSession[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem("monkey_focus_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse focus history");
      }
    }
    
    const savedWords = localStorage.getItem("monkey_found_words");
    if (savedWords) {
      try {
        setFoundWords(JSON.parse(savedWords));
      } catch (e) {
        console.error("Failed to parse found words");
      }
    }
  }, []);

  const stats = useMemo(() => {
    const totalSessions = history.length;
    const totalMinutes = history.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalWords = foundWords.length;
    
    let bestStreak = 0;
    let tempStreak = 0;
    const uniqueDays = new Set<string>();
    history.forEach(s => {
      uniqueDays.add(format(parseISO(s.startTime), "yyyy-MM-dd"));
    });
    
    const sortedDays = Array.from(uniqueDays).sort();
    let prev: Date | null = null;
    
    sortedDays.forEach(dayStr => {
      const day = parseISO(dayStr);
      if (prev === null || differenceInDays(day, prev) === 1) {
        tempStreak++;
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
      prev = day;
    });
    
    return { totalSessions, totalMinutes, totalWords, bestStreak };
  }, [history, foundWords]);

  const levelData = useMemo(() => calculateLevel(stats.totalMinutes), [stats.totalMinutes]);

  const achievementStatus = useMemo(() => {
    return ACHIEVEMENTS.map(achievement => {
      let current = 0;
      switch (achievement.type) {
        case "sessions":
          current = stats.totalSessions;
          break;
        case "minutes":
          current = stats.totalMinutes;
          break;
        case "streak":
          current = stats.bestStreak;
          break;
        case "words":
          current = stats.totalWords;
          break;
        case "level":
          current = levelData.level;
          break;
      }
      
      const unlocked = current >= achievement.requirement;
      const progress = Math.min(100, (current / achievement.requirement) * 100);
      
      return { ...achievement, current, unlocked, progress };
    });
  }, [stats, levelData]);

  const unlockedCount = achievementStatus.filter(a => a.unlocked).length;
  const totalCount = achievementStatus.length;

  return (
    <div className="p-4 h-screen flex flex-col gap-4 overflow-hidden" data-testid="achievements-page">
      <div className="flex items-center justify-between mb-1 shrink-0">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="w-6 h-6 text-primary" />
            実績
          </h1>
          <p className="text-sm text-muted-foreground">
            {unlockedCount}/{totalCount} 解除済み
          </p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4">
            <h4 className="font-bold text-sm border-b pb-1 mb-2">🏆 実績について</h4>
            <div className="text-xs space-y-2 text-muted-foreground">
              <p>アプリでの活動に応じて様々な称号を獲得できます。</p>
              <p><span className="font-bold text-foreground">レベル:</span> 集中した時間（XP）に応じてレベルが上がります。</p>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <Card className="shrink-0">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">
                  {levelData.level}
                </span>
              </div>
              <Badge className="absolute -bottom-1 -right-1 bg-primary text-xs">
                Lv
              </Badge>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">レベル {levelData.level}</span>
                <span className="text-xs text-muted-foreground">
                  {levelData.currentXP} / {levelData.requiredXP} XP
                </span>
              </div>
              <Progress value={levelData.progress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                次のレベルまであと {levelData.requiredXP - levelData.currentXP} XP
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-4 gap-2 shrink-0">
        <Card className="bg-amber-700/10 border-amber-700/20">
          <CardContent className="p-2 text-center">
            <div className="text-lg font-bold text-amber-700">
              {achievementStatus.filter(a => a.unlocked && a.tier === "bronze").length}
            </div>
            <div className="text-[10px] text-muted-foreground">ブロンズ</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-400/10 border-slate-400/20">
          <CardContent className="p-2 text-center">
            <div className="text-lg font-bold text-slate-400">
              {achievementStatus.filter(a => a.unlocked && a.tier === "silver").length}
            </div>
            <div className="text-[10px] text-muted-foreground">シルバー</div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/10 border-yellow-500/20">
          <CardContent className="p-2 text-center">
            <div className="text-lg font-bold text-yellow-500">
              {achievementStatus.filter(a => a.unlocked && a.tier === "gold").length}
            </div>
            <div className="text-[10px] text-muted-foreground">ゴールド</div>
          </CardContent>
        </Card>
        <Card className="bg-violet-400/10 border-violet-400/20">
          <CardContent className="p-2 text-center">
            <div className="text-lg font-bold text-violet-400">
              {achievementStatus.filter(a => a.unlocked && (a.tier === "platinum" || a.tier === "diamond")).length}
            </div>
            <div className="text-[10px] text-muted-foreground">レア</div>
          </CardContent>
        </Card>
      </div>

      <ScrollArea className="flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-4">
          {achievementStatus.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card 
                className={`transition-all ${
                  achievement.unlocked 
                    ? `${TIER_COLORS[achievement.tier].bg} ${TIER_COLORS[achievement.tier].border}` 
                    : "opacity-60"
                }`}
                data-testid={`achievement-${achievement.id}`}
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <div className={`p-2 rounded-full ${achievement.bgColor} relative`}>
                    <achievement.icon className={`w-5 h-5 ${achievement.iconColor}`} />
                    {!achievement.unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full">
                        <Lock className="w-3 h-3 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">{achievement.title}</span>
                      <Badge 
                        variant="outline" 
                        className={`text-[10px] px-1 py-0 ${TIER_COLORS[achievement.tier].text} ${TIER_COLORS[achievement.tier].border}`}
                      >
                        {TIER_NAMES[achievement.tier]}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{achievement.description}</p>
                    {!achievement.unlocked && (
                      <div className="mt-1">
                        <Progress value={achievement.progress} className="h-1" />
                        <span className="text-[10px] text-muted-foreground">
                          {achievement.current} / {achievement.requirement}
                        </span>
                      </div>
                    )}
                  </div>
                  {achievement.unlocked && (
                    <Trophy className={`w-4 h-4 ${TIER_COLORS[achievement.tier].text}`} />
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
