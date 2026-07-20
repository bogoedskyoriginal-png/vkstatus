import { ChevronDown, ChevronsUpDown, Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Employee } from "../mockData";
import { cn, formatNumber } from "./ui";

type SubordinationMode = "functional" | "administrative";

const functionalManagers = ["Есина Яна", "Плишкин Роман", "Васильев Михаил"];
const administrativeManagers = ["Кравцов Артем", "Миронова Юлия", "Семенов Игорь", "Воробьева Нина", "Фролов Денис"];

export function EmployeeTable({ employees, mode = "functional" }: { employees: Employee[]; mode?: SubordinationMode }) {
  const [query, setQuery] = useState("");
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [groupExportOpen, setGroupExportOpen] = useState<string | null>(null);
  const [metricSort, setMetricSort] = useState<{ key: "requests" | "sessions" | "uniqueAssistants" | "topAssistantRequests"; direction: "desc" | "asc" } | null>(null);
  const [expandedByManager, setExpandedByManager] = useState<Record<string, boolean>>({});

  const managersByGroup: Record<string, string> = {
    A: "Есина Яна",
    B: "Плишкин Роман",
    C: "Васильев Михаил"
  };

  const getGroup = (employee: Employee) => {
    if (employee.group) return employee.group;
    const sum = employee.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return ["A", "B", "C"][sum % 3];
  };

  const hash = (value: string) => value.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const getManager = (employee: Employee) => {
    if (mode === "administrative") {
      return administrativeManagers[hash(employee.id) % administrativeManagers.length];
    }
    const group = getGroup(employee);
    return employee.manager ?? managersByGroup[group];
  };

  const toFi = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length < 2) return name;
    return `${parts[1]} ${parts[0]}`;
  };

  const toInitialSurname = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length < 2) return name;
    const surname = parts[0];
    const firstName = parts[1];
    return `${firstName.charAt(0)}. ${surname}`;
  };

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return employees;
    return employees.filter((employee) => toFi(employee.name).toLowerCase().includes(normalized));
  }, [employees, query]);

  const grouped = useMemo(() => {
    const byManager = new Map<string, Employee[]>();
    for (const employee of filtered) {
      const manager = getManager(employee);
      const current = byManager.get(manager) ?? [];
      current.push(employee);
      byManager.set(manager, current);
    }

    const sortEmployees = (items: Employee[]) => {
      if (!metricSort) return items;
      const direction = metricSort.direction === "desc" ? -1 : 1;
      return [...items].sort((a, b) => {
        if (metricSort.key === "requests") return (a.requests - b.requests) * direction;
        if (metricSort.key === "sessions") return (a.sessions - b.sessions) * direction;
        if (metricSort.key === "uniqueAssistants") return (a.uniqueAssistants - b.uniqueAssistants) * direction;
        const aTop = [...a.topAssistants].sort((x, y) => y.requests - x.requests)[0]?.requests ?? 0;
        const bTop = [...b.topAssistants].sort((x, y) => y.requests - x.requests)[0]?.requests ?? 0;
        return (aTop - bTop) * direction;
      });
    };

    const managerOrder = mode === "administrative" ? administrativeManagers : functionalManagers;
    return managerOrder.map((manager) => ({
      manager,
      employees: sortEmployees(byManager.get(manager) ?? [])
    }));
  }, [filtered, metricSort, mode]);

  const toggleMetricSort = (key: "requests" | "sessions" | "uniqueAssistants" | "topAssistantRequests") => {
    setMetricSort((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "desc" };
      }
      return { key, direction: current.direction === "desc" ? "asc" : "desc" };
    });
  };

  const toggleManager = (manager: string) => {
    setExpandedByManager((current) => ({ ...current, [manager]: !current[manager] }));
  };

  const toggleAllManagers = () => {
    const managers = grouped.map((group) => group.manager);
    const shouldExpandAll = managers.some((manager) => !expandedByManager[manager]);
    setExpandedByManager(
      managers.reduce<Record<string, boolean>>((acc, manager) => {
        acc[manager] = shouldExpandAll;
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
            onClick={toggleAllManagers}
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
              placeholder="Введите ФИО сотрудника"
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
            <col className="w-[23%]" />
            <col className="w-[18%]" />
            <col className="w-[12%]" />
            <col className="w-[10%]" />
            <col className="w-[10%]" />
            <col className="w-[27%]" />
          </colgroup>
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2.5 font-semibold">ФИ</th>
              <th className="px-3 py-2.5 font-semibold">Подразделение</th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleMetricSort("requests")} className="text-left">
                  Обращения
                </button>
              </th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleMetricSort("sessions")} className="text-left">
                  Чаты
                </button>
              </th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleMetricSort("uniqueAssistants")} className="text-left">
                  Ассистенты
                </button>
              </th>
              <th className="px-3 py-2.5 font-semibold">
                <button type="button" onClick={() => toggleMetricSort("topAssistantRequests")} className="text-left">
                  Топ ассистент
                </button>
              </th>
            </tr>
          </thead>
          {grouped.map(({ manager, employees: managerEmployees }) => {
            const isExpanded = !!expandedByManager[manager];
            const groupRequests = managerEmployees.reduce((sum, employee) => sum + employee.requests, 0);
            const groupSessions = managerEmployees.reduce((sum, employee) => sum + employee.sessions, 0);
            const groupAssistants = managerEmployees.reduce((sum, employee) => sum + employee.uniqueAssistants, 0);
            const topAssistantByGroup = new Map<string, number>();
            for (const employee of managerEmployees) {
              for (const assistant of employee.topAssistants) {
                topAssistantByGroup.set(assistant.name, (topAssistantByGroup.get(assistant.name) ?? 0) + assistant.requests);
              }
            }
            const topAssistant = [...topAssistantByGroup.entries()].sort((a, b) => b[1] - a[1])[0];
            return (
              <tbody key={manager} className="border-t border-slate-100">
                <tr className="bg-slate-50/80">
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => toggleManager(manager)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <ChevronDown size={16} className={cn("transition", isExpanded ? "rotate-0" : "-rotate-90")} />
                      <span className="whitespace-nowrap" title={manager}>{toInitialSurname(manager)}</span>
                      <span className="ml-2 whitespace-nowrap text-xs font-medium text-slate-500">{managerEmployees.length} чел.</span>
                    </button>
                  </td>
                  <td className="px-3 py-2 text-slate-600">Контакт центр</td>
                  <td className="px-3 py-2 font-semibold text-slate-900">{formatNumber(groupRequests)}</td>
                  <td className="px-3 py-2 text-slate-700">{formatNumber(groupSessions)}</td>
                  <td className="px-3 py-2 text-slate-700">{formatNumber(groupAssistants)}</td>
                  <td className="px-3 py-2 text-slate-700 break-words leading-4">
                    <div className="flex items-center justify-between gap-2">
                      <span>{topAssistant ? topAssistant[0] : "-"}</span>
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setGroupExportOpen((current) => (current === manager ? null : manager))}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                          title="Скачать статистику подразделения"
                          aria-label="Скачать статистику подразделения"
                        >
                          <Download size={13} />
                        </button>
                        {groupExportOpen === manager ? (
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
                  ? managerEmployees.map((employee, index) => {
                      const topAssistant = [...employee.topAssistants].sort((a, b) => b.requests - a.requests)[0];
                      const shortEmployeeName = (() => {
                        const parts = employee.name.trim().split(/\s+/);
                        if (parts.length < 2) return employee.name;
                        return `${parts[0]} ${parts[1]}`;
                      })();
                      return (
                        <tr key={employee.id} className="border-t border-slate-100">
                          <td className="px-3 py-2 font-semibold text-slate-900">
                            <span className="text-xs font-medium text-slate-500">{index + 1}.</span>{" "}
                            <span className="group relative inline-flex items-center">
                              <button
                                type="button"
                                className="max-w-full whitespace-nowrap text-left font-semibold text-slate-900 underline decoration-slate-300 underline-offset-2 hover:text-rose-700"
                              >
                                {shortEmployeeName}
                              </button>
                              <span className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 shadow-sm group-hover:block">
                                Нажмите, чтобы перейти в профиль
                              </span>
                            </span>
                          </td>
                          <td className="px-3 py-2 text-slate-600">Контакт центр</td>
                          <td className="px-3 py-2 font-semibold text-slate-900">{formatNumber(employee.requests)}</td>
                          <td className="px-3 py-2 text-slate-700">{formatNumber(employee.sessions)}</td>
                          <td className="px-3 py-2 text-slate-700">{employee.uniqueAssistants}</td>
                          <td className="px-3 py-2 text-slate-700 break-words leading-4">
                            {topAssistant ? topAssistant.name : "-"}
                          </td>
                        </tr>
                      );
                    })
                  : null}
              </tbody>
            );
          })}
          {filtered.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm font-semibold text-slate-400">
                  Сотрудники не найдены
                </td>
              </tr>
            </tbody>
          ) : null}
        </table>
      </div>
    </div>
  );
}
