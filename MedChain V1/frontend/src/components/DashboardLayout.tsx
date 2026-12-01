import { ReactNode, useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Activity, ClipboardList, Users, ShieldCheck, LogOut, Menu, X, HeartPulse, Calendar, FileText, Stethoscope, Bell, CheckCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { Role } from "../types";

interface NavItem { to: string; label: string; icon: typeof Activity; roles: Role[] }

const NAV: NavItem[] = [
  { to: "/", label: "Overview", icon: Activity, roles: ["admin", "doctor", "receptionist"] },
  { to: "/patients", label: "Patients", icon: ClipboardList, roles: ["admin", "receptionist"] },
  { to: "/bookings", label: "Bookings", icon: Calendar, roles: ["admin", "receptionist"] },
  { to: "/my-sessions", label: "My Sessions", icon: Stethoscope, roles: ["doctor"] },
  { to: "/log-requests", label: "Log Requests", icon: FileText, roles: ["admin", "doctor"] },
  { to: "/staff/doctors", label: "Doctors", icon: HeartPulse, roles: ["admin"] },
  { to: "/staff/receptionists", label: "Receptionists", icon: Users, roles: ["admin"] },
  { to: "/staff/admins", label: "Administrators", icon: ShieldCheck, roles: ["admin"] },
];

const ROLE_BADGE: Record<Role, string> = {
  admin: "bg-violet-100 text-violet-700 ring-violet-200",
  doctor: "bg-teal-100 text-teal-700 ring-teal-200",
  receptionist: "bg-sky-100 text-sky-700 ring-sky-200",
};

const NOTIF_ICON: Record<string, string> = {
  booking_created: "📅",
  booking_arrived: "🚶",
  booking_started: "▶️",
  booking_ended: "✅",
  booking_canceled: "❌",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  const links = NAV.filter((n) => n.roles.includes(user!.role));
  const handleLogout = () => { logout(); navigate("/login"); };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const sidebar = (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-100">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white shadow-sm"><HeartPulse size={20} /></div>
        <span className="text-lg font-bold tracking-tight text-slate-800">Med<span className="text-brand-600">Chain</span></span>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === "/"} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-brand-50 text-brand-700 ring-1 ring-brand-100" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
            <l.icon size={18} />{l.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-4">
        <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition">
          <LogOut size={18} /> Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <div className="hidden md:block">{sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full">{sidebar}</div>
        </div>
      )}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <button className="md:hidden text-slate-600" onClick={() => setOpen((o) => !o)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
            <h1 className="text-base font-semibold text-slate-800 md:text-lg">Hospital Management System</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-[20px] place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 z-50 w-96 rounded-xl bg-white shadow-2xl ring-1 ring-slate-200">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <h3 className="text-sm font-semibold text-slate-800">Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
                        <CheckCheck size={14} /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-sm text-slate-400">No notifications yet</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => !n.read && markRead(n.id)}
                          className={`w-full border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50 ${!n.read ? "bg-brand-50/40" : ""}`}
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-lg">{NOTIF_ICON[n.type] || "🔔"}</span>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm ${!n.read ? "font-semibold text-slate-800" : "text-slate-600"}`}>{n.title}</p>
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                              <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                            </div>
                            {!n.read && <span className="mt-1 h-2 w-2 rounded-full bg-brand-500" />}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold leading-tight text-slate-800">{user?.name}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase ring-1 ${ROLE_BADGE[user!.role]}`}>{user?.role}</span>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">{(user?.name || "?").slice(0, 1).toUpperCase()}</div>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
