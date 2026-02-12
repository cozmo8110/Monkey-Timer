import { BookOpen, Search, Hash, Loader2, Lock, ChevronLeft, ChevronRight, HelpCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";

const ITEMS_PER_PAGE = 200;

export default function Wordbook() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLength, setFilterLength] = useState<string>("all");
  const [dictionary, setDictionary] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const savedTranslations = localStorage.getItem("monkey_translations");
    if (savedTranslations) {
      try {
        setTranslations(JSON.parse(savedTranslations));
      } catch (e) {
        console.error("Failed to parse saved translations");
      }
    }

    fetch("https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json")
      .then(res => res.json())
      .then(data => {
        const words = Object.keys(data).filter(w => w.length >= 2);
        setDictionary(words.sort());
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load dictionary:", err);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    const refreshWords = () => {
      const saved = localStorage.getItem("monkey_found_words");
      if (saved) {
        try {
          setFoundWords(new Set(JSON.parse(saved)));
        } catch (e) {
          console.error("Failed to parse saved words");
        }
      }
    };

    refreshWords();
    window.addEventListener("monkey_words_updated", refreshWords);
    return () => window.removeEventListener("monkey_words_updated", refreshWords);
  }, []);

  const translateWords = useCallback(async (words: string[]) => {
    const untranslated = words.filter(w => !translations[w]);
    if (untranslated.length === 0) return;

    setIsTranslating(true);
    try {
      const response = await apiRequest("POST", "/api/translate-words", { words: untranslated.slice(0, 50) });
      const data = await response.json();
      if (data.translations) {
        const newTranslations = { ...translations, ...data.translations };
        setTranslations(newTranslations);
        localStorage.setItem("monkey_translations", JSON.stringify(newTranslations));
      }
    } catch (e) {
      console.error("Translation failed:", e);
    } finally {
      setIsTranslating(false);
    }
  }, [translations]);

  useEffect(() => {
    const foundArray = Array.from(foundWords);
    if (foundArray.length > 0) {
      const untranslated = foundArray.filter(w => !translations[w]);
      if (untranslated.length > 0) {
        translateWords(untranslated.slice(0, 50));
      }
    }
  }, [foundWords, translations, translateWords]);

  const lengthStats = useMemo(() => {
    const stats: Record<string, { found: number; total: number }> = {};
    const lengths = [2, 3, 4, 5, 6, 7, 8, 9, 10];
    
    lengths.forEach(len => {
      stats[len.toString()] = { found: 0, total: 0 };
    });
    stats["11+"] = { found: 0, total: 0 };

    dictionary.forEach(word => {
      const len = word.length;
      const key = len >= 11 ? "11+" : len.toString();
      if (stats[key]) {
        stats[key].total++;
        if (foundWords.has(word)) {
          stats[key].found++;
        }
      }
    });

    return stats;
  }, [dictionary, foundWords]);

  const filteredWordsList = useMemo(() => {
    let words = dictionary;

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      words = words.filter(word => 
        word.toLowerCase().includes(lowerSearch) ||
        (translations[word] && translations[word].includes(searchTerm))
      );
    }

    if (filterLength !== "all") {
      if (filterLength === "11+") {
        words = words.filter(word => word.length >= 11);
      } else {
        const len = parseInt(filterLength);
        words = words.filter(word => word.length === len);
      }
    }

    return words;
  }, [dictionary, searchTerm, filterLength, translations]);

  const totalPages = Math.ceil(filteredWordsList.length / ITEMS_PER_PAGE);
  const paginatedWords = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredWordsList.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredWordsList, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterLength]);

  const totalFound = foundWords.size;
  const totalWords = dictionary.length;
  const overallPercentage = totalWords > 0 ? (totalFound / totalWords) * 100 : 0;

  if (isLoading) {
    return (
      <div className="p-6 h-screen flex items-center justify-center" data-testid="wordbook-loading">
        <div className="text-muted-foreground flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          辞書を読み込み中...
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 h-screen flex flex-col gap-4 overflow-hidden" data-testid="wordbook-page">
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="wordbook-title">
            <BookOpen className="w-6 h-6 text-primary" />
            単語帳
          </h1>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-sm" data-testid="wordbook-total-stats">
              {totalFound.toLocaleString()} / {totalWords.toLocaleString()}
            </Badge>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <HelpCircle className="w-5 h-5 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4">
                <h4 className="font-bold text-sm border-b pb-1 mb-2">📖 単語帳の使い方</h4>
                <div className="text-xs space-y-2 text-muted-foreground">
                  <p>猿が打ち出した全ての英単語がここに記録されます。</p>
                  <p><span className="font-bold text-foreground">ロック解除:</span> 猿が実際にその単語を打ち出すと、和訳が表示されるようになります。</p>
                  <p><span className="font-bold text-foreground">検索:</span> 特定の単語や和訳で絞り込むことができます。</p>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <Progress value={overallPercentage} className="h-2" data-testid="wordbook-progress" />
        <div className="text-xs text-muted-foreground text-right" data-testid="wordbook-percentage">
          総合コンプリート率: {overallPercentage.toFixed(4)}%
        </div>
      </div>

      <Card className="shrink-0" data-testid="length-stats-card">
        <CardContent className="p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
            <Hash className="w-3 h-3" />
            文字数別コンプリート率
          </div>
          <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
            {Object.entries(lengthStats).map(([len, { found, total }]) => {
              const pct = total > 0 ? (found / total) * 100 : 0;
              return (
                <div 
                  key={len} 
                  className={`text-center p-2 rounded-lg border cursor-pointer transition-colors ${
                    filterLength === len 
                      ? "border-primary bg-primary/10" 
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => setFilterLength(filterLength === len ? "all" : len)}
                  data-testid={`length-filter-${len}`}
                >
                  <div className="text-xs font-bold">{len}文字</div>
                  <div className="text-[10px] text-muted-foreground">
                    {found}/{total}
                  </div>
                  <Progress value={pct} className="h-1 mt-1" />
                  <div className="text-[9px] text-muted-foreground mt-0.5">
                    {pct.toFixed(1)}%
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2 shrink-0 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="単語または和訳を検索..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-word"
          />
        </div>
        <Select value={filterLength} onValueChange={setFilterLength}>
          <SelectTrigger className="w-32" data-testid="select-length-filter">
            <SelectValue placeholder="文字数" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべて</SelectItem>
            {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
              <SelectItem key={n} value={n.toString()}>{n}文字</SelectItem>
            ))}
            <SelectItem value="11+">11文字以上</SelectItem>
          </SelectContent>
        </Select>
        
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="h-9 w-9"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-xs font-mono w-20 text-center">
            {currentPage} / {Math.max(1, totalPages)}
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="h-9 w-9"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {isTranslating && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
            <Loader2 className="w-4 h-4 animate-spin" />
            翻訳中...
          </div>
        )}
      </div>

      <ScrollArea className="flex-1 rounded-lg border border-border bg-muted/10" data-testid="word-list-scroll">
        <div className="p-4">
          {paginatedWords.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground italic" data-testid="empty-wordbook">
              {searchTerm || filterLength !== "all" 
                ? "一致する単語が見つかりませんでした" 
                : "辞書データが見つかりませんでした。"}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2" data-testid="word-grid">
              {paginatedWords.map(word => {
                const isFound = foundWords.has(word);
                return (
                  <div
                    key={word}
                    className={`flex items-center justify-between p-2 rounded-lg border transition-colors ${
                      isFound 
                        ? "border-primary/30 bg-card hover:bg-muted/50" 
                        : "border-border/30 bg-muted/20 opacity-60"
                    }`}
                    data-testid={`word-item-${word}`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      {!isFound && <Lock className="w-3 h-3 text-muted-foreground shrink-0" />}
                      <span className={`font-mono text-sm font-medium ${isFound ? "text-foreground" : "text-muted-foreground"}`} data-testid={`word-${word}`}>
                        {word}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground ml-2 truncate" data-testid={`translation-${word}`}>
                      {isFound ? (translations[word] || "...") : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
