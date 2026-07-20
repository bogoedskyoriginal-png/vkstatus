import { ChevronDown, ChevronsUpDown, Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { TeamAssistant } from "../mockData";
import { cn, formatNumber } from "./ui";

type SubordinationMode = "functional" | "administrative";

const administrativeManagers = ["Баранова Анна", "Медведев Олег", "Соловьева Ирина", "Титов Павел", "Яковлева Мария"];

export function AssistantTable({ assistants, mode = "functional" }: { assistants: TeamAssistant[]; mode?: SubordinationMode }) {
  const [query, setQuery] = useState("");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [groupExportOpen, setGroupExportOpen] = useState<string | null>(null);
  const [metricSort, setMetricSort] = useState<{ key: "requests" | "uniqueUsers" | "sessions" | "avgRequestsPerChat"; direction: "desc" | "asc" } | null>(null);
  const [expandedByOwner, setExpandedByOwner] = useState<Record<string, boolean>>({});

  const managerByAuthor: Record<string, string> = {
    "Смирнова Анна": "Есина Яна",
    "Кузнецова Мария": "Есина Яна",
    "Петрова Елена": "Плишкин Роман",
    "Никитин Сергей": "Плишкин Роман",
    "Васильева Дарья": "Васильев Михаил",
    "Егоров Максим": "Васильев Михаил"
  };

  const hash = (value: string) => value.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return assistants;
    return assistants.filter((assistant) => assistant.name.toLowerCase().includes(normalized));
  }, [assistants, query]);

  const grouped = useMemo(() => {
    const byOwner = new Map<string, TeamAssistant[]>();
    for (const assistant of filtered) {
      const manager = mode === "administrative" ? administrativeManagers[hash(assistant.owner) % administrativeManagers.length] : managerByAuthor[assistant.owner] ?? "Без группы";
      const current = byOwner.get(manager) ?? [];
      current.push(assistant);
      byOwner.set(manager, current);
    }

    const sortItems = (items: TeamAssistant[]) => {
      if (!metricSort) return items;
      const direction = metricSort.direction === "desc" ? -1 : 1;
      return [...items].sort((a, b) => {
        if (metricSort.key === "requests") return (a.requests - b.requests) * direction;
        if (metricSort.key === "uniqueUsers") return (a.uniqueUsers - b.uniqueUsers) * direction;
        if (metricSort.key === "sessions") return (a.sessions - b.sessions) * direction;
        return (a.avgRequestsPerChat - b.avgRequestsPerChat) * direction;
      });
    };

    const managerOrder = mode === "administrative" ? [...administrativeManagers] : ["Есина Яна", "Плишкин Роман", "Васильев Михаил", "Без группы"];
    return [...byOwner.entries()]
      .sort((a, b) => managerOrder.indexOf(a[0]) - managerOrder.indexOf(b[0]))
      .map(([owner, items]) => ({ owner, assistants: sortItems(items) }));
  }, [filtered, metricSort, mode]);

  const toggleSort = (key: "requests" | "uniqueUsers" | "sessions" | "avgRequestsPerChat") => {
    setMetricSort((current) => {
      if (!current || current.key !== key) return { key, direction: "desc" };
      return { key, direction: current.direction === "desc" ? "asc" : "desc" };
    });
  };

  const toggleOwner = (owner: string) => {
    setExpandedByOwner((current) => ({ ...current, [owner]: !current[owner] }));
  };

  const toggleAllOwners = () => {
    const owners = grouped.map((group) => group.owner);
    const shouldExpandAll = owners.some((owner) => !expandedByOwner[owner]);
    setExpandedByOwner(
      owners.reduce<Record<string, boolean>>((acc, owner) => {
        acc[owner] = shouldExpandAll;
        return acc;
      }, {})
    );
  };

  return (
    <div className="overflow-hidden rounded-[18px] border border-slate-200/80 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={toggleAllOwners}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            aria-label="Развернуть или свернуть все группы"
            title="Развернуть/свернуть все группы"
          >
            <ChevronsUpDown size={15} />
          </button>
          <label className="relative min-w-0 flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Введите название ассистента"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-900 outline-none transition focus:border-rose-300 focus:bg-white"
            />
          </label>
        </div>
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
                Скачать все подразделения CSV
              </button>
              <button type="button" onClick={() => setIsExportOpen(false)} className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">
                Скачать все подразделения XLSX
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div>
        <table className="w-full table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[22%]" />
            <col className="w-[14%]" />
            <col className="w-[12%]" />
            <col className="w-[12%]" />
            <col className="w-[12%]" />
          </colgroup>
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Ассистент</th>
              <th className="px-3 py-2.5 font-semibold">Автор</th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleSort("requests")} className="text-left">
                  Запросы
                </button>
              </th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleSort("uniqueUsers")} className="text-left">
                  Пользователи
                </button>
              </th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleSort("sessions")} className="text-left">
                  Чаты
                </button>
              </th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleSort("avgRequestsPerChat")} className="text-left">
                  Среднее
                </button>
              </th>
            </tr>
          </thead>
          {grouped.map(({ owner, assistants: ownerAssistants }) => {
            const isExpanded = !!expandedByOwner[owner];
            const requests = ownerAssistants.reduce((sum, item) => sum + item.requests, 0);
            const uniqueUsers = ownerAssistants.reduce((sum, item) => sum + item.uniqueUsers, 0);
            const sessions = ownerAssistants.reduce((sum, item) => sum + item.sessions, 0);
            const avg = sessions > 0 ? (requests / sessions).toFixed(1) : "0.0";

            return (
              <tbody key={owner} className="border-t border-slate-100">
                <tr className="bg-slate-50/80">
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => toggleOwner(owner)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <ChevronDown size={16} className={cn("transition", isExpanded ? "rotate-0" : "-rotate-90")} />
                      {owner}
                      <span className="ml-2 whitespace-nowrap text-xs font-medium text-slate-500">{ownerAssistants.length} асс.</span>
                    </button>
                  </td>
                  <td className="px-3 py-2 text-slate-600">Авторы группы</td>
                  <td className="px-3 py-2 font-semibold text-slate-900">{formatNumber(requests)}</td>
                  <td className="px-3 py-2 text-slate-700">{formatNumber(uniqueUsers)}</td>
                  <td className="px-3 py-2 text-slate-700">{formatNumber(sessions)}</td>
                  <td className="px-3 py-2 text-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span>{avg}</span>
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setGroupExportOpen((current) => (current === owner ? null : owner))}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                          title="Скачать статистику подразделения"
                          aria-label="Скачать статистику подразделения"
                        >
                          <Download size={13} />
                        </button>
                        {groupExportOpen === owner ? (
                          <div className="absolute right-0 top-[calc(100%+6px)] z-30 min-w-[210px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                            <button type="button" onClick={() => setGroupExportOpen(null)} className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">
                              Скачать команду CSV
                            </button>
                            <button type="button" onClick={() => setGroupExportOpen(null)} className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">
                              Скачать команду XLSX
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </td>
                </tr>
                {isExpanded
                  ? ownerAssistants.map((assistant, index) => (
                      <tr key={assistant.id} className="border-t border-slate-100">
                        <td className="px-3 py-2 font-semibold text-slate-900 break-words">
                          <span className="text-xs font-medium text-slate-500">{index + 1}.</span>{" "}
                          <span className="group relative inline-flex items-center">
                            <button type="button" className="max-w-full whitespace-nowrap text-left font-semibold text-slate-900 underline decoration-slate-300 underline-offset-2 hover:text-rose-700">
                              {assistant.name}
                            </button>
                            <span className="pointer-events-none absolute left-full top-1/2 z-20 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 shadow-sm group-hover:block">
                              Перейти в чат
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-2 text-slate-600">{assistant.owner}</td>
                        <td className="px-3 py-2 font-semibold text-slate-900">{formatNumber(assistant.requests)}</td>
                        <td className="px-3 py-2 text-slate-700">{formatNumber(assistant.uniqueUsers)}</td>
                        <td className="px-3 py-2 text-slate-700">{formatNumber(assistant.sessions)}</td>
                        <td className="px-3 py-2 text-slate-700">{assistant.avgRequestsPerChat.toFixed(1)}</td>
                      </tr>
                    ))
                  : null}
              </tbody>
            );
          })}
          {filtered.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm font-semibold text-slate-400">
                  Ассистенты не найдены
                </td>
              </tr>
            </tbody>
          ) : null}
        </table>
      </div>
    </div>
  );
}
