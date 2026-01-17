import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";

export default function Wordbook() {
  const [searchTerm, setSearchTerm] = useState("");

  // Get words from localStorage (client-side only for now)
  const foundWords = useMemo(() => {
    const saved = localStorage.getItem("monkey_found_words");
    if (saved) {
      try {
        return JSON.parse(saved) as string[];
      } catch (e) {
        return [];
      }
    }
    return [];
  }, []);

  const filteredWords = useMemo(() => {
    return foundWords
      .filter(word => word.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.localeCompare(b));
  }, [foundWords, searchTerm]);

  return (
    <div className="p-6 h-screen flex flex-col gap-6 overflow-hidden">
      <div className="flex flex-col gap-2 shrink-0">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          単語帳
        </h1>
        <p className="text-muted-foreground">
          猿がこれまでに発見した {foundWords.length} 個の英単語
        </p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardHeader className="shrink-0 border-b bg-muted/30">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="単語を検索..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full p-6">
            <div className="flex flex-wrap gap-2">
              {filteredWords.length === 0 ? (
                <div className="w-full text-center py-12 text-muted-foreground italic">
                  {searchTerm ? "一致する単語が見つかりませんでした" : "まだ単語が見つかっていません"}
                </div>
              ) : (
                filteredWords.map((word) => (
                  <Badge
                    key={word}
                    variant="secondary"
                    className="text-sm py-1.5 px-3 bg-primary/5 border-primary/20 hover:bg-primary/10 transition-colors"
                  >
                    {word}
                  </Badge>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
