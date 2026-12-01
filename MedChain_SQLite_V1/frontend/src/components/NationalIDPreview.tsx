import { useMemo } from "react";
import { CalendarDays, User as UserIcon, Hash, AlertTriangle, CheckCircle2 } from "lucide-react";

function parseNID(nid: string) {
  if (nid.length !== 14 || !/^\d{14}$/.test(nid)) return { valid: false as const };
  
  const centuryDigit = parseInt(nid[0], 10);
  if (centuryDigit !== 2 && centuryDigit !== 3) return { valid: false as const };

  const year = parseInt(nid.substring(1, 3), 10);
  const month = parseInt(nid.substring(3, 5), 10);
  const day = parseInt(nid.substring(5, 7), 10);

  if (month < 1 || month > 12 || day < 1 || day > 31) return { valid: false as const };

  const base = centuryDigit === 3 ? 2000 : 1900;
  const birth = new Date(Date.UTC(base + year, month - 1, day));
  
  if (birth.getUTCFullYear() !== base + year || birth.getUTCMonth() !== month - 1 || birth.getUTCDate() !== day) {
    return { valid: false as const };
  }

  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  if (now.getUTCMonth() < birth.getUTCMonth() ||
      (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate())) {
    age--;
  }

  const serialLastDigit = parseInt(nid[12], 10);
  const gender = serialLastDigit % 2 === 1 ? "Male" : "Female";

  return {
    valid: true as const,
    birthDate: birth.toISOString().slice(0, 10),
    age,
    gender,
    governorate: parseInt(nid.substring(7, 9), 10),
  };
}

export default function NationalIDPreview({ value }: { value: string }) {
  const result = useMemo(() => parseNID(value), [value]);

  if (value.length < 14) {
    return (
      <p className="mt-1 text-xs text-slate-400">Enter all 14 digits to preview date of birth, age and gender.</p>
    );
  }
  if (!result.valid) {
    return (
      <div className="mt-2 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 ring-1 ring-red-100">
        <AlertTriangle size={14} /> Invalid National ID format or date
      </div>
    );
  }
  return (
    <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-brand-50 p-3 ring-1 ring-brand-100">
      <div className="flex items-center gap-2 text-xs text-brand-800">
        <CalendarDays size={14} /><span><b>DOB:</b> {result.birthDate}</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-brand-800">
        <Hash size={14} /><span><b>Age:</b> {result.age}</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-brand-800">
        <UserIcon size={14} /><span><b>Gender:</b> {result.gender}</span>
      </div>
      <div className="col-span-3 flex items-center gap-1.5 text-[11px] text-brand-600">
        <CheckCircle2 size={12} /> Valid 14-digit format · Gov code {result.governorate}
      </div>
    </div>
  );
}
