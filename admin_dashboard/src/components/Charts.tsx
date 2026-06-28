import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyPoint } from "../mockData";
import { cn, formatNumber } from "./ui";

export type ChartMetric = "requests" | "uniqueUsers" | "sessions" | "avgRequestsPerChat" | "activeAssistants";

const metricLabels: Record<ChartMetric, string> = {
  requests: "Обращения",
  uniqueUsers: "Пользователи",
  sessions: "Чаты",
  avgRequestsPerChat: "Среднее в чате",
  activeAssistants: "Ассистенты"
};

export function TeamMetricChart({ data, metric }: { data: DailyPoint[]; metric: ChartMetric }) {
  const chartData = useMemo(
    () =>
      data.map((point) => ({
        day: point.day,
        label: new Date(point.day).toLocaleDateString("ru-RU", { day: "numeric", month: "short" }),
        value: point[metric]
      })),
    [data, metric]
  );

  return (
    <div className="h-[220px] min-w-0 w-full rounded-[14px] bg-transparent p-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 14, left: 4, bottom: 2 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={42} />
          <Tooltip
            cursor={{ stroke: "#ef4444", strokeDasharray: "4 4" }}
            contentStyle={{ borderRadius: 12, borderColor: "#fecaca", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)" }}
            labelFormatter={(_, payload) => (payload?.[0]?.payload?.day ? `Дата: ${payload[0].payload.day}` : "")}
            formatter={(value) => [formatNumber(Number(value)), metricLabels[metric]]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#ef4444"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#fff", stroke: "#ef4444", strokeWidth: 2 }}
            activeDot={{ r: 5, fill: "#ef4444", stroke: "#fff", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MiniTrend({ data, metric, className }: { data: DailyPoint[]; metric: ChartMetric; className?: string }) {
  const chartData = data.map((point) => ({ value: point[metric] }));
  return (
    <div className={cn("h-16 w-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <Area type="monotone" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.12} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
