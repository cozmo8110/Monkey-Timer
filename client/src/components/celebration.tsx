import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RotateCcw, Share2, Trophy, Sparkles, Star } from "lucide-react";

interface CelebrationProps {
  isVisible: boolean;
  targetText: string;
  elapsedTime: string;
  totalAttempts: number;
  onReset: () => void;
}

function Confetti() {
  const confettiColors = [
    "bg-yellow-400",
    "bg-pink-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-purple-500",
    "bg-orange-500",
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {Array.from({ length: 50 }).map((_, i) => (
        <motion.div
          key={i}
          className={`absolute w-3 h-3 rounded-sm ${confettiColors[i % confettiColors.length]}`}
          initial={{
            x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 800),
            y: -20,
            rotate: 0,
            opacity: 1,
          }}
          animate={{
            y: (typeof window !== "undefined" ? window.innerHeight : 600) + 20,
            rotate: Math.random() * 720 - 360,
            opacity: 0,
          }}
          transition={{
            duration: Math.random() * 2 + 2,
            delay: Math.random() * 0.5,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

export function Celebration({
  isVisible,
  targetText,
  elapsedTime,
  totalAttempts,
  onReset,
}: CelebrationProps) {
  const handleShare = async () => {
    const shareText = `The monkey typed "${targetText}" in ${elapsedTime} after ${totalAttempts.toLocaleString()} attempts! Can you beat that? (Hint: You can't, it's pure luck!)`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Infinite Monkey Theorem Success!",
          text: shareText,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      await navigator.clipboard.writeText(shareText);
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          <Confetti />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 flex items-center justify-center p-4"
            data-testid="celebration-overlay"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
            >
              <Card className="p-8 max-w-md text-center" data-testid="celebration-card">
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0],
                  }}
                  transition={{ 
                    duration: 0.5,
                    repeat: Infinity,
                    repeatDelay: 1,
                  }}
                  className="flex justify-center gap-2 mb-4"
                >
                  <Sparkles className="w-10 h-10 text-yellow-500" />
                  <Trophy className="w-12 h-12 text-primary" />
                  <Star className="w-10 h-10 text-yellow-500" />
                </motion.div>
                
                <h2 className="text-2xl font-bold mb-2" data-testid="text-celebration-title">
                  Incredible!
                </h2>
                <p className="text-muted-foreground mb-4" data-testid="text-celebration-subtitle">
                  The monkey successfully typed:
                </p>
                
                <div className="bg-muted rounded-lg p-4 mb-4">
                  <p className="font-mono text-lg font-semibold break-all" data-testid="celebration-text">
                    "{targetText}"
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground" data-testid="label-time-taken">Time Taken</p>
                    <p className="font-mono font-bold text-lg" data-testid="celebration-time">
                      {elapsedTime}
                    </p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground" data-testid="label-total-attempts">Total Attempts</p>
                    <p className="font-mono font-bold text-lg" data-testid="celebration-attempts">
                      {totalAttempts.toLocaleString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button onClick={onReset} className="gap-2" data-testid="button-try-again">
                    <RotateCcw className="w-4 h-4" />
                    Try Again
                  </Button>
                  <Button variant="outline" onClick={handleShare} className="gap-2" data-testid="button-share">
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
