import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Brain, Coffee, Trophy, History as HistoryIcon } from "lucide-react";

interface HistoryProps {
  focusHistory: {
    type: "focus" | "break";
    duration: number;
    date: string;
    words: number;
    cycle: number;
  }[];
}

export default function HistoryPage({ focusHistory }: HistoryProps) {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-primary/10">
          <HistoryIcon className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">学習記録</h1>
          <p className="text-muted-foreground">ポモドーロサイクルの履歴を確認できます</p>
        </div>
      </div>

      <div className="grid gap-4">
        {focusHistory.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground italic">
            まだ記録はありません。集中タイムを開始しましょう！
          </Card>
        ) : (
          focusHistory.map((entry, i) => (
            <Card key={i} className="hover-elevate">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${entry.type === 'focus' ? 'bg-primary/10 text-primary' : 'bg-blue-500/10 text-blue-500'}`}>
                    {entry.type === 'focus' ? <Brain className="w-5 h-5" /> : <Coffee className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{entry.type === 'focus' ? '集中タイム' : '休憩タイム'}</span>
                      <Badge variant="outline">サイクル #{entry.cycle}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(entry.date).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="text-xl font-bold">{entry.duration}分</div>
                    <div className="text-[10px] text-muted-foreground uppercase">Duration</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center gap-1 text-xl font-bold justify-center">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      {entry.words}
                    </div>
                    <div className="text-[10px] text-muted-foreground uppercase">Words</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
