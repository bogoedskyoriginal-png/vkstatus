import { Bot, CalendarClock, ChevronDown, ChevronLeft, ChevronRight, MessagesSquare, Sparkles, UsersRound } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getMyAssistantsForPeriod, getMyAssistantsSummaryForPeriod, type DateRange, periodOptions, type PeriodFilter } from "../mockData";
import { TeamMetricChart, type ChartMetric } from "./Charts";
import { DateRangePicker } from "./DateRangePicker";
import { MyAssistantsTable } from "./MyAssistantsTable";
import { cn, DeltaBadge, formatNumber, Modal } from "./ui";

type MyKpiKey = "published" | "requests" | "sessions" | "uniqueUsers" | "avgRequestsPerChat";

type MyKpi = {
  key: MyKpiKey;
  label: string;
  value: string;
  icon: typeof Bot;
  note: string;
  percentDelta?: number;
  absoluteDelta?: number;
};

const chartMetricByKpi: Record<MyKpiKey, ChartMetric | null> = {
  published: null,
  requests: "requests",
  sessions: "sessions",
  uniqueUsers: "uniqueUsers",
  avgRequestsPerChat: "avgRequestsPerChat"
};

export function MyAiStatsModal({ onClose }: { onClose: () => void }) {
  const [period, setPeriod] = useState<PeriodFilter>("Эта неделя");
  const [dateRange, setDateRange] = useState<DateRange>({ from: "2026-04-01", to: "2026-06-24" });
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  const [activeKpi, setActiveKpi] = useState<MyKpiKey>("requests");
  const [metricScroll, setMetricScroll] = useState({ canLeft: false, canRight: true });
  const [infoTooltip, setInfoTooltip] = useState<{ text: string; left: number; top: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const limitedPeriodOptions = useMemo(() => periodOptions.filter((item) => item !== "Этот квартал"), []);
  const activeRange = period === "Выбрать период" ? dateRange : undefined;
  const assistants = getMyAssistantsForPeriod(period, activeRange);
  const summary = getMyAssistantsSummaryForPeriod(period, activeRange);

  const kpis: MyKpi[] = [
    {
      key: "published",
      label: "Опубликованные AI-ассистенты",
      value: formatNumber(summary.published),
      icon: Bot,
      note: "Количество опубликованных AI-ассистентов, созданных вами.",
      absoluteDelta: summary.deltas.published
    },
    {
      key: "requests",
      label: "Запросы",
      value: formatNumber(summary.requests),
      icon: Sparkles,
      note: "Количество запросов к вашим AI-ассистентам за выбранный период.",
      percentDelta: summary.deltas.requests
    },
    {
      key: "sessions",
      label: "Созданные чаты",
      value: formatNumber(summary.sessions),
      icon: MessagesSquare,
      note: "Количество чатов, созданных с вашими AI-ассистентами.",
      percentDelta: summary.deltas.sessions
    },
    {
      key: "uniqueUsers",
      label: "Уникальные пользователи",
      value: formatNumber(summary.uniqueUsers),
      icon: UsersRound,
      note: "Количество уникальных пользователей, взаимодействовавших с вашими ассистентами.",
      percentDelta: summary.deltas.uniqueUsers
    },
    {
      key: "avgRequestsPerChat",
      label: "Среднее количество запросов на чат",
      value: summary.avgRequestsPerChat.toFixed(1),
      icon: CalendarClock,
      note: "Среднее количество запросов на один чат для ваших AI-ассистентов.",
      percentDelta: summary.deltas.avgRequestsPerChat
    }
  ];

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
  }, [kpis.length]);

  const aggregatedTrend = useMemo(() => {
    if (assistants.length === 0) return [];
    return assistants[0].trend.map((point, index) => {
      const points = assistants.map((assistant) => assistant.trend[index]);
      const requests = points.reduce((sum, item) => sum + (item?.requests ?? 0), 0);
      const uniqueUsers = points.reduce((sum, item) => sum + (item?.uniqueUsers ?? 0), 0);
      const sessions = points.reduce((sum, item) => sum + (item?.sessions ?? 0), 0);
      return {
        day: point.day,
        requests,
        uniqueUsers,
        sessions,
        avgRequestsPerChat: sessions > 0 ? Number((requests / sessions).toFixed(1)) : 0,
        activeAssistants: summary.published
      };
    });
  }, [assistants, summary.published]);

  const chartMetric = chartMetricByKpi[activeKpi] ?? "requests";

  const periodLabel = period === "Выбрать период" ? `${dateRange.from} — ${dateRange.to}` : period;

  const scrollMetrics = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: direction === "left" ? -260 : 260, behavior: "smooth" });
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
    <Modal title="Моя AI-статистика" subtitle="Статистика использования созданных вами AI-ассистентов." onClose={onClose}>
      <div className="grid min-w-0 gap-4 text-[15px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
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
              <div className="absolute right-0 top-[calc(100%+8px)] z-30 min-w-[240px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                {limitedPeriodOptions.map((option) => (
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
        </div>

        {period === "Выбрать период" ? <DateRangePicker value={dateRange} onChange={setDateRange} /> : null}

        <div className="relative min-w-0 overflow-visible">
          <div ref={scrollRef} className="hide-scrollbar flex gap-2 overflow-x-auto pb-1 pr-1">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              const isActive = activeKpi === kpi.key;
              return (
                <button
                  key={kpi.key}
                  type="button"
                  onClick={() => setActiveKpi(kpi.key)}
                  className={cn(
                    "relative min-w-[190px] rounded-[16px] border bg-white p-2.5 text-left transition",
                    isActive ? "border-rose-500" : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-50 text-rose-500">
                      <Icon size={18} />
                    </span>
                    <div className="relative flex items-center gap-2">
                      {typeof kpi.percentDelta === "number" ? (
                        <DeltaBadge value={kpi.percentDelta} />
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-700">
                          +{kpi.absoluteDelta}
                        </span>
                      )}
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[11px] font-bold text-slate-500"
                        onMouseEnter={(event) => showInfoTooltip(event, kpi.note)}
                        onMouseLeave={() => setInfoTooltip(null)}
                      >
                        i
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900">{kpi.value}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">{kpi.label}</p>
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
          <div className="mb-2 flex flex-wrap gap-2">
            {(["requests", "sessions", "uniqueUsers", "avgRequestsPerChat"] as ChartMetric[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setActiveKpi(item === "requests" ? "requests" : item === "sessions" ? "sessions" : item === "uniqueUsers" ? "uniqueUsers" : "avgRequestsPerChat")}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-semibold",
                  chartMetric === item ? "border-rose-400 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-600"
                )}
              >
                {item === "requests" ? "Запросы" : item === "sessions" ? "Созданные чаты" : item === "uniqueUsers" ? "Уникальные пользователи" : "Среднее на чат"}
              </button>
            ))}
          </div>
          <TeamMetricChart data={aggregatedTrend} metric={chartMetric} />
        </div>

        <div className="min-w-0">
          <h3 className="mb-3 text-lg font-bold">AI-ассистенты</h3>
          <MyAssistantsTable assistants={assistants} metric={chartMetric} />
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
