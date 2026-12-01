import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Eye, Loader2, FileText, Calendar, XCircle } from "lucide-react";
import { api, apiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import { Card, Modal, Field, inputCls, Badge } from "../components/ui";
import NationalIDPreview from "../components/NationalIDPreview";
import { Patient, BLOOD_TYPES, User, Booking } from "../types";

interface FormState {
  name: string; national_id: string; phone: string; blood_type: string;
  allergies: string; chronic_diseases: string; notes: string;
  emergency_contact_name: string; emergency_contact_phone: string; emergency_contact_relation: string;
}

const emptyForm: FormState = {
  name: "", national_id: "", phone: "", blood_type: "Unknown", allergies: "",
  chronic_diseases: "", notes: "", emergency_contact_name: "", emergency_contact_phone: "", emergency_contact_relation: "",
};

function splitList(s: string): string[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

export default function Patients() {
  const { user } = useAuth();
  const { toast } = useNotifications();
  const isAdmin = user?.role === "admin";
  const isDoctor = user?.role === "doctor";
  const isReceptionist = user?.role === "receptionist";
  const canEditClinical = isAdmin || isDoctor;
  const canEditBasic = isAdmin;
  const canDelete = isAdmin;
  const canCreate = isAdmin || isReceptionist;
  const canBook = isAdmin || isReceptionist;

  const [rows, setRows] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [patientBookingsOpen, setPatientBookingsOpen] = useState(false);
  const [patientBookings, setPatientBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [bookingForm, setBookingForm] = useState({ doctor_id: "", booking_time: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api.get<Patient[]>("/patients", { params: query ? { q: query } : {} })
      .then((r) => setRows(r.data))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false));
  };

  const loadDoctors = () => {
    api.get<User[]>("/doctors")
      .then((r) => setDoctors(r.data))
      .catch((e) => console.error("Failed to load doctors:", e));
  };

  useEffect(() => {
    load();
    if (canBook) loadDoctors();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(""); setModalOpen(true); };
  const openEdit = (p: Patient) => {
    setEditing(p);
    setForm({
      name: p.name, national_id: p.national_id, phone: p.phone || "",
      blood_type: p.blood_type || "Unknown",
      allergies: (p.allergies || []).join(", "),
      chronic_diseases: (p.chronic_diseases || []).join(", "),
      notes: p.notes || "",
      emergency_contact_name: p.emergency_contact_name || "",
      emergency_contact_phone: p.emergency_contact_phone || "",
      emergency_contact_relation: p.emergency_contact_relation || "",
    });
    setError(""); setModalOpen(true);
  };

  const openBooking = (p: Patient) => {
    setEditing(p);
    setBookingForm({ doctor_id: "", booking_time: new Date().toISOString().slice(0, 16) });
    setError(""); setBookingModalOpen(true);
  };

  const openPatientBookings = async (p: Patient) => {
    setEditing(p);
    setPatientBookingsOpen(true);
    setBookingsLoading(true);
    try {
      const res = await api.get<Booking[]>(`/patients/${p.id}/bookings`);
      setPatientBookings(res.data);
    } catch (e) {
      toast("error", apiError(e));
    } finally {
      setBookingsLoading(false);
    }
  };

  const cancelPatientBooking = async (b: Booking) => {
    if (!confirm(`Cancel booking for ${editing?.name} with Dr. ${b.doctor_name}?`)) return;
    try {
      await api.put(`/bookings/${b.id}/cancel`);
      toast("success", "Booking cancelled");
      openPatientBookings(editing!);
    } catch (e) {
      toast("error", apiError(e));
    }
  };

  const set = (k: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: k === "national_id" ? e.target.value.replace(/\D/g, "").slice(0, 14) : e.target.value }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true); setError("");
    const payload = { ...form, allergies: splitList(form.allergies), chronic_diseases: splitList(form.chronic_diseases) };
    try {
      if (editing) await api.put(`/patients/${editing.id}`, payload);
      else await api.post("/patients", payload);
      setModalOpen(false); load();
    } catch (ex) { setError(apiError(ex)); }
    finally { setSaving(false); }
  }

  async function saveBooking(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true); setError("");
    try {
      await api.post("/bookings", {
        patient_id: editing.id,
        doctor_id: parseInt(bookingForm.doctor_id, 10),
        booking_time: new Date(bookingForm.booking_time).toISOString(),
      });
      setBookingModalOpen(false);
      toast("success", "Booking created successfully!");
      load();
    } catch (ex) { setError(apiError(ex)); toast("error", apiError(ex)); }
    finally { setSaving(false); }
  }

  async function remove(p: Patient) {
    if (!confirm(`Delete patient "${p.name}"? This cannot be undone.`)) return;
    try { await api.delete(`/patients/${p.id}`); load(); }
    catch (ex) { toast("error", apiError(ex)); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Patient Directory</h2>
          <p className="text-sm text-slate-500">
            {isReceptionist ? "Basic registration & booking view." : isDoctor ? "Clinical workspace." : "Full administrative access."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 text-slate-400" size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name / NID / phone"
              className="w-56 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
          </div>
          {canCreate && (
            <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              <Plus size={16} /> Register Patient
            </button>
          )}
        </div>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">National ID</th>
              <th className="px-4 py-3">Age</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Phone</th>
              {!isReceptionist && <th className="px-4 py-3">Blood Type</th>}
              {!isReceptionist && <th className="px-4 py-3">Allergies</th>}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (<tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400"><Loader2 className="mx-auto animate-spin" size={20} /></td></tr>)}
            {!loading && rows.length === 0 && (<tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No patients found.</td></tr>)}
            {!loading && rows.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.national_id}</td>
                <td className="px-4 py-3">{p.age}</td>
                <td className="px-4 py-3">{p.gender}</td>
                <td className="px-4 py-3">{p.phone || "—"}</td>
                {!isReceptionist && <td className="px-4 py-3"><Badge tone="brand">{p.blood_type || "Unknown"}</Badge></td>}
                {!isReceptionist && <td className="px-4 py-3 text-slate-500">{(p.allergies || []).length ? p.allergies.join(", ") : "—"}</td>}
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {canBook && (
                      <button onClick={() => openBooking(p)} title="Book Appointment"
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 transition">
                        <Calendar size={14} /> Book
                      </button>
                    )}
                    {isAdmin && (
                      <button onClick={() => openPatientBookings(p)} title="View Bookings" className="rounded-md p-1.5 text-violet-600 hover:bg-violet-50">
                        <Calendar size={16} />
                      </button>
                    )}
                    <button onClick={() => { setEditing(p); setViewOpen(true); }} title="View" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><Eye size={16} /></button>
                    {canEditClinical && <button onClick={() => openEdit(p)} title="Edit" className="rounded-md p-1.5 text-brand-600 hover:bg-brand-50"><Pencil size={16} /></button>}
                    {canDelete && <button onClick={() => remove(p)} title="Delete" className="rounded-md p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Create / Edit Modal */}
      <Modal open={modalOpen} wide title={editing ? "Edit Patient" : "Register Patient"} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name *"><input required value={form.name} onChange={set("name")} disabled={!canEditBasic && !!editing} className={inputCls} placeholder="Ahmed Mohamed" /></Field>
            <Field label="National ID *"><input required value={form.national_id} onChange={set("national_id")} disabled={!canEditBasic && !!editing} className={inputCls} placeholder="14 digits" inputMode="numeric" /><NationalIDPreview value={form.national_id} /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set("phone")} disabled={!canEditBasic && !!editing} className={inputCls} placeholder="+20..." /></Field>
            <Field label="Emergency Contact Name"><input value={form.emergency_contact_name} onChange={set("emergency_contact_name")} disabled={!canEditBasic && !!editing} className={inputCls} /></Field>
            <Field label="Emergency Contact Phone"><input value={form.emergency_contact_phone} onChange={set("emergency_contact_phone")} disabled={!canEditBasic && !!editing} className={inputCls} /></Field>
            <Field label="Emergency Contact Relation"><input value={form.emergency_contact_relation} onChange={set("emergency_contact_relation")} disabled={!canEditBasic && !!editing} className={inputCls} placeholder="Spouse, Parent…" /></Field>
          </div>
          {canEditClinical ? (
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700"><FileText size={16} /> Clinical Data</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Blood Type"><select value={form.blood_type} onChange={set("blood_type")} className={inputCls}>{BLOOD_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}</select></Field>
                <Field label="Allergies (comma separated)"><input value={form.allergies} onChange={set("allergies")} className={inputCls} placeholder="Penicillin, Peanuts" /></Field>
                <Field label="Chronic Diseases (comma separated)"><input value={form.chronic_diseases} onChange={set("chronic_diseases")} className={inputCls} placeholder="Diabetes, Hypertension" /></Field>
              </div>
              <div className="mt-4"><Field label="Clinical Notes"><textarea rows={3} value={form.notes} onChange={set("notes")} className={inputCls} placeholder="Observations, treatment plan…" /></Field></div>
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-100">Receptionists register basic information only. Clinical fields are managed by doctors.</p>
          )}
          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={saving || form.national_id.length !== 14} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {saving && <Loader2 size={16} className="animate-spin" />} {editing ? "Save Changes" : "Create Patient"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Booking Modal */}
      <Modal open={bookingModalOpen} title={`Book Session for ${editing?.name}`} onClose={() => setBookingModalOpen(false)}>
        <form onSubmit={saveBooking} className="space-y-4">
          <Field label="Patient"><input disabled value={`${editing?.name} (${editing?.national_id})`} className={`${inputCls} bg-slate-50`} /></Field>
          <Field label="Doctor *">
            <select required value={bookingForm.doctor_id} onChange={(e) => setBookingForm({ ...bookingForm, doctor_id: e.target.value })} className={inputCls}>
              <option value="">-- Select a doctor --</option>
              {doctors.length === 0 && <option disabled>No active doctors available</option>}
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} {d.specialization ? `• ${d.specialization}` : ""} {d.room ? `• Room ${d.room}` : ""}
                </option>
              ))}
            </select>
            {doctors.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">No active doctors found. Please add doctors from the Staff Management page first.</p>
            )}
          </Field>
          <Field label="Booking Date & Time *">
            <input type="datetime-local" required value={bookingForm.booking_time} onChange={(e) => setBookingForm({ ...bookingForm, booking_time: e.target.value })} className={inputCls} />
          </Field>
          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setBookingModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={saving || !bookingForm.doctor_id} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {saving && <Loader2 size={16} className="animate-spin" />} Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Patient Bookings Modal (Admin only) */}
      <Modal open={patientBookingsOpen} wide title={`Bookings for ${editing?.name}`} onClose={() => setPatientBookingsOpen(false)}>
        {bookingsLoading ? (
          <div className="py-10 text-center"><Loader2 className="mx-auto animate-spin" size={24} /></div>
        ) : patientBookings.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No bookings for this patient.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Doctor</th>
                  <th className="px-3 py-2">Specialization</th>
                  <th className="px-3 py-2">Booking Time</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patientBookings.map((b) => {
                  const canCancel = b.status === "booked" || b.status === "waiting";
                  return (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-medium">{b.doctor_name}</td>
                      <td className="px-3 py-2 text-slate-600">{b.specialization || b.doctor_specialization || "—"}</td>
                      <td className="px-3 py-2">{new Date(b.booking_time).toLocaleString()}</td>
                      <td className="px-3 py-2">
                        <Badge tone={b.status === "booked" ? "brand" : b.status === "waiting" ? "green" : b.status === "cancelled" ? "red" : "gray"}>
                          {b.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right">
                        {canCancel && (
                          <button onClick={() => cancelPatientBooking(b)} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-100">
                            <XCircle size={12} /> Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* View Modal */}
      <Modal open={viewOpen} wide title="Patient Record" onClose={() => setViewOpen(false)}>
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Info label="Name" value={editing.name} />
            <Info label="National ID" value={editing.national_id} mono />
            <Info label="Date of Birth" value={editing.birth_date} />
            <Info label="Age" value={`${editing.age} years`} />
            <Info label="Gender" value={editing.gender} />
            <Info label="Phone" value={editing.phone || "—"} />
            {!isReceptionist && <Info label="Blood Type" value={editing.blood_type || "Unknown"} />}
            {!isReceptionist && <Info label="Allergies" value={(editing.allergies || []).join(", ") || "None recorded"} />}
            {!isReceptionist && <Info label="Chronic Diseases" value={(editing.chronic_diseases || []).join(", ") || "None recorded"} />}
            {!isReceptionist && <Info label="Clinical Notes" value={editing.notes || "None"} full />}
            <Info label="Emergency Contact" value={`${editing.emergency_contact_name || "—"} (${editing.emergency_contact_relation || "—"})`} />
            <Info label="Emergency Phone" value={editing.emergency_contact_phone || "—"} />
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value, mono = false, full = false }: { label: string; value: string; mono?: boolean; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-0.5 text-sm text-slate-800 ${mono ? "font-mono" : ""} whitespace-pre-wrap`}>{value}</p>
    </div>
  );
}
