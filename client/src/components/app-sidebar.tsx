import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter } from "@/components/ui/sidebar";
import { Timer, Pickaxe, ClipboardList, BookOpen, Settings, BarChart3, Trophy } from "lucide-react";
import { Link, useLocation } from "wouter";

const items = [
  {
    title: "タイマー",
    url: "/",
    icon: Timer,
  },
  {
    title: "マイニング",
    url: "/mining",
    icon: Pickaxe,
  },
  {
    title: "統計",
    url: "/stats",
    icon: BarChart3,
  },
  {
    title: "実績",
    url: "/achievements",
    icon: Trophy,
  },
  {
    title: "記録",
    url: "/history",
    icon: ClipboardList,
  },
  {
    title: "単語帳",
    url: "/encyclopedia",
    icon: BookOpen,
  },
  {
    title: "設定",
    url: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-2 px-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
            M
          </div>
          <span className="font-bold text-lg">Monkey Typing</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>メニュー</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t">
        <div className="text-[10px] text-muted-foreground text-center">
          © 2026 Monkey Typing
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
