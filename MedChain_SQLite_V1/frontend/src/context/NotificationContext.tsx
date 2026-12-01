import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { api } from "../api/client";
import { Notification } from "../types";
import { CheckCircle, AlertCircle, Info } from "lucide-react";

interface Toast {
  id: number;
  type: "success" | "error" | "info";
  message: string;
}

interface NotifCtx {
  notifications: Notification[];
  unreadCount: number;
  refresh: () => void;
  markRead: (id: number) => void;
  markAllRead: () => void;
  toast: (type: Toast["type"], message: string) => void;
  toasts: Toast[];
}

const Ctx = createContext<NotifCtx | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const refresh = useCallback(() => {
    api.get<Notification[]>("/notifications").then((r) => setNotifications(r.data)).catch(() => {});
    api.get<{ count: number }>("/notifications/unread-count").then((r) => setUnreadCount(r.data.count)).catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  const markRead = (id: number) => {
    api.put(`/notifications/${id}/read`).then(() => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    }).catch(() => {});
  };

  const markAllRead = () => {
    api.put("/notifications/read-all").then(() => {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    }).catch(() => {});
  };

  const toast = (type: Toast["type"], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };

  return (
    <Ctx.Provider value={{ notifications, unreadCount, refresh, markRead, markAllRead, toast, toasts }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={`flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg ring-1 ${
            t.type === "success" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" :
            t.type === "error" ? "bg-red-50 text-red-800 ring-red-200" :
            "bg-blue-50 text-blue-800 ring-blue-200"
          }`}>
            {t.type === "success" && <CheckCircle size={18} />}
            {t.type === "error" && <AlertCircle size={18} />}
            {t.type === "info" && <Info size={18} />}
            <span className="text-sm font-medium">{t.message}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
