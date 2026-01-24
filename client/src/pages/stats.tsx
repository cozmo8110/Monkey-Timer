import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Calendar, 
  Clock, 
  Flame,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Save
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart
} from "recharts";
import { 
  format, 
  parseISO, 
  startOfDay, 
  startOfWeek, 
  startOfMonth,
  endOfWeek,
  endOfMonth,
  eachDayOfInterval,
  eachWeekOfInterval,
  subDays,
  subWeeks,
  subMonths,
  addDays,
  addWeeks,
  addMonths,
  isSameDay,
  isSameWeek,
  isSameMonth,
  differenceInDays
} from "date-fns";
import { ja } from "date-fns/locale";
import type { FocusSession } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

type ViewPeriod = "day" | "week" | "month";

interface DailyGoal {
  minutes: number;
  sessions: number;
}

export default function StatsPage() {
  const { toast } = useToast();
  const [history, setHistory] = useState<FocusSession[]>([]);
  const [viewPeriod, setViewPeriod] = useState<ViewPeriod>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dailyGoal, setDailyGoal] = useState<DailyGoal>(() => {
    const saved = localStorage.getItem("monkey_daily_goal");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { minutes: 120, sessions: 4 };
      }
    }
    return { minutes: 120, sessions: 4 };
  });
  const [editingGoal, setEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(dailyGoal);

  useEffect(() => {
    const saved = localStorage.getItem("monkey_focus_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse focus history");
      }
    }
  }, []);

  const saveGoal = () => {
    setDailyGoal(tempGoal);
    localStorage.setItem("monkey_daily_goal", JSON.stringify(tempGoal));
    setEditingGoal(false);
    toast({
      title: "目標を保存しました",
      description: `1日${tempGoal.minutes}分 / ${tempGoal.sessions}セッション`,
    });
  };

  const navigatePeriod = (direction: "prev" | "next") => {
    setCurrentDate(prev => {
      if (viewPeriod === "day") {
        return direction === "prev" ? subDays(prev, 7) : addDays(prev, 7);
      } else if (viewPeriod === "week") {
        return direction === "prev" ? subWeeks(prev, 4) : addWeeks(prev, 4);
      } else {
        return direction === "prev" ? subMonths(prev, 6) : addMonths(prev, 6);
      }
    });
  };

  const chartData = useMemo(() => {
    if (viewPeriod === "day") {
      const start = subDays(currentDate, 6);
      const days = eachDayOfInterval({ start, end: currentDate });
      
      return days.map(day => {
        const daySessions = history.filter(s => 
          isSameDay(parseISO(s.startTime), day)
        );
        const totalMinutes = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        
        return {
          date: format(day, "M/d", { locale: ja }),
          fullDate: format(day, "yyyy/MM/dd", { locale: ja }),
          minutes: totalMinutes,
          sessions: daySessions.length,
          goalProgress: Math.min(100, (totalMinutes / dailyGoal.minutes) * 100),
        };
      });
    } else if (viewPeriod === "week") {
      const start = startOfWeek(subWeeks(currentDate, 3), { weekStartsOn: 1 });
      const weeks = eachWeekOfInterval(
        { start, end: currentDate },
        { weekStartsOn: 1 }
      );
      
      return weeks.map(weekStart => {
        const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
        const weekSessions = history.filter(s => {
          const sessionDate = parseISO(s.startTime);
          return sessionDate >= weekStart && sessionDate <= weekEnd;
        });
        const totalMinutes = weekSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        
        return {
          date: `${format(weekStart, "M/d", { locale: ja })}~`,
          fullDate: `${format(weekStart, "M/d", { locale: ja })} - ${format(weekEnd, "M/d", { locale: ja })}`,
          minutes: totalMinutes,
          sessions: weekSessions.length,
          avgPerDay: Math.round(totalMinutes / 7),
        };
      });
    } else {
      const start = startOfMonth(subMonths(currentDate, 5));
      const months: Date[] = [];
      let current = start;
      while (current <= currentDate) {
        months.push(current);
        current = addMonths(current, 1);
      }
      
      return months.map(monthStart => {
        const monthEnd = endOfMonth(monthStart);
        const monthSessions = history.filter(s => {
          const sessionDate = parseISO(s.startTime);
          return sessionDate >= monthStart && sessionDate <= monthEnd;
        });
        const totalMinutes = monthSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        const daysInMonth = differenceInDays(monthEnd, monthStart) + 1;
        
        return {
          date: format(monthStart, "yyyy/M", { locale: ja }),
          fullDate: format(monthStart, "yyyy年M月", { locale: ja }),
          minutes: totalMinutes,
          sessions: monthSessions.length,
          avgPerDay: Math.round(totalMinutes / daysInMonth),
        };
      });
    }
  }, [history, viewPeriod, currentDate, dailyGoal]);

  const todayStats = useMemo(() => {
    const today = startOfDay(new Date());
    const todaySessions = history.filter(s => 
      isSameDay(parseISO(s.startTime), today)
    );
    const totalMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    
    return {
      minutes: totalMinutes,
      sessions: todaySessions.length,
      minutesProgress: Math.min(100, (totalMinutes / dailyGoal.minutes) * 100),
      sessionsProgress: Math.min(100, (todaySessions.length / dailyGoal.sessions) * 100),
    };
  }, [history, dailyGoal]);

  const streakData = useMemo(() => {
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    let checkDate = startOfDay(new Date());
    
    const uniqueDays = new Set<string>();
    history.forEach(s => {
      uniqueDays.add(format(parseISO(s.startTime), "yyyy-MM-dd"));
    });
    
    const sortedDays = Array.from(uniqueDays).sort().reverse();
    
    for (let i = 0; i < sortedDays.length; i++) {
      const day = parseISO(sortedDays[i]);
      const expectedDay = subDays(startOfDay(new Date()), i);
      
      if (isSameDay(day, expectedDay)) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    let prev: Date | null = null;
    sortedDays.reverse().forEach(dayStr => {
      const day = parseISO(dayStr);
      if (prev === null || differenceInDays(day, prev) === 1) {
        tempStreak++;
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
      prev = day;
    });
    
    return { currentStreak, bestStreak };
  }, [history]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground">{payload[0]?.payload?.fullDate}</p>
          <p className="text-sm text-muted-foreground">
            集中時間: <span className="font-bold text-primary">{payload[0]?.value}分</span>
          </p>
          <p className="text-sm text-muted-foreground">
            セッション: <span className="font-bold">{payload[0]?.payload?.sessions}回</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-4 h-screen flex flex-col gap-4 overflow-hidden" data-testid="stats-page">
      <div className="flex flex-col gap-1 shrink-0">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          統計ダッシュボード
        </h1>
        <p className="text-sm text-muted-foreground">集中時間の推移と目標達成状況</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 shrink-0">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-3 flex flex-col items-center justify-center">
            <Clock className="w-5 h-5 text-primary mb-1" />
            <div className="text-xl font-bold">{todayStats.minutes}分</div>
            <div className="text-xs text-muted-foreground">今日の集中</div>
            <Progress value={todayStats.minutesProgress} className="h-1 mt-2 w-full" />
          </CardContent>
        </Card>
        
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="p-3 flex flex-col items-center justify-center">
            <Trophy className="w-5 h-5 text-green-600 mb-1" />
            <div className="text-xl font-bold text-green-600">{todayStats.sessions}</div>
            <div className="text-xs text-muted-foreground">今日のセッション</div>
            <Progress value={todayStats.sessionsProgress} className="h-1 mt-2 w-full" />
          </CardContent>
        </Card>
        
        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="p-3 flex flex-col items-center justify-center">
            <Flame className="w-5 h-5 text-orange-600 mb-1" />
            <div className="text-xl font-bold text-orange-600">{streakData.currentStreak}日</div>
            <div className="text-xs text-muted-foreground">連続記録</div>
          </CardContent>
        </Card>
        
        <Card className="bg-purple-500/5 border-purple-500/20">
          <CardContent className="p-3 flex flex-col items-center justify-center">
            <TrendingUp className="w-5 h-5 text-purple-600 mb-1" />
            <div className="text-xl font-bold text-purple-600">{streakData.bestStreak}日</div>
            <div className="text-xs text-muted-foreground">最長連続</div>
          </CardContent>
        </Card>
      </div>

      <Card className="shrink-0">
        <CardHeader className="py-3 px-4 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              デイリー目標
            </CardTitle>
            {!editingGoal ? (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setTempGoal(dailyGoal);
                  setEditingGoal(true);
                }}
                data-testid="button-edit-goal"
              >
                編集
              </Button>
            ) : (
              <Button 
                size="sm" 
                onClick={saveGoal}
                data-testid="button-save-goal"
              >
                <Save className="w-4 h-4 mr-1" />
                保存
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {editingGoal ? (
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[120px]">
                <Label htmlFor="goal-minutes" className="text-xs">目標時間（分）</Label>
                <Input
                  id="goal-minutes"
                  type="number"
                  value={tempGoal.minutes}
                  onChange={(e) => setTempGoal(prev => ({ ...prev, minutes: parseInt(e.target.value) || 0 }))}
                  min={1}
                  className="mt-1"
                  data-testid="input-goal-minutes"
                />
              </div>
              <div className="flex-1 min-w-[120px]">
                <Label htmlFor="goal-sessions" className="text-xs">目標セッション数</Label>
                <Input
                  id="goal-sessions"
                  type="number"
                  value={tempGoal.sessions}
                  onChange={(e) => setTempGoal(prev => ({ ...prev, sessions: parseInt(e.target.value) || 0 }))}
                  min={1}
                  className="mt-1"
                  data-testid="input-goal-sessions"
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-around">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{dailyGoal.minutes}分</div>
                <div className="text-xs text-muted-foreground">目標時間</div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{dailyGoal.sessions}回</div>
                <div className="text-xs text-muted-foreground">目標セッション</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="flex-1 overflow-hidden flex flex-col min-h-0">
        <CardHeader className="py-3 px-4 border-b shrink-0">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              集中時間の推移
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigatePeriod("prev")}
                data-testid="button-prev-period"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Tabs value={viewPeriod} onValueChange={(v) => setViewPeriod(v as ViewPeriod)}>
                <TabsList className="h-8">
                  <TabsTrigger value="day" className="text-xs px-2" data-testid="tab-day">日</TabsTrigger>
                  <TabsTrigger value="week" className="text-xs px-2" data-testid="tab-week">週</TabsTrigger>
                  <TabsTrigger value="month" className="text-xs px-2" data-testid="tab-month">月</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigatePeriod("next")}
                data-testid="button-next-period"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-4 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={{ stroke: "hsl(var(--border))" }}
              />
              <YAxis 
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                unit="分"
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="minutes" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                fill="url(#colorMinutes)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
