import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

export function TextInput({ value, onChange, onClear, disabled }: TextInputProps) {
  const charCount = value.length;

  return (
    <Card className="p-6" data-testid="text-input-card">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-medium text-muted-foreground">
          Target Text for the Monkey
        </h3>
        {value && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={disabled}
            className="h-8 px-2 text-muted-foreground"
            data-testid="button-clear-text"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>
      <Textarea
        placeholder="Enter English text for the monkey to type... (e.g., 'Hello')"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-[100px] font-mono text-base resize-none"
        data-testid="input-target-text"
      />
      <div className="flex flex-wrap justify-between items-center gap-2 mt-2">
        <p className="text-xs text-muted-foreground" data-testid="char-count">
          {charCount} character{charCount !== 1 ? "s" : ""}
        </p>
        {charCount > 10 && (
          <p className="text-xs text-amber-600 dark:text-amber-400" data-testid="text-tip-warning">
            Tip: Longer text = astronomically longer wait!
          </p>
        )}
      </div>
    </Card>
  );
}
