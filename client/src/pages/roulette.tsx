import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, RotateCw, Sparkles, Trophy, Gem, Medal, Award, Crown } from "lucide-react";
import { GIFT_BOX_WORD_COUNTS, type GiftBoxType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const BOX_OPTIONS: { type: GiftBoxType; color: string; bgColor: string; icon: any; label: string }[] = [
  { type: "legendary", color: "text-purple-400", bgColor: "bg-purple-900/40", icon: Crown, label: "レジェンダリー" },
  { type: "diamond", color: "text-cyan-400", bgColor: "bg-cyan-900/40", icon: Gem, label: "ダイヤモンド" },
  { type: "gold", color: "text-yellow-400", bgColor: "bg-yellow-900/40", icon: Trophy, label: "ゴールド" },
  { type: "silver", color: "text-gray-300", bgColor: "bg-gray-800/40", icon: Medal, label: "シルバー" },
  { type: "bronze", color: "text-orange-400", bgColor: "bg-orange-900/40", icon: Award, label: "ブロンズ" },
];

export default function Roulette({
  tickets,
  useTicket
}: {
  tickets: number;
  useTicket: () => void;
}) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const { toast } = useToast();
  const wheelRef = useRef<HTMLDivElement>(null);

  const handleSpin = () => {
    if (tickets <= 0 || isSpinning) return;

    setIsSpinning(true);
    // Spin at least 5 times (1800 deg) + random extra
    const extraDegrees = Math.floor(Math.random() * 360);
    const newRotation = rotation + 1800 + extraDegrees;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      useTicket();
    }, 5000);
  };

  return (
    <div className="p-4 h-full flex flex-col items-center justify-center gap-4 md:gap-8 overflow-y-auto" data-testid="roulette-page">
      <div className="text-center space-y-2 shrink-0">
        <h1 className="text-2xl md:text-3xl font-black tracking-tighter flex items-center justify-center gap-2">
          <RotateCw className={`w-6 h-6 md:w-8 md:h-8 text-primary ${isSpinning ? "animate-spin" : ""}`} />
          モンキールーレット
        </h1>
        <p className="text-muted-foreground text-[10px] md:text-sm max-w-[280px] mx-auto">
          チケットを1枚使って、均等な確率で豪華ボックスをゲット！
        </p>
      </div>

      <div className="relative w-56 h-56 md:w-96 md:h-96 shrink-0">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 md:-translate-y-4 z-20 w-6 h-8 md:w-8 md:h-10 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[10px] md:border-l-[15px] border-l-transparent border-r-[10px] md:border-r-[15px] border-r-transparent border-t-[18px] md:border-t-[25px] border-t-primary drop-shadow-lg" />
        </div>

        {/* Wheel */}
        <motion.div
          ref={wheelRef}
          className="w-full h-full rounded-full border-4 md:border-8 border-primary/20 bg-background shadow-[0_0_50px_rgba(var(--primary),0.2)] overflow-hidden relative"
          animate={{ rotate: rotation }}
          transition={{ duration: 5, ease: [0.15, 0, 0.1, 1] }}
        >
          {BOX_OPTIONS.map((opt, i) => {
            const angle = 360 / BOX_OPTIONS.length;
            const rotate = i * angle;
            // Create a wedge shape for each segment
            const skew = 90 - angle;
            return (
              <div
                key={opt.type}
                className={`absolute top-0 right-0 w-1/2 h-1/2 origin-bottom-left ${opt.bgColor}`}
                style={{ 
                  transform: `rotate(${rotate}deg) skewY(${skew}deg)`,
                  border: "1px solid rgba(255,255,255,0.05)"
                }}
              />
            );
          })}
          {BOX_OPTIONS.map((opt, i) => {
            const angle = 360 / BOX_OPTIONS.length;
            const rotate = i * angle + (angle / 2);
            return (
              <div
                key={`${opt.type}-content`}
                className="absolute inset-0 origin-center"
                style={{ transform: `rotate(${rotate}deg)` }}
              >
                <div className="absolute top-6 md:top-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 md:gap-2">
                  <opt.icon className={`w-5 h-5 md:w-8 md:h-8 ${opt.color} drop-shadow-md`} />
                  <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-tighter whitespace-nowrap text-white drop-shadow-md">{opt.label}</span>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Center hub */}
        <div className="absolute inset-0 m-auto w-10 h-10 md:w-16 md:h-16 rounded-full bg-background border-2 md:border-4 border-primary shadow-inner flex items-center justify-center z-10">
          <Sparkles className="w-4 h-4 md:w-6 md:h-6 text-primary animate-pulse" />
        </div>
      </div>

      <Card className="w-full max-w-[280px] md:max-w-xs bg-primary/5 border-primary/20 shrink-0">
        <CardContent className="p-3 md:p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4 md:w-6 md:h-6 text-primary" />
            </div>
            <div className="shrink-0">
              <div className="text-[8px] md:text-[10px] font-bold text-muted-foreground uppercase">所持</div>
              <div className="text-lg md:text-xl font-black leading-none">{tickets}枚</div>
            </div>
          </div>
          <Button
            size="sm"
            disabled={tickets <= 0 || isSpinning}
            onClick={handleSpin}
            className="rounded-full px-6 md:px-8 h-8 md:h-10 font-bold shadow-lg hover:shadow-primary/20 transition-all text-xs md:text-sm"
            data-testid="button-spin-roulette"
          >
            回す
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-5 gap-1 md:gap-2 w-full max-w-[280px] md:max-w-md shrink-0 mb-2">
        {BOX_OPTIONS.map(opt => (
          <div key={opt.type} className="flex flex-col items-center gap-0.5 opacity-50">
            <opt.icon className={`w-3 h-3 md:w-4 md:h-4 ${opt.color}`} />
            <span className="text-[7px] md:text-[8px] font-bold">20%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
