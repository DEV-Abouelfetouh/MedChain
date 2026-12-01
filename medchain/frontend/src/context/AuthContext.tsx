import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, setToken, getToken, clearToken } from "../api/client";
import { User, Role } from "../types";

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (nationalId: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

const Ctx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) { setLoading(false); return; }
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setUser({ id: payload.uid, name: payload.name, national_id: "", role: payload.role });
    } catch {
      clearToken();
    } finally {
      setLoading(false);
    }
  }, []);

  async function login(nationalId: string, password: string) {
    const res = await api.post("/login", { national_id: nationalId, password });
    setToken(res.data.token);
    const u = res.data.user as Record<string, unknown>;
    setUser({
      id: u.id as number,
      name: u.name as string,
      national_id: u.national_id as string,
      email: u.email as string | undefined,
      phone: u.phone as string | undefined,
      role: (u.specialization !== undefined ? "doctor" : u.status !== undefined ? "receptionist" : "admin") as Role,
      status: u.status as User["status"],
      specialization: u.specialization as string | undefined,
      room: u.room as string | undefined,
    });
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  const hasRole = (...roles: Role[]) => !!user && roles.includes(user.role);

  return (
    <Ctx.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
