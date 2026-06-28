import type { DateRange } from "../mockData";

export function DateRangePicker({ value, onChange }: { value: DateRange; onChange: (value: DateRange) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3">
      <label className="grid gap-1 text-sm">
        <span className="font-semibold text-slate-700">С</span>
        <input
          type="date"
          value={value.from}
          onChange={(event) => onChange({ ...value, from: event.target.value })}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3"
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-semibold text-slate-700">По</span>
        <input
          type="date"
          value={value.to}
          onChange={(event) => onChange({ ...value, to: event.target.value })}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3"
        />
      </label>
    </div>
  );
}
