import { useCallback, useEffect, useState } from "react";

type NotificationType = "timer-complete" | "break-complete" | "daily-reminder" | "achievement";

const NOTIFICATION_MESSAGES: Record<NotificationType, { title: string; body: string }> = {
  "timer-complete": {
    title: "ポモドーロ完了！",
    body: "お疲れ様でした！休憩を取りましょう。",
  },
  "break-complete": {
    title: "休憩終了",
    body: "次のポモドーロを始める準備はできていますか？",
  },
  "daily-reminder": {
    title: "今日も集中しましょう！",
    body: "デイリーミッションが待っています。",
  },
  "achievement": {
    title: "実績解除！",
    body: "新しいバッジを獲得しました。",
  },
};

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if ("Notification" in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    }
  }, []);

  const isNotificationEnabled = useCallback(() => {
    return localStorage.getItem("monkey_notifications_enabled") === "true";
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isSupported) return false;
    
    try {
      const result = await (Notification as any).requestPermission();
      setPermission(result);
      return result === "granted";
    } catch (e) {
      console.log("Notification permission request failed:", e);
      return false;
    }
  }, [isSupported]);

  const showNotification = useCallback(
    (type: NotificationType, customBody?: string) => {
      if (!isSupported || !isNotificationEnabled() || permission !== "granted") {
        return;
      }

      const { title, body } = NOTIFICATION_MESSAGES[type];
      
      try {
        const notification = new Notification(title, {
          body: customBody || body,
          icon: "/favicon.png",
          badge: "/favicon.png",
          tag: `monkey-timer-${type}`,
          requireInteraction: type === "timer-complete" || type === "break-complete",
          vibrate: [200, 100, 200],
        });

        notification.onclick = () => {
          window.focus();
          notification.close();
        };

        setTimeout(() => {
          notification.close();
        }, 10000);
      } catch (e) {
        console.log("Notification creation failed:", e);
      }
    },
    [isSupported, isNotificationEnabled, permission]
  );

  const showTimerComplete = useCallback(() => {
    showNotification("timer-complete");
  }, [showNotification]);

  const showBreakComplete = useCallback(() => {
    showNotification("break-complete");
  }, [showNotification]);

  const showAchievement = useCallback((achievementName: string) => {
    showNotification("achievement", `「${achievementName}」を獲得しました！`);
  }, [showNotification]);

  return {
    isSupported,
    permission,
    isNotificationEnabled,
    requestPermission,
    showNotification,
    showTimerComplete,
    showBreakComplete,
    showAchievement,
  };
}
