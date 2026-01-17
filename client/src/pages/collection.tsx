import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Sparkles } from "lucide-react";

interface CollectionProps {
  allTimeFoundWords: string[];
  dictionarySize: number;
}

export default function CollectionPage({ allTimeFoundWords, dictionarySize }: CollectionProps) {
  const stats = [2, 3, 4, 5, 6, "7+"].map((len) => {
    const isPlus = len === "7+";
    const found = allTimeFoundWords.filter(w => isPlus ? w.length >= 7 : w.length === len);
    // Rough estimate for total words per length based on common distributions
    const estimates: Record<string, number> = {
      "2": 1000,
      "3": 5000,
      "4": 15000,
      "5": 30000,
      "6": 45000,
      "7+": 270000
    };
    const total = estimates[len.toString()] || 10000;
    return {
      len,
      found: found.length,
      total,
      percentage: (found.length / total) * 100
    };
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-primary/10">
          <BookOpen className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">総合図鑑</h1>
          <p className="text-muted-foreground">これまでに発見したすべての単語の統計</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">全体進捗</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-6">
              <div className="text-5xl font-bold text-primary mb-2">
                {allTimeFoundWords.length}
              </div>
              <div className="text-sm text-muted-foreground">発見済み単語数 / {dictionarySize.toLocaleString()}</div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>コンプリート率</span>
                <span>{((allTimeFoundWords.length / (dictionarySize || 1)) * 100).toFixed(4)}%</span>
              </div>
              <Progress value={(allTimeFoundWords.length / (dictionarySize || 1)) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">文字数別達成率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {stats.map((s) => (
                <div key={s.len.toString()} className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-bold">{s.len}文字の単語</span>
                    <span className="text-xs text-muted-foreground">{s.found.toLocaleString()} / {s.total.toLocaleString()}</span>
                  </div>
                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary bg-primary/10">
                          {s.percentage.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <Progress value={Math.min(s.percentage * 10, 100)} className="h-2" />
                    <p className="text-[10px] text-muted-foreground mt-1 text-right italic">推定達成度</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            単語リスト
          </CardTitle>
          <Badge variant="outline">{allTimeFoundWords.length} Words</Badge>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] w-full pr-4">
            <div className="flex flex-wrap gap-2">
              {allTimeFoundWords.slice().reverse().map((word, i) => (
                <Badge key={i} variant="secondary" className="hover-elevate cursor-default px-3 py-1">
                  {word}
                </Badge>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
