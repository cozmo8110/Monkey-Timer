import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { Timer, Pickaxe, ClipboardList, BookOpen } from "lucide-react";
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
    title: "記録",
    url: "/history",
    icon: ClipboardList,
  },
  {
    title: "総合図鑑",
    url: "/encyclopedia",
    icon: BookOpen,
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
