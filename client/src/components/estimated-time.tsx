import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calculator, Zap } from "lucide-react";

interface EstimatedTimeProps {
  targetText: string;
  attemptsPerSecond: number;
}

export function EstimatedTime({ targetText, attemptsPerSecond }: EstimatedTimeProps) {
  const calculations = useMemo(() => {
    if (!targetText) {
      return null;
    }

    const alphabetSize = 72;
    const textLength = targetText.length;
    const probability = Math.pow(1 / alphabetSize, textLength);
    const expectedAttempts = Math.pow(alphabetSize, textLength);
    
    const aps = attemptsPerSecond || 20;
    const expectedSeconds = expectedAttempts / aps;
    
    let timeString: string;
    let scientificNotation: string;
    
    if (expectedSeconds < 60) {
      timeString = `${expectedSeconds.toFixed(2)} seconds`;
      scientificNotation = expectedSeconds.toExponential(2);
    } else if (expectedSeconds < 3600) {
      timeString = `${(expectedSeconds / 60).toFixed(2)} minutes`;
      scientificNotation = expectedSeconds.toExponential(2) + " seconds";
    } else if (expectedSeconds < 86400) {
      timeString = `${(expectedSeconds / 3600).toFixed(2)} hours`;
      scientificNotation = expectedSeconds.toExponential(2) + " seconds";
    } else if (expectedSeconds < 31536000) {
      timeString = `${(expectedSeconds / 86400).toFixed(2)} days`;
      scientificNotation = expectedSeconds.toExponential(2) + " seconds";
    } else {
      const years = expectedSeconds / 31536000;
      if (years < 1e6) {
        timeString = `${years.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")} years`;
      } else {
        timeString = `${years.toExponential(2)} years`;
      }
      scientificNotation = years.toExponential(2) + " years";
    }

    const universeAge = 13.8e9;
    const universeAgeRatio = expectedSeconds / 31536000 / universeAge;
    let universeComparison: string;
    if (universeAgeRatio < 1) {
      universeComparison = `${(universeAgeRatio * 100).toFixed(4)}% of the universe's age`;
    } else if (universeAgeRatio < 1000) {
      universeComparison = `${universeAgeRatio.toFixed(1)}x the age of the universe`;
    } else {
      universeComparison = `${universeAgeRatio.toExponential(2)}x the age of the universe`;
    }

    return {
      textLength,
      probability,
      expectedAttempts,
      timeString,
      scientificNotation,
      universeComparison,
      probabilityNotation: probability.toExponential(2),
      attemptsNotation: expectedAttempts.toExponential(2),
    };
  }, [targetText, attemptsPerSecond]);

  if (!calculations) {
    return (
      <Card className="p-6" data-testid="estimated-time-empty">
        <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
          <Calculator className="w-4 h-4" />
          推定完了時間
        </h3>
        <p className="text-muted-foreground text-sm" data-testid="text-empty-message">
          テキストを入力すると、猿がランダムにそれを打ち出すまでの推定時間が表示されます。
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6" data-testid="estimated-time">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
        <Calculator className="w-4 h-4" />
        確率分析
      </h3>
      
      <div className="space-y-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1" data-testid="label-text-length">テキストの長さ</p>
          <p className="font-mono text-lg font-semibold" data-testid="text-length">
            {calculations.textLength} 文字
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-1" data-testid="label-probability">1回あたりの成功確率</p>
          <p className="font-mono text-lg font-semibold text-primary" data-testid="probability">
            {calculations.probabilityNotation}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-1" data-testid="label-expected-attempts">期待される試行回数</p>
          <p className="font-mono text-lg font-semibold" data-testid="expected-attempts">
            {calculations.attemptsNotation}
          </p>
        </div>

        <div className="pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            推定時間
          </p>
          <p className="font-mono text-xl md:text-2xl font-bold text-primary" data-testid="estimated-time-value">
            {calculations.timeString.replace("seconds", "秒").replace("minutes", "分").replace("hours", "時間").replace("days", "日").replace("years", "年")}
          </p>
          <p className="text-xs text-muted-foreground mt-1" data-testid="text-scientific-notation">
            ({calculations.scientificNotation.replace("seconds", "秒").replace("minutes", "分").replace("hours", "時間").replace("days", "日").replace("years", "年")})
          </p>
        </div>

        <div className="pt-2">
          <Badge variant="secondary" className="text-xs" data-testid="universe-comparison">
            宇宙の年齢の {calculations.universeComparison.replace("of the universe's age", "").replace("x the age of the universe", "倍")}
          </Badge>
        </div>

        {attemptsPerSecond > 0 && (
          <div className="pt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span data-testid="attempts-per-second">
              現在の速度: {attemptsPerSecond} 回/秒
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
