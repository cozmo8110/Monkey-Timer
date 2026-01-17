import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export function TextInput({ value, onChange, onClear, disabled, placeholder }: TextInputProps) {
  const charCount = value.length;

  return (
    <Card className="p-6" data-testid="text-input-card">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-medium text-muted-foreground">
          猿に打たせる目標テキスト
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
            クリア
          </Button>
        )}
      </div>
      <Textarea
        placeholder={placeholder || "猿に打たせる英語のテキストを入力してください... (例: 'Hello')"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-[100px] font-mono text-base resize-none"
        data-testid="input-target-text"
      />
      <div className="flex flex-wrap justify-between items-center gap-2 mt-2">
        <p className="text-xs text-muted-foreground" data-testid="char-count">
          {charCount} 文字
        </p>
        {charCount > 10 && (
          <p className="text-xs text-amber-600 dark:text-amber-400" data-testid="text-tip-warning">
            ヒント: 長い文章ほど、完成までの時間は天文学的になります！
          </p>
        )}
      </div>
    </Card>
  );
}
