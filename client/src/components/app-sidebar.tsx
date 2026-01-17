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
import { Timer, Pickaxe, History, BookOpen } from "lucide-react";
import { Link, useLocation } from "wouter";

export function AppSidebar({ focusHistory }: { focusHistory: any[] }) {
  const [location] = useLocation();

  const menuItems = [
    { title: "タイマー", icon: Timer, url: "/" },
    { title: "マイニング", icon: Pickaxe, url: "/mining" },
    { title: "学習記録", icon: History, url: "/history" },
    { title: "総合図鑑", icon: BookOpen, url: "/collection" },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <h2 className="font-bold flex items-center gap-2">
          <span className="text-xl">🐒</span>
          Monkey Typing
        </h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>メニュー</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} className="flex items-center gap-3">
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
