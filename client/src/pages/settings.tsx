import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, AlertTriangle, Bell, Volume2, Moon, Sun, Monitor, Languages, HelpCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/theme-provider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  
  // Settings state (persisted in localStorage)
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem("monkey_sound_enabled") !== "false";
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    return localStorage.getItem("monkey_notifications_enabled") === "true";
  });
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("monkey_language") || "ja";
  });

  useEffect(() => {
    localStorage.setItem("monkey_sound_enabled", soundEnabled.toString());
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem("monkey_notifications_enabled", notificationsEnabled.toString());
    if (notificationsEnabled && "Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem("monkey_language", language);
  }, [language]);

  const handleResetData = () => {
    localStorage.clear();
    
    toast({
      title: "データをリセットしました",
      description: "すべての記録と設定が初期化されました。",
    });
    
    setTimeout(() => {
      window.location.href = "/";
    }, 1500);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">設定</h1>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <HelpCircle className="w-5 h-5 text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4">
            <h4 className="font-bold text-sm border-b pb-1 mb-2">⚙️ 設定について</h4>
            <div className="text-xs space-y-2 text-muted-foreground">
              <p>アプリの通知やサウンド、見た目をカスタマイズできます。</p>
              <p><span className="font-bold text-foreground">データの管理:</span> 全ての進捗（図鑑や履歴）をリセットできます。やり直したい時に使用してください。</p>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-primary" />
            表示設定
          </CardTitle>
          <CardDescription>
            アプリの外観をカスタマイズします。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>テーマ</Label>
              <p className="text-xs text-muted-foreground">ダークモードとライトモードを切り替えます。</p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant={theme === "light" ? "default" : "outline"} 
                size="sm" 
                onClick={() => setTheme("light")}
                className="gap-2"
              >
                <Sun className="w-4 h-4" /> ライト
              </Button>
              <Button 
                variant={theme === "dark" ? "default" : "outline"} 
                size="sm" 
                onClick={() => setTheme("dark")}
                className="gap-2"
              >
                <Moon className="w-4 h-4" /> ダーク
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-primary" />
            サウンド・通知
          </CardTitle>
          <CardDescription>
            効果音や通知の設定を管理します。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>効果音</Label>
              <p className="text-xs text-muted-foreground">ミッション完了時などの効果音を再生します。</p>
            </div>
            <Switch 
              checked={soundEnabled} 
              onCheckedChange={setSoundEnabled} 
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>プッシュ通知</Label>
              <p className="text-xs text-muted-foreground">タイマー終了時にデスクトップ通知を表示します。</p>
            </div>
            <Switch 
              checked={notificationsEnabled} 
              onCheckedChange={setNotificationsEnabled} 
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Languages className="w-5 h-5 text-primary" />
            言語
          </CardTitle>
          <CardDescription>
            アプリケーションの表示言語を選択します。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="言語を選択" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ja">日本語</SelectItem>
              <SelectItem value="en">English (Coming Soon)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="w-5 h-5" />
            データの管理
          </CardTitle>
          <CardDescription>
            アプリケーションのすべてのデータを初期化します。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/10 mb-4">
            <div className="flex gap-3 text-destructive">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <div className="text-sm">
                <p className="font-bold">警告: この操作は取り消せません</p>
                <p className="opacity-80">
                  これまでに集めた単語帳、履歴、ミッション進捗、マイニング統計がすべて削除されます。
                </p>
              </div>
            </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full">
                すべてのデータを削除してリセット
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>本当にリセットしますか？</AlertDialogTitle>
                <AlertDialogDescription>
                  この操作により、すべての記録と設定が永久に削除されます。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>キャンセル</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetData} className="bg-destructive text-destructive-foreground">
                  リセットする
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
