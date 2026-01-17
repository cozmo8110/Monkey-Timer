import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, RotateCw, Sparkles, Trophy, Gem, Medal, Award, Crown } from "lucide-react";
import { GIFT_BOX_WORD_COUNTS, type GiftBoxType } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const BOX_OPTIONS: { type: GiftBoxType; color: string; bgColor: string; icon: any; label: string }[] = [
  { type: "legendary", color: "text-purple-500", bgColor: "bg-purple-100 dark:bg-purple-900/30", icon: Crown, label: "レジェンダリー" },
  { type: "diamond", color: "text-cyan-500", bgColor: "bg-cyan-100 dark:bg-cyan-900/30", icon: Gem, label: "ダイヤモンド" },
  { type: "gold", color: "text-yellow-600", bgColor: "bg-yellow-100 dark:bg-yellow-900/30", icon: Trophy, label: "ゴールド" },
  { type: "silver", color: "text-gray-500", bgColor: "bg-gray-100 dark:bg-gray-800/30", icon: Medal, label: "シルバー" },
  { type: "bronze", color: "text-orange-500", bgColor: "bg-orange-100 dark:bg-orange-900/30", icon: Award, label: "ブロンズ" },
];

export default function Roulette({
  tickets,
  specialTickets = 0,
  useTicket
}: {
  tickets: number;
  specialTickets?: number;
  useTicket: (isSpecial: boolean, forcedType: GiftBoxType, bulk?: boolean) => void;
}) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [activeTicketType, setActiveTicketType] = useState<"normal" | "special">("normal");
  const [isBulk, setIsBulk] = useState(false);
  const [rotation, setRotation] = useState(0);
  const { toast } = useToast();
  const wheelRef = useRef<HTMLDivElement>(null);

  const handleSpin = (isSpecial: boolean = false, bulk: boolean = false) => {
    const currentTickets = isSpecial ? specialTickets : tickets;
    if (currentTickets <= 0 || isSpinning) return;

    setIsSpinning(true);
    setActiveTicketType(isSpecial ? "special" : "normal");
    setIsBulk(bulk);
    
    const targetIdx = Math.floor(Math.random() * BOX_OPTIONS.length);
    const spins = 5 + Math.floor(Math.random() * 3);
    const segmentCenter = targetIdx * 72 + 36;
    
    const currentModulo = rotation % 360;
    const targetModulo = (360 - segmentCenter) % 360;
    const extraToTarget = (targetModulo - currentModulo + 360) % 360;
    
    const newRotation = rotation + (spins * 360) + extraToTarget;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const finalRotation = newRotation;
      const pointerAngle = (360 - (finalRotation % 360)) % 360;
      const winnerIdx = Math.floor(pointerAngle / 72);
      const winner = BOX_OPTIONS[winnerIdx % BOX_OPTIONS.length];
      
      useTicket(isSpecial, winner.type, bulk);
    }, 5000);
  };

  return (
    <div className="p-6 h-full flex flex-col items-center justify-center gap-6 overflow-y-auto bg-background" data-testid="roulette-page">
      <div className="text-center shrink-0">
        <h1 className="text-2xl font-black tracking-tight mb-1">
          ルーレット
        </h1>
        <p className="text-muted-foreground text-xs">
          チケットを使って運試し！「全部使う」で一括開封も可能！
        </p>
      </div>

      <div className="relative w-64 h-64 md:w-80 md:h-80 shrink-0">
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-6 h-8 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-primary drop-shadow-md" />
        </div>

        <motion.div
          ref={wheelRef}
          className="w-full h-full rounded-full border-4 border-muted bg-background shadow-xl overflow-hidden relative"
          animate={{ rotate: rotation }}
          transition={{ duration: 5, ease: [0.15, 0, 0.1, 1] }}
        >
          <div 
            className="absolute inset-0"
            style={{
              background: `conic-gradient(
                rgb(107 33 168 / 0.15) 0deg 72deg,
                rgb(22 78 99 / 0.15) 72deg 144deg,
                rgb(113 63 18 / 0.15) 144deg 216deg,
                rgb(31 41 55 / 0.15) 216deg 288deg,
                rgb(124 45 18 / 0.15) 288deg 360deg
              )`
            }}
          />

          {[0, 72, 144, 216, 288].map(deg => (
            <div
              key={deg}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-full bg-border/20 origin-center"
              style={{ transform: `rotate(${deg}deg)` }}
            />
          ))}

          {BOX_OPTIONS.map((opt, i) => {
            const angle = 360 / BOX_OPTIONS.length;
            const rotate = i * angle + (angle / 2);
            return (
              <div
                key={`${opt.type}-content`}
                className="absolute inset-0 origin-center"
                style={{ transform: `rotate(${rotate}deg)` }}
              >
                <div className="absolute top-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                  <opt.icon className={`w-6 h-6 ${opt.color}`} />
                  <span className={`text-[10px] font-bold tracking-wider ${opt.color}`}>{opt.label}</span>
                </div>
              </div>
            );
          })}
        </motion.div>

        <div className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-background border-2 border-muted shadow-lg flex items-center justify-center z-10">
          <Sparkles className="w-5 h-5 text-primary/50" />
        </div>
      </div>

      <div className="w-full max-w-[320px] flex flex-col items-center gap-4 shrink-0">
        <div className="flex items-center justify-center gap-3 w-full">
          <div className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-muted/50 border border-border">
            <Ticket className="w-4 h-4 text-primary" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-muted-foreground uppercase leading-none">通常</span>
              <span className="text-xs font-black">{tickets}枚</span>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <Ticket className="w-4 h-4 text-purple-500" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-purple-500 uppercase leading-none">スペシャル</span>
              <span className="text-xs font-black">{specialTickets}枚</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              disabled={tickets <= 0 || isSpinning}
              onClick={() => handleSpin(false, false)}
              className="rounded-xl font-bold shadow-md transition-all text-[10px] h-9"
              data-testid="button-spin-roulette"
            >
              {isSpinning && activeTicketType === "normal" && !isBulk ? "抽選中..." : "通常1枚"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={tickets <= 0 || isSpinning}
              onClick={() => handleSpin(false, true)}
              className="rounded-xl font-bold shadow-md transition-all text-[10px] h-9"
              data-testid="button-spin-roulette-bulk"
            >
              全部使う({tickets})
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={specialTickets <= 0 || isSpinning}
              onClick={() => handleSpin(true, false)}
              className="rounded-xl font-bold shadow-md transition-all border-purple-500/50 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 text-[10px] h-9 gap-1"
              data-testid="button-spin-special-roulette"
            >
              <Sparkles className="w-3 h-3" />
              SP 1枚
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={specialTickets <= 0 || isSpinning}
              onClick={() => handleSpin(true, true)}
              className="rounded-xl font-bold shadow-md transition-all border-purple-500/50 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 text-[10px] h-9 gap-1"
              data-testid="button-spin-special-roulette-bulk"
            >
              <Sparkles className="w-3 h-3" />
              全部使う({specialTickets})
            </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-4 opacity-40 grayscale hover:grayscale-0 transition-all shrink-0">
        {BOX_OPTIONS.map(opt => (
          <div key={opt.type} className="flex flex-col items-center gap-1">
            <opt.icon className={`w-3 h-3 ${opt.color}`} />
            <span className="text-[8px] font-bold">20%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
