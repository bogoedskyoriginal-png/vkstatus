import { ChevronDown, Download, Search, Trophy } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import type { MyAssistantStat } from "../mockData";
import { TeamMetricChart, type ChartMetric } from "./Charts";
import { formatNumber } from "./ui";

export function MyAssistantsTable({
  assistants,
  metric
}: {
  assistants: MyAssistantStat[];
  metric: ChartMetric;
}) {
  const [query, setQuery] = useState("");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [expandedAssistantId, setExpandedAssistantId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return assistants;
    return assistants.filter((assistant) => assistant.name.toLowerCase().includes(normalized));
  }, [assistants, query]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => b.requests - a.requests), [filtered]);
  const leaderId = sorted[0]?.id;

  useEffect(() => {
    if (!expandedAssistantId) return;
    const exists = sorted.some((assistant) => assistant.id === expandedAssistantId);
    if (!exists) {
      setExpandedAssistantId(null);
    }
  }, [expandedAssistantId, sorted]);

  return (
    <div className="overflow-hidden rounded-[18px] border border-slate-200/80 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <label className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Введите название AI-ассистента"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-900 outline-none transition focus:border-rose-300 focus:bg-white"
          />
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsExportOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <Download size={16} />
          </button>
          {isExportOpen ? (
            <div className="absolute right-0 top-[calc(100%+8px)] z-30 min-w-[150px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <button type="button" onClick={() => setIsExportOpen(false)} className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">
                Скачать CSV
              </button>
              <button type="button" onClick={() => setIsExportOpen(false)} className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">
                Скачать XLSX
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div>
        <table className="w-full table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[16%]" />
            <col className="w-[14%]" />
          </colgroup>
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5 font-semibold">AI-ассистент</th>
              <th className="px-3 py-2.5 font-semibold">Запросы</th>
              <th className="px-3 py-2.5 font-semibold">Созданные чаты</th>
              <th className="px-3 py-2.5 font-semibold">Уникальные пользователи</th>
              <th className="px-3 py-2.5 font-semibold">Среднее на чат</th>
              <th className="px-3 py-2.5 font-semibold">Динамика запросов</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((assistant, index) => {
              const isLeader = assistant.id === leaderId;
              const isExpanded = expandedAssistantId === assistant.id;
              return (
                <Fragment key={assistant.id}>
                  <tr className={(isLeader ? "bg-rose-50/50 " : "") + "border-t border-slate-100"}>
                    <td className="px-3 py-2 text-slate-900">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedAssistantId((prev) => (prev === assistant.id ? null : assistant.id))}
                          className="grid h-6 w-6 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100"
                          aria-label={isExpanded ? "Свернуть детали" : "Развернуть детали"}
                        >
                          <ChevronDown size={14} className={isExpanded ? "rotate-180" : ""} />
                        </button>
                        <span className="text-xs font-medium text-slate-500">{index + 1}.</span>
                        <button
                          type="button"
                          onClick={() => setExpandedAssistantId((prev) => (prev === assistant.id ? null : assistant.id))}
                          className={(isExpanded ? "text-rose-700 " : "text-slate-900 ") + "group relative text-left font-semibold underline decoration-slate-300 underline-offset-2 hover:text-rose-700"}
                        >
                          {assistant.name}
                          <span className="pointer-events-none absolute left-full top-1/2 z-20 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 shadow-sm group-hover:block">
                            Показать детализацию
                          </span>
                        </button>
                        {isLeader ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                            <Trophy size={12} />
                            Лидер
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-900">{formatNumber(assistant.requests)}</td>
                    <td className="px-3 py-2 text-slate-700">{formatNumber(assistant.sessions)}</td>
                    <td className="px-3 py-2 text-slate-700">{formatNumber(assistant.uniqueUsers)}</td>
                    <td className="px-3 py-2 text-slate-700">{assistant.avgRequestsPerChat.toFixed(1)}</td>
                    <td className={"px-3 py-2 font-semibold " + (assistant.requestDelta >= 0 ? "text-emerald-600" : "text-rose-600")}>
                      {assistant.requestDelta >= 0 ? "+" : ""}
                      {assistant.requestDelta.toFixed(1)}%
                    </td>
                  </tr>
                  {isExpanded ? (
                    <tr className="border-t border-slate-100 bg-slate-50/70">
                      <td colSpan={6} className="px-3 py-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h4 className="text-sm font-bold text-slate-900">{assistant.name}</h4>
                              <p className="mt-1 text-xs text-slate-600">{assistant.description}</p>
                              <p className="mt-1 text-[11px] text-slate-500">Дата публикации: {assistant.publishedAt}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                              <InlineStat label="Запросы" value={formatNumber(assistant.requests)} />
                              <InlineStat label="Чаты" value={formatNumber(assistant.sessions)} />
                              <InlineStat label="Пользователи" value={formatNumber(assistant.uniqueUsers)} />
                              <InlineStat label="Среднее" value={assistant.avgRequestsPerChat.toFixed(1)} />
                            </div>
                          </div>
                          <div className="mt-3">
                            <TeamMetricChart data={assistant.trend} metric={metric} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm font-semibold text-slate-400">
                  AI-ассистенты не найдены
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InlineStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-2 py-1.5">
      <p className="text-[11px] text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}
