import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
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

export default function SettingsPage() {
  const { toast } = useToast();

  const handleResetData = () => {
    // Clear all localStorage keys related to the app
    const keysToRemove = [
      "monkey_found_words",
      "monkey_focus_history",
      "monkey_daily_missions",
      "monkey_mission_reset_date",
      "monkey_mining_stats",
      "monkey_mining_last_update"
    ];
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    toast({
      title: "データをリセットしました",
      description: "すべての記録とミッション進捗が初期化されました。",
    });
    
    // Refresh page to re-initialize everything
    setTimeout(() => {
      window.location.href = "/";
    }, 1500);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <h1 className="text-2xl font-bold">設定</h1>
      </div>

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
                  これまでに集めた単語帳、ポモドーロの履歴、デイリーミッションの進捗、マイニングの統計がすべて削除されます。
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
                  この操作により、すべての学習記録とミッションの進捗が永久に削除されます。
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
