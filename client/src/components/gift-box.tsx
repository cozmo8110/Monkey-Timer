import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Gem, Medal, Award, Trophy, X, Sparkles, Crown, Ticket } from "lucide-react";
import type { GiftBoxType } from "@shared/schema";

const BOX_CONFIG: Record<GiftBoxType, { 
  icon: typeof Gem; 
  color: string; 
  bgColor: string; 
  borderColor: string;
  label: string;
  labelJa: string;
}> = {
  legendary: { 
    icon: Crown, 
    color: "text-purple-400", 
    bgColor: "bg-gradient-to-br from-purple-600/30 to-fuchsia-600/30",
    borderColor: "border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]",
    label: "Legendary",
    labelJa: "レジェンダリー"
  },
  diamond: { 
    icon: Gem, 
    color: "text-cyan-400", 
    bgColor: "bg-gradient-to-br from-cyan-500/20 to-blue-500/20",
    borderColor: "border-cyan-400/50",
    label: "Diamond",
    labelJa: "ダイヤモンド"
  },
  gold: { 
    icon: Trophy, 
    color: "text-yellow-400", 
    bgColor: "bg-gradient-to-br from-yellow-500/20 to-amber-500/20",
    borderColor: "border-yellow-400/50",
    label: "Gold",
    labelJa: "ゴールド"
  },
  silver: { 
    icon: Medal, 
    color: "text-gray-300", 
    bgColor: "bg-gradient-to-br from-gray-400/20 to-slate-400/20",
    borderColor: "border-gray-300/50",
    label: "Silver",
    labelJa: "シルバー"
  },
  bronze: { 
    icon: Award, 
    color: "text-orange-400", 
    bgColor: "bg-gradient-to-br from-orange-500/20 to-amber-700/20",
    borderColor: "border-orange-400/50",
    label: "Bronze",
    labelJa: "ブロンズ"
  },
};

interface GiftBoxProps {
  isVisible: boolean;
  boxType: GiftBoxType;
  words: string[];
  tickets?: number;
  isSpecialTicket?: boolean;
  onClose: () => void;
  onClaimWords: (words: string[], tickets: number, isSpecial?: boolean) => void;
}

export function GiftBox({ isVisible, boxType, words, tickets = 0, isSpecialTicket = false, onClose, onClaimWords }: GiftBoxProps) {
  const [isOpened, setIsOpened] = useState(false);
  const [showWords, setShowWords] = useState(false);

  const config = BOX_CONFIG[boxType];
  const Icon = config.icon;

  useEffect(() => {
    if (isVisible) {
      setIsOpened(false);
      setShowWords(false);
    }
  }, [isVisible]);

  const handleOpen = () => {
    // Play opening sound
    const audio = new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flick.ogg");
    audio.play().catch(e => console.warn("Gift box sound failed", e));
    
    setIsOpened(true);
    setTimeout(() => setShowWords(true), 500);
  };

  const handleClaim = () => {
    onClaimWords(words, tickets, isSpecialTicket);
    onClose();
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        data-testid="gift-box-overlay"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", damping: 20 }}
        >
          <Card className={`relative p-6 max-w-md w-full ${config.bgColor} border-2 ${config.borderColor}`} data-testid="gift-box-card">
            <button
              onClick={onClose}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-close-gift"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <Sparkles className={`w-5 h-5 ${config.color}`} />
                <h2 className="text-xl font-bold">ギフトボックス獲得！</h2>
                <Sparkles className={`w-5 h-5 ${config.color}`} />
              </div>

              <Badge variant="outline" className={`text-lg px-4 py-1 ${config.color} ${config.borderColor}`} data-testid="gift-box-type">
                {config.labelJa}ボックス
              </Badge>

              {!isOpened ? (
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="py-8"
                >
                  <div className={`w-32 h-32 mx-auto rounded-2xl ${config.bgColor} border-4 ${config.borderColor} flex items-center justify-center shadow-lg relative overflow-visible`}>
                    <Icon className={`w-16 h-16 ${config.color} relative z-10`} />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="py-4"
                >
                  <div className="text-sm text-muted-foreground mb-3">
                    {words.length}個の7文字以上の単語を獲得！
                    {tickets > 0 && (
                      <div className="flex flex-col items-center gap-1 mt-1 font-bold">
                        <div className={`flex items-center gap-1 ${isSpecialTicket ? "text-purple-500" : "text-primary"}`}>
                          <Ticket className="w-4 h-4" />
                          {isSpecialTicket ? "スペシャルチケット" : "ルーレットチケット"} × {tickets}
                        </div>
                        {isSpecialTicket && (
                          <div className="text-[10px] text-purple-400">報酬が10倍になります！</div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {showWords && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-h-48 overflow-y-auto rounded-lg border border-border bg-background/50 p-3"
                      data-testid="gift-words-list"
                    >
                      <div className="flex flex-wrap gap-2 justify-center">
                        {words.map((word, i) => (
                          <motion.div
                            key={word}
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                          >
                            <Badge variant="secondary" className="font-mono text-xs" data-testid={`gift-word-${word}`}>
                              {word}
                            </Badge>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              <div className="pt-2">
                {!isOpened ? (
                  <Button onClick={handleOpen} className="w-full" data-testid="button-open-gift">
                    <Gift className="w-4 h-4 mr-2" />
                    開封する
                  </Button>
                ) : (
                  <Button onClick={handleClaim} className="w-full" data-testid="button-claim-gift">
                    単語を獲得して閉じる
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
