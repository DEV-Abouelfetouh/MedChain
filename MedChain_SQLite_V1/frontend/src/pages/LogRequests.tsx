import { useEffect, useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { api, apiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Card, Badge } from "../components/ui";
import { LogAccessRequest, Patient, User } from "../types";

export default function LogRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LogAccessRequest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get<LogAccessRequest[]>("/log-requests"),
      api.get<Patient[]>("/patients"),
      user?.role === "admin" ? api.get<User[]>("/staff/doctors") : Promise.resolve({ data: [] }),
    ]).then(([rRes, pRes, dRes]) => {
      setRequests(rRes.data);
      setPatients(pRes.data);
      if (user?.role === "admin") setDoctors(dRes.data);
    }).catch((e) => setError(apiError(e))).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const getPatientName = (id: number) => patients.find((p) => p.id === id)?.name || "Unknown";
  const getDoctorName = (id: number) => doctors.find((d) => d.id === id)?.name || "Unknown";

  const approve = async (id: number) => { try { await api.put(`/log-requests/${id}/approve`); load(); } catch (e) { alert(apiError(e)); } };
  const reject = async (id: number) => { try { await api.put(`/log-requests/${id}/reject`); load(); } catch (e) { alert(apiError(e)); } };

  const statusBadge = (status: string) => {
    const map: Record<string, "green" | "red" | "brand"> = { pending: "brand", approved: "green", rejected: "red" };
    return <Badge tone={map[status] as any}>{status}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div><h2 className="text-xl font-bold text-slate-800">Log Access Requests</h2><p className="text-sm text-slate-500">{user?.role === "admin" ? "Review and manage doctor access requests" : "Your access requests"}</p></div>
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              {user?.role === "admin" && <th className="px-4 py-3">Doctor</th>}
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Requested</th>
              {user?.role === "admin" && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && <tr><td colSpan={6} className="px-4 py-10 text-center"><Loader2 className="mx-auto animate-spin" size={20} /></td></tr>}
            {!loading && requests.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No requests yet.</td></tr>}
            {!loading && requests.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                {user?.role === "admin" && <td className="px-4 py-3 font-medium">{getDoctorName(r.doctor_id)}</td>}
                <td className="px-4 py-3">{getPatientName(r.patient_id)}</td>
                <td className="px-4 py-3 text-slate-600">{r.reason}</td>
                <td className="px-4 py-3">{statusBadge(r.status)}</td>
                <td className="px-4 py-3">{new Date(r.created_at).toLocaleString()}</td>
                {user?.role === "admin" && (
                  <td className="px-4 py-3">
                    {r.status === "pending" && (
                      <div className="flex justify-end gap-1">
                        <button onClick={() => approve(r.id)} className="rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50"><Check size={16} /></button>
                        <button onClick={() => reject(r.id)} className="rounded-md p-1.5 text-red-500 hover:bg-red-50"><X size={16} /></button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
