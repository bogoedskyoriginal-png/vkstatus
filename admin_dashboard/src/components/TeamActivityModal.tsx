import { useEffect, useRef, useState } from "react";
import { Bot, ChevronDown, ChevronLeft, ChevronRight, MessagesSquare, Sparkles, UserCheck, UsersRound } from "lucide-react";
import {
  getEmployeesForPeriod,
  getTeamKpisForPeriod,
  getTrendForPeriod,
  periodOptions,
  type DateRange,
  type PeriodFilter
} from "../mockData";
import { TeamMetricChart, type ChartMetric } from "./Charts";
import { DateRangePicker } from "./DateRangePicker";
import { EmployeeTable } from "./EmployeeTable";
import { cn, DeltaBadge, formatNumber, Modal } from "./ui";

type TeamMetric = {
  key: ChartMetric;
  label: string;
  value: string;
  note: string;
  icon: typeof Sparkles;
  delta: number;
};

const metricTitle: Record<ChartMetric, string> = {
  requests: "Обращения к AI по дням",
  uniqueUsers: "Активные пользователи по дням",
  sessions: "Количество чатов по дням",
  avgRequestsPerChat: "Среднее обращений в чате по дням",
  activeAssistants: "Активные ассистенты по дням"
};

export function TeamActivityModal({ onClose }: { onClose: () => void }) {
  const [period, setPeriod] = useState<PeriodFilter>("Этот месяц");
  const [dateRange, setDateRange] = useState<DateRange>({ from: "2026-06-10", to: "2026-06-24" });
  const [subordinationMode, setSubordinationMode] = useState<"functional" | "administrative">("functional");
  const [activeMetric, setActiveMetric] = useState<ChartMetric>("requests");
  const [metricScroll, setMetricScroll] = useState({ canLeft: false, canRight: true });
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  const [infoTooltip, setInfoTooltip] = useState<{ text: string; left: number; top: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRange = period === "Выбрать период" ? dateRange : undefined;
  const kpis = getTeamKpisForPeriod(period, activeRange);
  const employees = getEmployeesForPeriod(period, activeRange);
  const trend = getTrendForPeriod(period, activeRange);

  const metrics: TeamMetric[] = [
    {
      key: "requests",
      label: "Обращения к AI",
      value: formatNumber(kpis.requests),
      note: "Количество сообщений, отправленных сотрудниками подразделения AI-ассистентам за выбранный период.",
      icon: Sparkles,
      delta: kpis.deltas.requests
    },
    {
      key: "uniqueUsers",
      label: "Активные пользователи",
      value: formatNumber(kpis.uniqueUsers),
      note: "Количество сотрудников подразделения, выполнивших хотя бы одно обращение к AI-ассистенту за выбранный период.",
      icon: UsersRound,
      delta: kpis.deltas.uniqueUsers
    },
    {
      key: "sessions",
      label: "Количество чатов",
      value: formatNumber(kpis.sessions),
      note: "Количество чатов, созданных сотрудниками подразделения за выбранный период.",
      icon: MessagesSquare,
      delta: kpis.deltas.sessions
    },
    {
      key: "avgRequestsPerChat",
      label: "Сообщений в среднем",
      value: kpis.avgRequestsPerChat.toFixed(1),
      note: "Среднее количество сообщений на одного активного пользователя за выбранный период. Рассчитывается как отношение количества обращений к AI к количеству активных пользователей.",
      icon: Bot,
      delta: kpis.deltas.avgRequestsPerChat
    },
    {
      key: "activeAssistants",
      label: "Активные AI-ассистенты",
      value: formatNumber(kpis.activeAssistants),
      note: "Количество AI-ассистентов, к которым было выполнено хотя бы одно обращение за выбранный период.",
      icon: UserCheck,
      delta: kpis.deltas.activeAssistants
    }
  ];

  const periodLabel = period === "Выбрать период" ? `${dateRange.from} — ${dateRange.to}` : period;

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const update = () => {
      setMetricScroll({
        canLeft: node.scrollLeft > 4,
        canRight: node.scrollLeft + node.clientWidth < node.scrollWidth - 4
      });
    };
    update();
    node.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      node.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [metrics.length]);

  const scrollMetrics = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: direction === "left" ? -280 : 280, behavior: "smooth" });
  };

  const showInfoTooltip = (event: React.MouseEvent<HTMLSpanElement>, text: string) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const tooltipWidth = 320;
    const tooltipHeight = 120;
    const margin = 12;
    const clampedLeft = Math.min(Math.max(rect.left + rect.width / 2 - tooltipWidth / 2, margin), window.innerWidth - tooltipWidth - margin);
    let top = rect.bottom + 8;
    if (top + tooltipHeight > window.innerHeight - margin) {
      top = Math.max(margin, rect.top - tooltipHeight - 8);
    }
    setInfoTooltip({ text, left: clampedLeft, top });
  };

  return (
    <Modal title="Активность команды" subtitle="Сводка по использованию Alfa AI в вашей команде" onClose={onClose}>
      <div className="grid min-w-0 gap-4 text-[15px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsPeriodOpen((open) => !open)}
                className="inline-flex h-10 min-w-[240px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800"
              >
                <span>{periodLabel}</span>
                <ChevronDown size={16} className={cn("transition", isPeriodOpen ? "rotate-180" : "")} />
              </button>
              {isPeriodOpen ? (
                <div className="absolute left-0 top-[calc(100%+8px)] z-30 min-w-[240px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  {periodOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setPeriod(option);
                        setIsPeriodOpen(false);
                      }}
                      className={cn(
                        "block w-full px-3 py-2 text-left text-sm transition",
                        period === option ? "bg-rose-50 text-rose-700" : "text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setSubordinationMode("functional")}
                className={cn(
                  "h-8 rounded-lg px-3 text-sm font-semibold transition",
                  subordinationMode === "functional" ? "bg-rose-50 text-rose-700" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                Функциональное
              </button>
              <button
                type="button"
                onClick={() => setSubordinationMode("administrative")}
                className={cn(
                  "h-8 rounded-lg px-3 text-sm font-semibold transition",
                  subordinationMode === "administrative" ? "bg-rose-50 text-rose-700" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                Административное
              </button>
            </div>
          </div>
        </div>

        {period === "Выбрать период" ? <DateRangePicker value={dateRange} onChange={setDateRange} /> : null}

        <div className="relative min-w-0 overflow-visible">
          <div ref={scrollRef} className="hide-scrollbar flex gap-2 overflow-x-auto pb-1 pr-1">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              const selected = activeMetric === metric.key;
              return (
                <button
                  key={metric.key}
                  type="button"
                  onClick={() => setActiveMetric(metric.key)}
                  className={cn(
                    "relative min-w-[170px] rounded-[16px] border bg-white p-2.5 text-left transition",
                    selected ? "border-rose-500" : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-50 text-rose-500">
                      <Icon size={18} />
                    </span>
                    <div className="relative flex items-center gap-2">
                      <DeltaBadge value={metric.delta} />
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[11px] font-bold text-slate-500"
                        onMouseEnter={(event) => showInfoTooltip(event, metric.note)}
                        onMouseLeave={() => setInfoTooltip(null)}
                      >
                        i
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900">{metric.value}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">{metric.label}</p>
                </button>
              );
            })}
          </div>
          {metricScroll.canLeft ? (
            <button type="button" onClick={() => scrollMetrics("left")} className="absolute left-0 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white shadow-md">
              <ChevronLeft size={18} />
            </button>
          ) : null}
          {metricScroll.canRight ? (
            <button type="button" onClick={() => scrollMetrics("right")} className="absolute right-0 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white shadow-md">
              <ChevronRight size={18} />
            </button>
          ) : null}
        </div>

        <div className="min-w-0">
          <TeamMetricChart data={trend} metric={activeMetric} />
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">Сотрудники команды</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{employees.length} человек</span>
          </div>
          <EmployeeTable employees={employees} mode={subordinationMode} />
        </div>

        {infoTooltip ? (
          <div
            className="pointer-events-none fixed z-[120] w-[320px] rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium leading-5 text-slate-700 shadow-lg"
            style={{ left: infoTooltip.left, top: infoTooltip.top }}
          >
            {infoTooltip.text}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
