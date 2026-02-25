import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw } from "lucide-react";

interface TimerDisplayProps {
  formattedTime: string;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  disabled?: boolean;
  isBreak?: boolean;
}

export function TimerDisplay({
  formattedTime,
  isRunning,
  onStart,
  onPause,
  onReset,
  disabled = false,
  isBreak = false,
}: TimerDisplayProps) {
  return (
    <div className="text-center space-y-2" data-testid="timer-display">
      <motion.div
        key={formattedTime}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`font-mono text-8xl md:text-[12rem] font-black tracking-tighter tabular-nums leading-none ${
          isBreak ? "text-cyan-400 dark:text-cyan-400" : "text-primary"
        }`}
        data-testid="timer-value"
      >
        {formattedTime}
      </motion.div>
      <div className="flex justify-center items-center gap-4 pt-2">
        {!isRunning ? (
          <Button
            onClick={onStart}
            disabled={disabled}
            size="lg"
            className="h-16 px-8 text-xl rounded-full gap-3 shadow-lg hover:scale-105 transition-transform"
            data-testid="button-start"
          >
            <Play className="w-6 h-6 fill-current" />
            開始
          </Button>
        ) : (
          <Button
            onClick={onPause}
            variant="secondary"
            size="lg"
            className="h-16 px-8 text-xl rounded-full gap-3 shadow-md hover:scale-105 transition-transform"
            data-testid="button-pause"
          >
            <Pause className="w-6 h-6 fill-current" />
            一時停止
          </Button>
        )}
        <Button
          onClick={onReset}
          variant="outline"
          size="icon"
          className="h-14 w-14 rounded-full border-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive transition-colors"
          data-testid="button-reset"
        >
          <RotateCcw className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}
