import { useEffect, useState } from "react";
import { ClipboardList, HeartPulse, Stethoscope, Users } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Card } from "../components/ui";
import { Patient } from "../types";

export default function Overview() {
  const { user } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  const [recent, setRecent] = useState<Patient[]>([]);

  useEffect(() => {
    api.get<Patient[]>("/patients").then((r) => {
      setCount(r.data.length);
      setRecent(r.data.slice(0, 5));
    }).catch(() => {});
  }, []);

  const stats = [
    { label: "Total Patients", value: count ?? "—", icon: ClipboardList, tone: "bg-brand-50 text-brand-600" },
    { label: "Your Role", value: user?.role ?? "—", icon: Stethoscope, tone: "bg-sky-50 text-sky-600" },
    { label: "Specialization", value: user?.specialization || "General", icon: HeartPulse, tone: "bg-violet-50 text-violet-600" },
    { label: "Room", value: user?.room || "—", icon: Users, tone: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Welcome back, {user?.name} 👋</h2>
        <p className="text-sm text-slate-500">Here is a snapshot of the clinic today.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className={`mb-3 inline-grid h-10 w-10 place-items-center rounded-lg ${s.tone}`}><s.icon size={20} /></div>
            <p className="text-2xl font-bold capitalize text-slate-800">{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </Card>
        ))}
      </div>
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-semibold text-slate-800">Recently registered patients</h3></div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">National ID</th><th className="px-5 py-3">Age</th><th className="px-5 py-3">Gender</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recent.length === 0 && (<tr><td colSpan={4} className="px-5 py-8 text-center text-slate-400">No patients yet.</td></tr>)}
            {recent.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-medium text-slate-800">{p.name}</td>
                <td className="px-5 py-3 font-mono text-xs text-slate-500">{p.national_id}</td>
                <td className="px-5 py-3">{p.age}</td>
                <td className="px-5 py-3">{p.gender}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
