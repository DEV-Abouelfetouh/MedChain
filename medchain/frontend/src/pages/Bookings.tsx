import { useEffect, useState } from "react";
import { Loader2, XCircle } from "lucide-react";
import { api, apiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { Card, Badge } from "../components/ui";
import { Booking } from "../types";

export default function Bookings() {
  const { user } = useAuth();
  const { toast, refresh: refreshNotifs } = useNotifications();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api.get<Booking[]>("/bookings")
      .then((r) => setBookings(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const statusBadge = (status: string) => {
    const map: Record<string, "green" | "red" | "gray" | "brand"> = {
      booked: "brand", waiting: "green", in_session: "brand", completed: "gray", cancelled: "red",
    };
    return <Badge tone={map[status] || "gray"}>{status.replace("_", " ")}</Badge>;
  };

  const markArrived = async (id: number) => {
    try {
      await api.put(`/bookings/${id}/arrive`);
      toast("success", "Patient marked as arrived");
      load(); refreshNotifs();
    } catch (e) { toast("error", apiError(e)); }
  };

  const cancelBooking = async (b: Booking) => {
    const msg = user?.role === "admin"
      ? `Cancel booking for ${b.patient_name} with Dr. ${b.doctor_name}?`
      : `Cancel booking for ${b.patient_name}?`;
    if (!confirm(msg)) return;
    try {
      await api.put(`/bookings/${b.id}/cancel`);
      toast("success", "Booking cancelled successfully");
      load(); refreshNotifs();
    } catch (e) { toast("error", apiError(e)); }
  };

  const canCancel = (b: Booking) => {
    if (user?.role === "receptionist") return b.status === "booked";
    if (user?.role === "admin") return b.status === "booked" || b.status === "waiting";
    return false;
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Bookings</h2>
        <p className="text-sm text-slate-500">All scheduled appointments</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Specialization</th>
              <th className="px-4 py-3">Booking Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Arrived</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && <tr><td colSpan={7} className="px-4 py-10 text-center"><Loader2 className="mx-auto animate-spin" size={20} /></td></tr>}
            {!loading && bookings.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">No bookings yet.</td></tr>}
            {!loading && bookings.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-800">{b.patient_name || "Unknown"}</div>
                  {b.patient_national_id && <div className="font-mono text-[10px] text-slate-400">{b.patient_national_id}</div>}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-800">{b.doctor_name || "Unknown"}</div>
                  {b.doctor_room && <div className="text-[10px] text-slate-400">Room {b.doctor_room}</div>}
                </td>
                <td className="px-4 py-3 text-slate-600">{b.specialization || b.doctor_specialization || "—"}</td>
                <td className="px-4 py-3">{new Date(b.booking_time).toLocaleString()}</td>
                <td className="px-4 py-3">{statusBadge(b.status)}</td>
                <td className="px-4 py-3">{b.arrived_at ? new Date(b.arrived_at).toLocaleTimeString() : "—"}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    {user?.role === "receptionist" && b.status === "booked" && (
                      <button onClick={() => markArrived(b.id)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Mark Arrived</button>
                    )}
                    {canCancel(b) && (
                      <button onClick={() => cancelBooking(b)} title="Cancel Booking" className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-100">
                        <XCircle size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
