import { useEffect, useState } from "react";
import { Play, Square, Loader2 } from "lucide-react";
import { api, apiError } from "../api/client";
import { Card, Badge, Modal, Field, inputCls } from "../components/ui";
import { useNotifications } from "../context/NotificationContext";
import { BookingWithPatient, LOG_TYPES } from "../types";

export default function MySessions() {
  const { toast, refresh: refreshNotifs } = useNotifications();
  const [sessions, setSessions] = useState<BookingWithPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [activeBooking, setActiveBooking] = useState<BookingWithPatient | null>(null);
  const [logForm, setLogForm] = useState({ log_type: "Report", title: "", description: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get<BookingWithPatient[]>("/doctor/my-sessions")
      .then((r) => setSessions(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const startSession = async (booking: BookingWithPatient) => {
    try {
      await api.put(`/bookings/${booking.id}/start`);
      toast("success", "Session started");
      load(); refreshNotifs();
    } catch (e) { toast("error", apiError(e)); }
  };

  const endSession = async (booking: BookingWithPatient) => {
    try {
      await api.put(`/bookings/${booking.id}/end`);
      load();
    } catch (e: any) {
      if (e.response?.data?.error?.includes("medical log")) {
        setActiveBooking(booking);
        setLogModalOpen(true);
      } else {
        toast("error", apiError(e));
      }
    }
  };

  const createLog = async () => {
    if (!activeBooking) return;
    setSaving(true);
    try {
      await api.post(`/patients/${activeBooking.patient_id}/logs`, {
        ...logForm,
        booking_id: activeBooking.id,
      });
      setLogModalOpen(false);
      setLogForm({ log_type: "Report", title: "", description: "" });
      await api.put(`/bookings/${activeBooking.id}/end`);
      toast("success", "Session completed");
      refreshNotifs();
      load();
    } catch (e) { toast("error", apiError(e)); }
    finally { setSaving(false); }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, "green" | "red" | "gray" | "brand"> = {
      booked: "brand", waiting: "green", in_session: "brand", completed: "gray",
    };
    return <Badge tone={map[status] || "gray"}>{status.replace("_", " ")}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-800">My Sessions</h2>
        <p className="text-sm text-slate-500">Manage your patient sessions</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">National ID</th>
              <th className="px-4 py-3">Age / Gender</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Booking Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && <tr><td colSpan={7} className="px-4 py-10 text-center"><Loader2 className="mx-auto animate-spin" size={20} /></td></tr>}
            {!loading && sessions.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">No sessions yet. Ask the receptionist to book patients for you.</td></tr>}
            {!loading && sessions.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">{s.patient_name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{s.patient_national_id}</td>
                <td className="px-4 py-3">{s.patient_age}y / {s.patient_gender}</td>
                <td className="px-4 py-3 text-slate-600">{s.patient_phone || "—"}</td>
                <td className="px-4 py-3">{new Date(s.booking_time).toLocaleString()}</td>
                <td className="px-4 py-3">{statusBadge(s.status)}</td>
                <td className="px-4 py-3 text-right">
                  {(s.status === "booked" || s.status === "waiting") && (
                    <button onClick={() => startSession(s)} className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700">
                      <Play size={14} /> Start
                    </button>
                  )}
                  {s.status === "in_session" && (
                    <button onClick={() => endSession(s)} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700">
                      <Square size={14} /> End
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={logModalOpen} title="Create Medical Log (Required to End Session)" onClose={() => setLogModalOpen(false)}>
        <div className="space-y-4">
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 ring-1 ring-amber-100">
            You must create at least one medical log before ending the session for <b>{activeBooking?.patient_name}</b>.
          </p>
          <Field label="Log Type">
            <select value={logForm.log_type} onChange={(e) => setLogForm({ ...logForm, log_type: e.target.value })} className={inputCls}>
              {LOG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Title"><input value={logForm.title} onChange={(e) => setLogForm({ ...logForm, title: e.target.value })} className={inputCls} /></Field>
          <Field label="Description"><textarea rows={3} value={logForm.description} onChange={(e) => setLogForm({ ...logForm, description: e.target.value })} className={inputCls} /></Field>
          <div className="flex justify-end gap-2">
            <button onClick={() => setLogModalOpen(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
            <button onClick={createLog} disabled={saving || !logForm.title} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {saving && <Loader2 size={16} className="animate-spin" />} Create & End Session
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
