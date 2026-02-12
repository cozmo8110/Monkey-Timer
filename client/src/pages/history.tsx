import { Clock, Calendar, History as HistoryIcon, TrendingUp, CheckCircle2, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import { format, parseISO, differenceInDays, startOfDay } from "date-fns";
import { ja } from "date-fns/locale";
import type { FocusSession } from "@shared/schema";

export default function FocusHistory() {
  const [history, setHistory] = useState<FocusSession[]>([]);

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

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    const todaySessions = history.filter(s => differenceInDays(today, startOfDay(parseISO(s.startTime))) === 0);
    const totalMinutes = history.reduce((acc, s) => acc + s.durationMinutes, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    return {
      totalSessions: history.length,
      todayCount: todaySessions.length,
      totalHours,
      avgPerDay: history.length > 0 ? (history.length / Math.max(1, differenceInDays(new Date(), parseISO(history[history.length - 1].startTime)) + 1)).toFixed(1) : 0
    };
  }, [history]);

  return (
    <div className="p-4 h-screen flex flex-col gap-4 overflow-hidden" data-testid="history-page">
      <div className="flex items-center justify-between shrink-0">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <HistoryIcon className="w-6 h-6 text-primary" />
            集中タイム記録
          </h1>
          <p className="text-sm text-muted-foreground">過去のポモドーロセッションの履歴です</p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4">
            <h4 className="font-bold text-sm border-b pb-1 mb-2">📜 記録について</h4>
            <div className="text-xs space-y-2 text-muted-foreground">
              <p>完了したポモドーロセッションの履歴を確認できます。</p>
              <p><span className="font-bold text-foreground">統計:</span> 合計集中時間や日々の平均セッション数などが表示されます。</p>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <Badge variant="outline" className="mb-2">合計セッション</Badge>
            <div className="text-2xl font-bold">{stats.totalSessions}</div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <Badge variant="outline" className="mb-2 border-green-500/30 text-green-600">今日の完了</Badge>
            <div className="text-2xl font-bold text-green-600">{stats.todayCount}</div>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <Badge variant="outline" className="mb-2 border-blue-500/30 text-blue-600">合計時間</Badge>
            <div className="text-2xl font-bold text-blue-600">{stats.totalHours}h</div>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <Badge variant="outline" className="mb-2 border-orange-500/30 text-orange-600">日平均</Badge>
            <div className="text-2xl font-bold text-orange-600">{stats.avgPerDay}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col">
        <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            最近のセッション
          </CardTitle>
        </CardHeader>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground italic">
                まだ記録がありません。ポモドーロを完了させてみましょう！
              </div>
            ) : (
              history.map((session) => (
                <div 
                  key={session.id} 
                  className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">ポモドーロ完了</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(parseISO(session.startTime), "yyyy/MM/dd HH:mm", { locale: ja })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono font-bold text-primary">+{session.durationMinutes} min</div>
                    <div className="text-[10px] text-muted-foreground">集中フェーズ成功</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </Card>
    </div>
  );
}
