import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from "@/components/ui/sidebar";
import { History, Brain, Coffee, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface AppSidebarProps {
  focusHistory: {
    type: "focus" | "break";
    duration: number;
    date: string;
    words: number;
    cycle: number;
  }[];
}

export function AppSidebar({ focusHistory }: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <h2 className="font-bold flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          ポモドーロ記録
        </h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>最近の活動</SidebarGroupLabel>
          <SidebarGroupContent>
            <ScrollArea className="h-[calc(100vh-120px)]">
              <SidebarMenu>
                {focusHistory.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground italic text-center">
                    記録はまだありません
                  </div>
                ) : (
                  focusHistory.map((entry, i) => (
                    <SidebarMenuItem key={i} className="p-2 border-b border-border/50 last:border-0">
                      <div className="flex flex-col gap-1.5 w-full">
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            {entry.type === "focus" ? (
                              <Brain className="w-3.5 h-3.5 text-primary" />
                            ) : (
                              <Coffee className="w-3.5 h-3.5 text-blue-500" />
                            )}
                            <span className="text-xs font-bold">
                              {entry.type === "focus" ? "集中" : "休憩"} #{entry.cycle}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between w-full pl-5">
                          <span className="text-xs text-muted-foreground">{entry.duration}分</span>
                          <div className="flex items-center gap-1">
                            <Trophy className="w-3 h-3 text-amber-500" />
                            <span className="text-xs font-mono">{entry.words}</span>
                          </div>
                        </div>
                      </div>
                    </SidebarMenuItem>
                  ))
                )}
              </SidebarMenu>
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
