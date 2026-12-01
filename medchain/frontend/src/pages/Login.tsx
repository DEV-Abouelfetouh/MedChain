import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartPulse, Lock, IdCard, Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiError } from "../api/client";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [nid, setNid] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      await login(nid.trim(), pw);
      navigate("/");
    } catch (ex) {
      setErr(apiError(ex));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-teal-500 lg:flex">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 2px, transparent 2px)", backgroundSize: "28px 28px" }} />
        <div className="relative m-auto max-w-md px-10 text-white">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">
            <HeartPulse size={18} /> MedChain
          </div>
          <h1 className="text-4xl font-bold leading-tight">Unified hospital records,<br />securely connected.</h1>
          <p className="mt-4 text-brand-50/90">
            A role-based platform for administrators, doctors and receptionists — with automatic
            Egyptian National ID parsing for instant demographic enrichment.
          </p>
          <ul className="mt-8 space-y-2 text-sm text-brand-50/90">
            <li>• Stateless JWT authentication</li>
            <li>• Strict server-side RBAC enforcement</li>
            <li>• Auto-derived DOB, age &amp; gender</li>
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-center bg-slate-50 px-6">
        <form onSubmit={onSubmit} className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-600 text-white"><HeartPulse size={22} /></div>
            <span className="text-xl font-bold text-slate-800">MedChain</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Use your National ID and password.</p>

          {err && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600 ring-1 ring-red-100">
              <ShieldAlert size={16} /> {err}
            </div>
          )}

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">National ID</span>
              <div className="relative">
                <IdCard className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  value={nid} onChange={(e) => setNid(e.target.value.replace(/\D/g, "").slice(0, 14))}
                  inputMode="numeric" placeholder="14-digit national ID" required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="password" value={pw} onChange={(e) => setPw(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </label>
          </div>

          <button
            type="submit" disabled={busy || nid.length !== 14}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : "Sign in"}
          </button>

          <p className="mt-6 text-center text-xs text-slate-400">
            Default admin → NID <code className="text-slate-500">10000000000001</code> · pass <code className="text-slate-500">admin123</code>
          </p>
        </form>
      </div>
    </div>
  );
}
