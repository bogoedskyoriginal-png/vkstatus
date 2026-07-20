import { useEffect, useRef, useState } from "react";
import { Bot, ChevronDown, ChevronLeft, ChevronRight, MessagesSquare, Sparkles, UsersRound } from "lucide-react";
import {
  getAssistantDelta,
  getAssistantsForPeriod,
  getAssistantsSummaryForPeriod,
  periodOptions,
  type DateRange,
  type PeriodFilter
} from "../mockData";
import { AssistantTable } from "./AssistantTable";
import { TeamMetricChart, type ChartMetric } from "./Charts";
import { DateRangePicker } from "./DateRangePicker";
import { cn, DeltaBadge, formatNumber, Modal } from "./ui";

type AssistantSummaryMetric = {
  key: "total" | "requests" | "uniqueUsers" | "sessions";
  label: string;
  value: string;
  note: string;
  icon: typeof Bot;
  delta: number;
};

export function TeamAssistantsModal({ onClose }: { onClose: () => void }) {
  const [period, setPeriod] = useState<PeriodFilter>("Этот месяц");
  const [dateRange, setDateRange] = useState<DateRange>({ from: "2026-06-10", to: "2026-06-24" });
  const [subordinationMode, setSubordinationMode] = useState<"functional" | "administrative">("functional");
  const [metricScroll, setMetricScroll] = useState({ canLeft: false, canRight: true });
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  const [activeSummaryMetric, setActiveSummaryMetric] = useState<AssistantSummaryMetric["key"]>("requests");
  const [infoTooltip, setInfoTooltip] = useState<{ text: string; left: number; top: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRange = period === "Выбрать период" ? dateRange : undefined;
  const periodAssistants = getAssistantsForPeriod(period, activeRange);
  const periodSummary = getAssistantsSummaryForPeriod(period, activeRange);
  const [metric, setMetric] = useState<ChartMetric>("requests");

  const summaryMetrics: AssistantSummaryMetric[] = [
    { key: "total", label: "Всего AI-ассистентов", value: formatNumber(periodSummary.total), note: "Количество пользовательских ассистентов подразделения, имеющих статус " + '"Публичный"' + " на текущий момент.", icon: Bot, delta: getAssistantDelta(period, "total", activeRange) },
    { key: "requests", label: "Всего запросов", value: formatNumber(periodSummary.requests), note: "Количество сообщений, отправленных AI-ассистентам моей команды за выбранный период.", icon: Sparkles, delta: getAssistantDelta(period, "requests", activeRange) },
    { key: "uniqueUsers", label: "Уникальные пользователи", value: formatNumber(periodSummary.uniqueUsers), note: "Количество уникальных пользователей, взаимодействовавших с AI-ассистентами моей команды за выбранный период.", icon: UsersRound, delta: getAssistantDelta(period, "uniqueUsers", activeRange) },
    { key: "sessions", label: "Создано чатов", value: formatNumber(periodSummary.sessions), note: "Чаты с AI-ассистентами моей команды. Не учитываются чаты автора AI-ассистента.", icon: MessagesSquare, delta: getAssistantDelta(period, "sessions", activeRange) }
  ];

  const periodLabel = period === "Выбрать период" ? `${dateRange.from} — ${dateRange.to}` : period;

  useEffect(() => {
    if (activeSummaryMetric === "total") {
      setMetric("requests");
    } else if (activeSummaryMetric === "requests") {
      setMetric("requests");
    } else if (activeSummaryMetric === "uniqueUsers") {
      setMetric("uniqueUsers");
    } else if (activeSummaryMetric === "sessions") {
      setMetric("sessions");
    }
  }, [activeSummaryMetric]);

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
  }, [summaryMetrics.length]);

  const scrollMetrics = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: direction === "left" ? -260 : 260, behavior: "smooth" });
  };

  const chartPoints = periodAssistants[0]?.trend.map((point, index) => {
    const dayPoints = periodAssistants.map((assistant) => assistant.trend[index]);
    const requests = dayPoints.reduce((sum, p) => sum + (p?.requests ?? 0), 0);
    const uniqueUsers = dayPoints.reduce((sum, p) => sum + (p?.uniqueUsers ?? 0), 0);
    const sessions = dayPoints.reduce((sum, p) => sum + (p?.sessions ?? 0), 0);
    const avgRequestsPerChat = sessions > 0 ? Number((requests / sessions).toFixed(1)) : 0;

    return {
      day: point?.day ?? "",
      requests,
      uniqueUsers,
      sessions,
      avgRequestsPerChat,
      activeAssistants: periodSummary.total
    };
  }) ?? [];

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
    <Modal title="AI-ассистенты команды" subtitle="Карточки, метрики и детальная статистика по ассистентам" onClose={onClose}>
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
            {summaryMetrics.map((item) => {
              const Icon = item.icon;
              const showDownForDemo = item.key === "uniqueUsers";
              const badgeValue = showDownForDemo ? -Math.abs(item.delta) : item.delta;
              const isSelectable = item.key !== "total";
              const isActive = activeSummaryMetric === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={!isSelectable}
                  onClick={isSelectable ? () => setActiveSummaryMetric(item.key) : undefined}
                  className={cn(
                    "relative min-w-[170px] rounded-[16px] border bg-white p-2.5 text-left transition",
                    isActive ? "border-rose-500" : "border-slate-200 hover:border-slate-300",
                    !isSelectable ? "cursor-default" : "cursor-pointer"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-50 text-rose-500">
                      <Icon size={18} />
                    </span>
                    <div className="relative flex items-center gap-2">
                      <DeltaBadge value={badgeValue} animateDown={showDownForDemo} />
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[11px] font-bold text-slate-500"
                        onMouseEnter={(event) => showInfoTooltip(event, item.note)}
                        onMouseLeave={() => setInfoTooltip(null)}
                      >
                        i
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xl font-bold text-slate-900">{item.value}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">{item.label}</p>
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
          <TeamMetricChart data={chartPoints} metric={metric} />
        </div>

        <div className="min-w-0">
          <div className="mb-4">
            <h3 className="text-lg font-bold">Ассистенты команды</h3>
          </div>
          <AssistantTable assistants={periodAssistants} mode={subordinationMode} />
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
