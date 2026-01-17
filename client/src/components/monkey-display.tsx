import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Banana, PartyPopper, Eye, EyeOff, Keyboard } from "lucide-react";

interface MonkeyDisplayProps {
  currentAttempt: string;
  targetText: string;
  matchedLength: number;
  totalAttempts: number;
  longestMatch: number;
  isRunning: boolean;
  isCompleted: boolean;
}

export function MonkeyDisplay({
  currentAttempt,
  targetText,
  matchedLength,
  totalAttempts,
  longestMatch,
  isRunning,
  isCompleted,
}: MonkeyDisplayProps) {
  const renderTypingOutput = () => {
    if (!targetText) {
      return (
        <span className="text-muted-foreground">
          Enter text above and start the monkey...
        </span>
      );
    }

    return (
      <span className="font-mono text-lg md:text-xl leading-relaxed">
        {currentAttempt.split("").map((char, index) => {
          const isMatched = index < matchedLength;
          return (
            <motion.span
              key={`${index}-${char}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.05 }}
              className={isMatched ? "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-0.5 rounded" : "text-foreground"}
              data-testid={`char-${index}`}
            >
              {char}
            </motion.span>
          );
        })}
        {isRunning && (
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="inline-block w-0.5 h-5 bg-primary ml-0.5 align-middle"
          />
        )}
      </span>
    );
  };

  const renderMonkeyIcon = () => {
    if (isCompleted) {
      return (
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="p-3 rounded-full bg-primary/10"
        >
          <PartyPopper className="w-8 h-8 text-primary" />
        </motion.div>
      );
    }
    if (isRunning) {
      return (
        <motion.div
          animate={{ 
            y: [0, -3, 0],
            rotate: [0, -2, 2, 0]
          }}
          transition={{ 
            duration: 0.3, 
            repeat: Infinity,
            repeatDelay: 0.1
          }}
          className="p-3 rounded-full bg-primary/10"
        >
          <Keyboard className="w-8 h-8 text-primary" />
        </motion.div>
      );
    }
    return (
      <div className="p-3 rounded-full bg-muted">
        <Banana className="w-8 h-8 text-muted-foreground" />
      </div>
    );
  };

  return (
    <Card className="relative overflow-visible p-6 bg-card" data-testid="monkey-display">
      <div className="flex flex-wrap items-start gap-4 mb-4">
        <div data-testid="monkey-character">
          {renderMonkeyIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold mb-1" data-testid="text-monkey-title">猿のタイプライター</h3>
          <p className="text-sm text-muted-foreground" data-testid="text-monkey-status">
            {isCompleted 
              ? "信じられない！猿がやり遂げました！" 
              : isRunning 
                ? "猛烈にタイピング中..." 
                : "開始を待っています..."}
          </p>
        </div>
      </div>

      <div 
        className="min-h-[120px] p-4 rounded-lg bg-muted/50 border border-border font-mono relative"
        style={{
          backgroundImage: `repeating-linear-gradient(
            transparent,
            transparent 27px,
            hsl(var(--border) / 0.3) 27px,
            hsl(var(--border) / 0.3) 28px
          )`,
        }}
        data-testid="typing-output"
      >
        {renderTypingOutput()}
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        <Badge variant="secondary" data-testid="badge-attempts">
          試行回数: {totalAttempts.toLocaleString()} 回
        </Badge>
        <Badge variant="secondary" data-testid="badge-longest-match">
          最長一致: {longestMatch} 文字
        </Badge>
        <AnimatePresence>
          {matchedLength > 0 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <Badge className="bg-green-600 text-white" data-testid="badge-current-match">
                現在の一致: {matchedLength} 文字
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
