import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Pickaxe, 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  Zap, 
  BookOpen,
  Timer
} from "lucide-react";
import { Link } from "wouter";

interface MiningProps {
  mining: any;
}

export default function Mining({ mining }: MiningProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="p-2 rounded-full bg-amber-500/20" data-testid="icon-mining-header">
              <Pickaxe className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight" data-testid="app-title">
                モンキーマイニング
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground" data-testid="text-subtitle">
                猿が単語を発掘中...
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-2" data-testid="link-timer">
                <Timer className="w-4 h-4" />
                タイマーモード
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
              猿が永遠にキーボードをたたき続けます。偶然生まれる英単語を発掘してコレクションを増やしましょう！
            </p>
          </div>

          <Card className="p-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/30" data-testid="mining-control-card">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <motion.div
                  animate={mining.isRunning ? { rotate: [0, -10, 10, -10, 0] } : {}}
                  transition={{ duration: 0.3, repeat: Infinity }}
                  className="p-6 rounded-full bg-amber-500/20"
                >
                  <Pickaxe className="w-16 h-16 text-amber-500" />
                </motion.div>
                <AnimatePresence>
                  {mining.recentlyFound && (
                    <motion.div
                      initial={{ opacity: 0, y: 0, scale: 0.5 }}
                      animate={{ opacity: 1, y: -60, scale: 1.2 }}
                      exit={{ opacity: 0, y: -100 }}
                      className="absolute left-1/2 -translate-x-1/2 top-0"
                    >
                      <Badge variant="default" className="bg-green-500 text-white font-bold text-lg px-3 py-1">
                        {mining.recentlyFound}
                      </Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="font-mono text-xl md:text-2xl tracking-wider text-center min-h-[3rem] flex items-center bg-background/30 px-4 py-2 rounded border border-amber-500/20 max-w-full overflow-hidden" data-testid="mining-current-text">
                {mining.currentText || "---"}
              </div>

              <div className="flex gap-4">
                {!mining.isRunning ? (
                  <Button size="lg" onClick={mining.start} className="gap-2" data-testid="button-start-mining">
                    <Play className="w-5 h-5" />
                    マイニング開始
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" onClick={mining.pause} className="gap-2" data-testid="button-pause-mining">
                    <Pause className="w-5 h-5" />
                    一時停止
                  </Button>
                )}
                <Button size="lg" variant="ghost" onClick={mining.reset} className="gap-2" data-testid="button-reset-mining">
                  <RotateCcw className="w-5 h-5" />
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full text-center">
                <div className="p-4 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-amber-500">{mining.miningSpeed}</div>
                  <div className="text-xs text-muted-foreground">発掘速度/秒</div>
                </div>
                <div className="p-4 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-primary">{mining.totalAttempts.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">総試行回数</div>
                </div>
                <div className="p-4 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-green-500">{mining.wordsMinedSession.length}</div>
                  <div className="text-xs text-muted-foreground">今回発掘</div>
                </div>
                <div className="p-4 rounded-lg bg-background/50">
                  <div className="text-2xl font-bold text-blue-500">{mining.allTimeFoundWordsCount}</div>
                  <div className="text-xs text-muted-foreground">累計単語数</div>
                </div>
              </div>
            </div>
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
                      単語図鑑
                      <Badge variant="outline" className="ml-2 font-mono">
                        {mining.allTimeFoundWordsCount} / {mining.totalDictionaryCount}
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
                    <span>{((mining.allTimeFoundWordsCount / (mining.totalDictionaryCount || 1)) * 100).toFixed(4)}%</span>
                  </div>
                  <Progress value={(mining.allTimeFoundWordsCount / (mining.totalDictionaryCount || 1)) * 100} className="h-2" />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                {[2, 3, 4, 5, 6, "7+"].map((len) => {
                  const isPlus = len === "7+";
                  const foundCount = mining.allTimeFoundWords.filter((w: string) => isPlus ? w.length >= 7 : w.length === len).length;
                  const totalCount = mining.dictionary.filter((w: string) => isPlus ? w.length >= 7 : w.length === (len as number)).length;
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
            <Card className="p-6" data-testid="session-words-card">
              <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                今回発掘した単語
              </h3>
              <ScrollArea className="h-48 rounded-md border border-border p-4 bg-muted/20">
                <div className="flex flex-wrap gap-2" data-testid="session-words-content">
                  {mining.wordsMinedSession.length === 0 ? (
                    <span className="text-muted-foreground italic">まだ単語は見つかっていません</span>
                  ) : (
                    mining.wordsMinedSession.map((word: string, i: number) => (
                      <motion.div
                        key={`${i}-${word}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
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

            <Card className="p-6" data-testid="recent-discoveries-card">
              <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                最近の発見 (全期間)
              </h3>
              <ScrollArea className="h-48 rounded-md border border-border p-4 bg-muted/20">
                <div className="flex flex-wrap gap-2" data-testid="all-time-words-content">
                  {mining.allTimeFoundWords.length === 0 ? (
                    <span className="text-muted-foreground italic">まだ単語は見つかっていません</span>
                  ) : (
                    mining.allTimeFoundWords.slice(-50).reverse().map((word: string, i: number) => (
                      <motion.div
                        key={`${i}-${word}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <Badge variant="secondary">
                          {word}
                        </Badge>
                      </motion.div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t border-border mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p data-testid="text-footer">
            猿がランダムにタイピングして単語を発掘します。どこまでコンプリートできるかな？
          </p>
        </div>
      </footer>
    </div>
  );
}
