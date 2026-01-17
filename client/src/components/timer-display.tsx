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
}

export function TimerDisplay({
  formattedTime,
  isRunning,
  onStart,
  onPause,
  onReset,
  disabled = false,
}: TimerDisplayProps) {
  return (
    <Card className="p-6 text-center" data-testid="timer-display">
      <h3 className="text-sm font-medium text-muted-foreground mb-2" data-testid="label-elapsed-time">Elapsed Time</h3>
      <motion.div
        key={formattedTime}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="font-mono text-4xl md:text-5xl font-bold tracking-wider mb-4"
        data-testid="timer-value"
      >
        {formattedTime}
      </motion.div>
      <div className="flex justify-center gap-2">
        {!isRunning ? (
          <Button
            onClick={onStart}
            disabled={disabled}
            size="lg"
            className="gap-2"
            data-testid="button-start"
          >
            <Play className="w-4 h-4" />
            Start
          </Button>
        ) : (
          <Button
            onClick={onPause}
            variant="secondary"
            size="lg"
            className="gap-2"
            data-testid="button-pause"
          >
            <Pause className="w-4 h-4" />
            Pause
          </Button>
        )}
        <Button
          onClick={onReset}
          variant="outline"
          size="icon"
          data-testid="button-reset"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
