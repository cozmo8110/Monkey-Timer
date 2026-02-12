import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { Zap, Timer, TrendingUp, History, Globe, Sparkles, HelpCircle, Pickaxe, Play, Pause, RotateCcw, BookOpen, ShoppingBag, Target, Coins, Award, Check, Lock, Gauge, Keyboard, Gem, Brain, Banana, ZapIcon, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { UPGRADES, MISSIONS } from "@/hooks/use-mining-game";

interface MiningProps {
  mining: ReturnType<typeof import("@/hooks/use-mining-game").useMiningGame>;
}

export default function Mining({ mining }: MiningProps) {
  const [activeTab, setActiveTab] = useState("mining");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="p-2 rounded-full bg-amber-500/20" data-testid="icon-mining-header">
              <Pickaxe className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight" data-testid="app-title">
                モンキーマイニング
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive gap-1"
              onClick={mining.hardReset}
              data-testid="button-hard-reset"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">リセット</span>
            </Button>
            <div className="flex items-center gap-2 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/30">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-amber-600 dark:text-amber-400" data-testid="points-display">
                {mining.points.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/30">
              <Zap className="w-4 h-4 text-green-500" />
              <span className="font-bold text-green-600 dark:text-green-400">
                {Math.floor(mining.energy).toLocaleString()}
              </span>
            </div>
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-1" data-testid="link-timer">
                <Timer className="w-4 h-4" />
                <span className="hidden sm:inline">タイマー</span>
              </Button>
            </Link>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <HelpCircle className="w-5 h-5 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4">
                <h4 className="font-bold text-sm border-b pb-1 mb-2">⛏️ モンキーマイニングの遊び方</h4>
                <div className="text-xs space-y-2 text-muted-foreground leading-relaxed">
                  <p><span className="font-bold text-foreground">採掘:</span> 猿がランダムに文字を打ち、単語を発見するとポイントを獲得します。</p>
                  <p><span className="font-bold text-foreground">エナジー:</span> 文字を打つごとにエナジーを消費します。バナナで回復可能です。</p>
                  <p><span className="font-bold text-foreground">ショップ:</span> 貯めたポイントで採掘速度や運、倍率をアップグレードできます。</p>
                </div>
              </PopoverContent>
            </Popover>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6" data-testid="main-content">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="mining" className="gap-2" data-testid="tab-mining">
              <Pickaxe className="w-4 h-4" />
              採掘
            </TabsTrigger>
            <TabsTrigger value="shop" className="gap-2" data-testid="tab-shop">
              <ShoppingBag className="w-4 h-4" />
              ショップ
            </TabsTrigger>
            <TabsTrigger value="missions" className="gap-2" data-testid="tab-missions">
              <Target className="w-4 h-4" />
              ミッション
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mining" className="space-y-6">
            <Card className="p-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/30" data-testid="mining-control-card">
              <div className="flex flex-col items-center gap-5">
                <div className="relative mb-4 group">
                  <motion.div
                    animate={mining.isRunning ? {
                      scale: [1, 1.1, 1],
                      rotate: [0, -5, 5, -5, 0],
                      y: [0, -10, 0]
                    } : {}}
                    transition={{ duration: 0.2, repeat: Infinity }}
                    className="mb-4"
                  >
                    <span className="text-8xl select-none" role="img" aria-label="monkey">
                      {mining.isRunning ? "🐒" : "🐵"}
                    </span>
                  </motion.div>
                  
                  {/* Energy Gauge under the monkey */}
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 space-y-1">
                    <div className="flex justify-between text-[10px] font-bold px-1">
                      <span className="flex items-center gap-0.5"><Zap className="w-2.5 h-2.5 text-green-500" /></span>
                      <span className="text-green-600 dark:text-green-400">{Math.floor(mining.energy)}</span>
                    </div>
                    <Progress value={(mining.energy / mining.maxEnergy) * 100} className="h-1.5 bg-green-500/20" />
                  </div>

                  <AnimatePresence>
                    {mining.recentlyFound && (
                      <motion.div
                        initial={{ opacity: 0, y: 0, scale: 0.5 }}
                        animate={{ opacity: 1, y: -50, scale: 1.1 }}
                        exit={{ opacity: 0, y: -80 }}
                        className="absolute left-1/2 -translate-x-1/2 top-0 whitespace-nowrap"
                      >
                        <Badge variant="default" className="bg-green-500 text-white font-bold px-2 py-1">
                          {mining.recentlyFound.word} +{mining.recentlyFound.points}
                        </Badge>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <AnimatePresence>
                    {mining.newMissionComplete && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="absolute -right-20 top-0 whitespace-nowrap"
                      >
                        <Badge variant="default" className="bg-purple-500 text-white font-bold px-2 py-1 gap-1">
                          <Award className="w-3 h-3" />
                          ミッション完了!
                        </Badge>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="font-mono text-lg md:text-xl tracking-wider text-center min-h-[2.5rem] flex items-center bg-background/30 px-4 py-2 rounded border border-amber-500/20" data-testid="mining-current-text">
                  {mining.currentText || "---"}
                </div>

                <div className="flex gap-3">
                  {!mining.isRunning ? (
                    <Button size="lg" onClick={mining.start} className="gap-2" data-testid="button-start-mining">
                      <Play className="w-4 h-4" />
                      採掘開始
                    </Button>
                  ) : (
                    <Button size="lg" variant="outline" onClick={mining.pause} className="gap-2" data-testid="button-pause-mining">
                      <Pause className="w-4 h-4" />
                      一時停止
                    </Button>
                  )}
                  <Button size="icon" variant="ghost" onClick={mining.reset} data-testid="button-reset-mining">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 w-full text-center">
                  <div className="p-3 rounded-lg bg-background/50">
                    <div className="text-xl font-bold text-amber-500">{mining.miningSpeed}</div>
                    <div className="text-[10px] text-muted-foreground">文字/秒</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/50">
                    <div className="text-xl font-bold text-primary">{mining.currentSpeed}</div>
                    <div className="text-[10px] text-muted-foreground">最大速度</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/50">
                    <div className="text-xl font-bold text-green-500">{mining.wordsMinedSession.length}</div>
                    <div className="text-[10px] text-muted-foreground">今回発掘</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/50">
                    <div className="text-xl font-bold text-blue-500">{mining.allTimeFoundWordsCount}</div>
                    <div className="text-[10px] text-muted-foreground">累計単語</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/50 col-span-2 md:col-span-1">
                    <div className="text-xl font-bold text-purple-500">{mining.pointMultiplier.toFixed(1)}x</div>
                    <div className="text-[10px] text-muted-foreground">倍率</div>
                  </div>
                </div>

                {mining.autoMinerSpeed > 0 && !mining.isRunning && (
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-green-500 animate-pulse" />
                    オート採掘中: {mining.autoMinerSpeed}文字/秒
                  </div>
                )}

                <div className="w-full max-w-md space-y-1">
                  <p className="text-[10px] text-center text-muted-foreground italic">1文字打つごとに1エナジー消費します</p>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4" data-testid="session-words-card">
                <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  今回発掘した単語
                </h3>
                <ScrollArea className="h-32 rounded-md border border-border p-3 bg-muted/20">
                  <div className="flex flex-wrap gap-1.5" data-testid="session-words-content">
                    {mining.wordsMinedSession.length === 0 ? (
                      <span className="text-muted-foreground italic text-sm">まだ単語は見つかっていません</span>
                    ) : (
                      mining.wordsMinedSession.slice(0, 30).map((word: string, i: number) => (
                        <Badge key={`${i}-${word}`} variant="outline" className="bg-background text-xs">
                          {word}
                        </Badge>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </Card>

              <Card className="p-4" data-testid="recent-discoveries-card">
                <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  全期間の発見
                </h3>
                <ScrollArea className="h-32 rounded-md border border-border p-3 bg-muted/20">
                  <div className="flex flex-wrap gap-1.5" data-testid="all-time-words-content">
                    {mining.allTimeFoundWords.length === 0 ? (
                      <span className="text-muted-foreground italic text-sm">まだ単語は見つかっていません</span>
                    ) : (
                      mining.allTimeFoundWords.slice(-30).reverse().map((word: string, i: number) => (
                        <Badge key={`${i}-${word}`} variant="secondary" className="text-xs">
                          {word}
                        </Badge>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </Card>
            </div>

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
                    const foundCount = mining.allTimeFoundWords.filter(w => isPlus ? w.length >= 7 : w.length === len).length;
                    const totalCount = mining.totalDictionaryCount ? Math.floor(mining.totalDictionaryCount / 6) : 0; 
                    const percentage = totalCount > 0 ? (foundCount / totalCount) * 100 : 0;

                    return (
                      <div key={len.toString()} className="space-y-1">
                        <div className="flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                          <span>{len}文字</span>
                          <span>{foundCount}</span>
                        </div>
                        <Progress value={Math.min(percentage, 100)} className="h-1" />
                        <div className="text-[10px] text-right text-muted-foreground/70">
                          {foundCount.toLocaleString()}単語
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shop" className="space-y-4">
            <Card className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="w-8 h-8 text-purple-500" />
                  <div>
                    <h2 className="text-lg font-bold">アップグレードショップ</h2>
                    <p className="text-sm text-muted-foreground">ポイントを使って採掘を強化しよう</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-amber-500/20 px-4 py-2 rounded-full">
                  <Coins className="w-5 h-5 text-amber-500" />
                  <span className="font-bold text-xl text-amber-600 dark:text-amber-400">
                    {mining.points.toLocaleString()}
                  </span>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4 border-green-500/30 hover-elevate cursor-pointer bg-gradient-to-br from-green-500/5 to-emerald-500/5" onClick={() => mining.points >= 1000 && mining.restoreEnergy(200)}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="p-3 rounded-xl bg-green-500/10">
                      <Banana className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold">特製バナナ</h3>
                      <p className="text-sm text-muted-foreground">エナジーを200回復する</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" disabled={mining.points < 1000} className="gap-1 border-green-500/50 text-green-600">
                    <Coins className="w-3 h-3" />
                    1,000
                  </Button>
                </div>
              </Card>

              <Card className="p-4 border-emerald-500/30 hover-elevate cursor-pointer bg-gradient-to-br from-emerald-500/5 to-teal-500/5" onClick={() => mining.points >= 10000 && mining.restoreEnergy()}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="p-3 rounded-xl bg-emerald-500/10">
                      <ZapIcon className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-bold">完熟バナナの束</h3>
                      <p className="text-sm text-muted-foreground">エナジーを全回復する</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" disabled={mining.points < 10000} className="gap-1 border-emerald-500/50 text-emerald-600">
                    <Coins className="w-3 h-3" />
                    10,000
                  </Button>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {UPGRADES.map((upgrade) => {
                const currentLevel = mining.upgradeLevels[upgrade.id] || 0;
                const cost = mining.getUpgradeCost(upgrade.id);
                const canAfford = mining.canAffordUpgrade(upgrade.id);
                const isMaxLevel = currentLevel >= upgrade.maxLevel;

                return (
                  <Card key={upgrade.id} className={`p-4 transition-all ${canAfford && !isMaxLevel ? 'hover-elevate cursor-pointer border-green-500/50' : ''}`} data-testid={`upgrade-${upgrade.id}`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex gap-3">
                        <div className={`p-2 rounded-lg bg-muted flex items-center justify-center h-10 w-10`}>
                           {upgrade.id === 'speed' ? <Gauge className="w-5 h-5" /> :
                           upgrade.id === 'multiplier' ? <TrendingUp className="w-5 h-5" /> :
                           upgrade.id === 'autoMiner' ? <Zap className="w-5 h-5" /> :
                           upgrade.id === 'luck' ? <Sparkles className="w-5 h-5" /> :
                           upgrade.id === 'focus' ? <Brain className="w-5 h-5" /> :
                           upgrade.id === 'banana' ? <Banana className="w-5 h-5" /> :
                           <Target className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold flex items-center justify-between gap-2">
                            <span>{upgrade.name}</span>
                            <Badge variant="outline" className="text-xs shrink-0">
                              Lv.{currentLevel} / {upgrade.maxLevel}
                            </Badge>
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{upgrade.description}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-muted-foreground">現在の効果</div>
                        <div className="font-bold text-primary text-sm">{upgrade.effectDescription(currentLevel)}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <div className="text-[10px]">
                        {!isMaxLevel && (
                          <>
                            <span className="text-muted-foreground">次: </span>
                            <span className="font-medium text-green-600 dark:text-green-400">
                              {upgrade.effectDescription(currentLevel + 1)}
                            </span>
                          </>
                        )}
                      </div>
                      <Button
                        size="sm"
                        disabled={!canAfford || isMaxLevel}
                        onClick={() => mining.purchaseUpgrade(upgrade.id)}
                        className="h-8 gap-1"
                        data-testid={`button-buy-${upgrade.id}`}
                      >
                        {isMaxLevel ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <>
                            <Coins className="w-3 h-3" />
                            {cost.toLocaleString()}
                          </>
                        )}
                      </Button>
                    </div>
                    
                    <Progress value={(currentLevel / upgrade.maxLevel) * 100} className="h-1 mt-3" />
                  </Card>
                );
              })}
            </div>

            <Card className="p-4 bg-muted/30">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                ポイント獲得表
              </h3>
              <div className="grid grid-cols-4 md:grid-cols-9 gap-2 text-center text-sm">
                {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(len => (
                  <div key={len} className="p-2 rounded bg-background border border-border/50">
                    <div className="font-bold">{len}文字</div>
                    <div className="text-muted-foreground text-xs">
                      +{len === 2 ? 1 : len === 3 ? 3 : len === 4 ? 10 : len === 5 ? 25 : len === 6 ? 50 : len === 7 ? 100 : len === 8 ? 200 : len === 9 ? 400 : 800}pt
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="missions" className="space-y-4">
            <Card className="p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/30">
              <div className="flex items-center gap-3">
                <Target className="w-8 h-8 text-blue-500" />
                <div>
                  <h2 className="text-lg font-bold">ミッション</h2>
                  <p className="text-sm text-muted-foreground">
                    達成: {mining.completedMissions.length} / {MISSIONS.length}
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-3">
              {MISSIONS.map((mission) => {
                const isCompleted = mining.completedMissions.includes(mission.id);
                const progress = mining.missionProgress[mission.id] || 0;
                const percentage = Math.min((progress / mission.target) * 100, 100);

                return (
                  <Card key={mission.id} className={`p-4 ${isCompleted ? 'bg-primary/5 border-primary/20' : ''}`} data-testid={`mission-${mission.id}`}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${isCompleted ? 'bg-primary/20' : 'bg-muted'}`}>
                          {isCompleted ? <Check className="w-4 h-4 text-primary" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
                        </div>
                        <div>
                          <h3 className={`font-bold ${isCompleted ? 'text-primary' : ''}`}>
                            {mission.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">{mission.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-amber-500 font-bold justify-end">
                          <Coins className="w-3 h-3" />
                          {mission.reward}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {progress.toLocaleString()} / {mission.target.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    {!isCompleted && <Progress value={percentage} className="h-1 mt-3" />}
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
