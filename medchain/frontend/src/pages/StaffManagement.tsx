import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { api, apiError } from "../api/client";
import { Card, Modal, Field, inputCls, Badge } from "../components/ui";
import NationalIDPreview from "../components/NationalIDPreview";
import { User } from "../types";

type Kind = "doctors" | "receptionists" | "admins";

interface StaffForm {
  name: string; national_id: string; password: string; email: string; phone: string;
  status: string; specialization: string; room: string;
}
const emptyStaff: StaffForm = { name: "", national_id: "", password: "", email: "", phone: "", status: "active", specialization: "", room: "" };

const META: Record<Kind, { title: string; showStatus: boolean; showClinical: boolean }> = {
  doctors: { title: "Doctors", showStatus: true, showClinical: true },
  receptionists: { title: "Receptionists", showStatus: true, showClinical: false },
  admins: { title: "Administrators", showStatus: false, showClinical: false },
};

export default function StaffManagement({ kind }: { kind: Kind }) {
  const meta = META[kind];
  const [rows, setRows] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<StaffForm>(emptyStaff);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    api.get<User[]>(`/staff/${kind}`).then((r) => setRows(r.data)).catch((e) => setError(apiError(e))).finally(() => setLoading(false));
  };
  useEffect(load, [kind]);

  const openCreate = () => { setEditing(null); setForm(emptyStaff); setError(""); setOpen(true); };
  const openEdit = (u: User) => {
    setEditing(u);
    setForm({
      name: u.name, national_id: u.national_id, password: "", email: u.email || "", phone: u.phone || "",
      status: u.status || "active", specialization: u.specialization || "", room: u.room || "",
    });
    setError(""); setOpen(true);
  };

  const set = (k: keyof StaffForm) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: k === "national_id" ? e.target.value.replace(/\D/g, "").slice(0, 14) : e.target.value }));

  async function save(e: FormEvent) {
    e.preventDefault(); setSaving(true); setError("");
    const payload: Record<string, string> = {
      name: form.name, national_id: form.national_id, email: form.email, phone: form.phone,
    };
    if (form.password) payload.password = form.password;
    if (meta.showStatus) payload.status = form.status;
    if (meta.showClinical) { payload.specialization = form.specialization; payload.room = form.room; }
    try {
      if (editing) await api.put(`/staff/${kind}/${editing.id}`, payload);
      else await api.post(`/staff/${kind}`, payload);
      setOpen(false); load();
    } catch (ex) { setError(apiError(ex)); } finally { setSaving(false); }
  }

  async function remove(u: User) {
    if (!confirm(`Remove ${meta.title.toLowerCase().replace(/s$/, "")} "${u.name}"?`)) return;
    try { await api.delete(`/staff/${kind}/${u.id}`); load(); } catch (ex) { alert(apiError(ex)); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{meta.title}</h2>
          <p className="text-sm text-slate-500">Manage accounts, activation status and credentials.</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          <Plus size={16} /> Add {meta.title.replace(/s$/, "")}
        </button>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th><th className="px-4 py-3">National ID</th>
              <th className="px-4 py-3">Email</th><th className="px-4 py-3">Phone</th>
              {meta.showClinical && <th className="px-4 py-3">Specialization</th>}
              {meta.showClinical && <th className="px-4 py-3">Room</th>}
              {meta.showStatus && <th className="px-4 py-3">Status</th>}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400"><Loader2 className="mx-auto animate-spin" size={20} /></td></tr>}
            {!loading && rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No {meta.title.toLowerCase()} yet.</td></tr>}
            {!loading && rows.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">{u.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.national_id}</td>
                <td className="px-4 py-3 text-slate-600">{u.email || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{u.phone || "—"}</td>
                {meta.showClinical && <td className="px-4 py-3">{u.specialization || "—"}</td>}
                {meta.showClinical && <td className="px-4 py-3">{u.room || "—"}</td>}
                {meta.showStatus && <td className="px-4 py-3"><Badge tone={u.status === "active" ? "green" : "gray"}>{u.status}</Badge></td>}
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => openEdit(u)} className="rounded-md p-1.5 text-brand-600 hover:bg-brand-50"><Pencil size={16} /></button>
                    <button onClick={() => remove(u)} className="rounded-md p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={open} wide title={`${editing ? "Edit" : "Add"} ${meta.title.replace(/s$/, "")}`} onClose={() => setOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name *"><input required value={form.name} onChange={set("name")} className={inputCls} /></Field>
            <Field label="National ID *"><input required value={form.national_id} onChange={set("national_id")} className={inputCls} inputMode="numeric" placeholder="14 digits" /><NationalIDPreview value={form.national_id} /></Field>
            <Field label={editing ? "New Password (optional)" : "Password *"}>
              <input type="password" required={!editing} value={form.password} onChange={set("password")} className={inputCls} placeholder={editing ? "leave blank to keep current" : "min 4 chars"} />
            </Field>
            <Field label="Email"><input type="email" value={form.email} onChange={set("email")} className={inputCls} /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set("phone")} className={inputCls} /></Field>
            {meta.showClinical && <Field label="Specialization"><input value={form.specialization} onChange={set("specialization")} className={inputCls} placeholder="Cardiology" /></Field>}
            {meta.showClinical && <Field label="Room"><input value={form.room} onChange={set("room")} className={inputCls} placeholder="R-204" /></Field>}
            {meta.showStatus && (
              <Field label="Status">
                <select value={form.status} onChange={set("status")} className={inputCls}>
                  <option value="active">Active</option><option value="inactive">Inactive</option>
                </select>
              </Field>
            )}
          </div>
          {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
            <button type="submit" disabled={saving || form.national_id.length !== 14} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {saving && <Loader2 size={16} className="animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
