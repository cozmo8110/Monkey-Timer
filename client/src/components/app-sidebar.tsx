import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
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
    </Sidebar>
  );
}
