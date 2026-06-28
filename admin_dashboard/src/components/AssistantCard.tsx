import { Bot, Sparkles } from "lucide-react";
import type { TeamAssistant } from "../mockData";
import { MiniTrend } from "./Charts";
import { cn, DeltaBadge, formatNumber } from "./ui";

export function AssistantCard({
  assistant,
  selected,
  onSelect
}: {
  assistant: TeamAssistant;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full rounded-[20px] border p-4 text-left transition",
        selected ? "border-slate-950 bg-slate-950 text-white shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cn("grid h-11 w-11 place-items-center rounded-2xl", selected ? "bg-white/10 text-white" : "bg-violet-50 text-violet-600")}>
            <Bot size={20} />
          </span>
          <div>
            <p className="font-bold">{assistant.name}</p>
            <p className={cn("mt-1 text-xs", selected ? "text-white/70" : "text-slate-500")}>{assistant.owner}</p>
          </div>
        </div>
        <DeltaBadge value={assistant.delta} />
      </div>
      <p className={cn("mt-3 text-sm leading-5", selected ? "text-white/80" : "text-slate-600")}>{assistant.description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {assistant.tags.map((tag) => (
          <span key={tag} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", selected ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600")}>
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <Metric label="Запросы" value={formatNumber(assistant.requests)} selected={selected} />
        <Metric label="Пользователи" value={formatNumber(assistant.uniqueUsers)} selected={selected} />
        <Metric label="Чаты" value={formatNumber(assistant.sessions)} selected={selected} />
      </div>
      <div className="mt-3">
        <MiniTrend data={assistant.trend} metric="requests" />
      </div>
    </button>
  );
}

function Metric({ label, value, selected }: { label: string; value: string; selected: boolean }) {
  return (
    <div className={cn("rounded-xl px-2 py-2", selected ? "bg-white/10" : "bg-slate-50")}>
      <p className={cn(selected ? "text-white/60" : "text-slate-500")}>{label}</p>
      <p className="mt-1 flex items-center gap-1 font-bold">
        <Sparkles size={12} />
        {value}
      </p>
    </div>
  );
}
