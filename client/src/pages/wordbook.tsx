import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Search, SortAsc, SortDesc, Hash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useState, useMemo, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Wordbook() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [filterLength, setFilterLength] = useState<string>("all");
  const [dictionary, setDictionary] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("monkey_found_words");
    if (saved) {
      try {
        setFoundWords(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error("Failed to parse saved words");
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

  const groupedWords = useMemo(() => {
    let filtered = dictionary;

    if (searchTerm) {
      filtered = filtered.filter(word => 
        word.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterLength !== "all") {
      if (filterLength === "11+") {
        filtered = filtered.filter(word => word.length >= 11);
      } else {
        const len = parseInt(filterLength);
        filtered = filtered.filter(word => word.length === len);
      }
    }

    const grouped: Record<string, string[]> = {};
    "abcdefghijklmnopqrstuvwxyz".split("").forEach(letter => {
      grouped[letter] = [];
    });

    filtered.forEach(word => {
      const firstLetter = word[0].toLowerCase();
      if (grouped[firstLetter]) {
        grouped[firstLetter].push(word);
      }
    });

    if (sortOrder === "desc") {
      Object.keys(grouped).forEach(letter => {
        grouped[letter] = grouped[letter].reverse();
      });
    }

    return grouped;
  }, [dictionary, searchTerm, sortOrder, filterLength]);

  const totalFound = foundWords.size;
  const totalWords = dictionary.length;
  const overallPercentage = totalWords > 0 ? (totalFound / totalWords) * 100 : 0;

  const alphabet = sortOrder === "asc" 
    ? "abcdefghijklmnopqrstuvwxyz".split("") 
    : "abcdefghijklmnopqrstuvwxyz".split("").reverse();

  if (isLoading) {
    return (
      <div className="p-6 h-screen flex items-center justify-center" data-testid="wordbook-loading">
        <div className="text-muted-foreground">辞書を読み込み中...</div>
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
          <Badge variant="outline" className="font-mono text-sm" data-testid="wordbook-total-stats">
            {totalFound.toLocaleString()} / {totalWords.toLocaleString()}
          </Badge>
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

      <div className="flex gap-2 shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="単語を検索..."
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
        <Button
          variant="outline"
          size="icon"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          data-testid="button-sort-order"
        >
          {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1 rounded-lg border border-border bg-muted/10" data-testid="word-list-scroll">
        <div className="p-4 space-y-6">
          {alphabet.map(letter => {
            const words = groupedWords[letter] || [];
            const foundInSection = words.filter(w => foundWords.has(w)).length;
            
            return (
              <div key={letter} className="space-y-2" data-testid={`section-${letter}`}>
                <div className="sticky top-0 bg-background/95 backdrop-blur py-2 border-b border-border flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary uppercase" data-testid={`letter-${letter}`}>{letter}</span>
                  <span className="text-xs text-muted-foreground" data-testid={`section-stats-${letter}`}>
                    {foundInSection} / {words.length} 発見
                  </span>
                </div>
                {words.length === 0 ? (
                  <div className="text-xs text-muted-foreground/50 italic py-2" data-testid={`empty-section-${letter}`}>
                    該当する単語なし
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {words.map(word => {
                      const isFound = foundWords.has(word);
                      return (
                        <span
                          key={word}
                          className={`text-xs font-mono px-2 py-0.5 rounded ${
                            isFound 
                              ? "bg-primary/10 text-foreground border border-primary/30" 
                              : "text-muted-foreground/40 bg-muted/30"
                          }`}
                          data-testid={`word-${word}`}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
