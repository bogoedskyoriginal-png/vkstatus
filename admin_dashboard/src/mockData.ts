export type PeriodFilter = "Эта неделя" | "Этот месяц" | "Этот квартал" | "Выбрать период";

export type DateRange = {
  from: string;
  to: string;
};

export type DailyPoint = {
  day: string;
  requests: number;
  uniqueUsers: number;
  sessions: number;
  avgRequestsPerChat: number;
  activeAssistants: number;
};

export type EmployeeAssistantUsage = {
  name: string;
  requests: number;
};

export type Employee = {
  id: string;
  name: string;
  role: string;
  department: string;
  manager?: string;
  group?: "A" | "B" | "C";
  requests: number;
  sessions: number;
  uniqueAssistants: number;
  topAssistants: EmployeeAssistantUsage[];
  delta: number;
};

export type TeamAssistant = {
  id: string;
  name: string;
  description: string;
  owner: string;
  requests: number;
  uniqueUsers: number;
  sessions: number;
  avgRequestsPerChat: number;
  trend: DailyPoint[];
  delta: number;
  tags: string[];
};

export const periodOptions: PeriodFilter[] = ["Эта неделя", "Этот месяц", "Этот квартал", "Выбрать период"];

const employeesBase: Employee[] = [
  {
    id: "e1",
    name: "Смирнова Анна",
    role: "Старший специалист",
    department: "Контакт центр",
    manager: "Есина Яна",
    group: "A",
    requests: 184,
    sessions: 42,
    uniqueAssistants: 5,
    topAssistants: [
      { name: "Аналитик отчётов", requests: 68 },
      { name: "HR-помощник", requests: 41 }
    ],
    delta: 12.4
  },
  {
    id: "e2",
    name: "Волков Игорь",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Есина Яна",
    group: "A",
    requests: 156,
    sessions: 37,
    uniqueAssistants: 4,
    topAssistants: [
      { name: "Аналитик отчётов", requests: 72 },
      { name: "Юридический советник", requests: 28 }
    ],
    delta: 8.1
  },
  {
    id: "e3",
    name: "Кузнецова Мария",
    role: "Специалист поддержки",
    department: "Контакт центр",
    manager: "Есина Яна",
    group: "A",
    requests: 221,
    sessions: 51,
    uniqueAssistants: 6,
    topAssistants: [
      { name: "Product coach", requests: 88 },
      { name: "Копирайтер", requests: 54 }
    ],
    delta: 18.6
  },
  {
    id: "e4",
    name: "Орлов Дмитрий",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Есина Яна",
    group: "A",
    requests: 132,
    sessions: 29,
    uniqueAssistants: 3,
    topAssistants: [
      { name: "Code reviewer", requests: 61 },
      { name: "Документатор API", requests: 33 }
    ],
    delta: -3.2
  },
  {
    id: "e5",
    name: "Петрова Елена",
    role: "Специалист поддержки",
    department: "Контакт центр",
    manager: "Плишкин Роман",
    group: "B",
    requests: 98,
    sessions: 24,
    uniqueAssistants: 3,
    topAssistants: [
      { name: "HR-помощник", requests: 52 },
      { name: "Онбординг-бот", requests: 21 }
    ],
    delta: 5.7
  },
  {
    id: "e6",
    name: "Никитин Сергей",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Плишкин Роман",
    group: "B",
    requests: 203,
    sessions: 46,
    uniqueAssistants: 5,
    topAssistants: [
      { name: "SQL-генератор", requests: 79 },
      { name: "Аналитик отчётов", requests: 44 }
    ],
    delta: 14.2
  },
  {
    id: "e7",
    name: "Романова Ольга",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Плишкин Роман",
    group: "B",
    requests: 74,
    sessions: 18,
    uniqueAssistants: 2,
    topAssistants: [
      { name: "HR-помощник", requests: 33 },
      { name: "Копирайтер", requests: 19 }
    ],
    delta: 3.7
  },
  {
    id: "e8",
    name: "Соколов Павел",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Плишкин Роман",
    group: "B",
    requests: 0,
    sessions: 0,
    uniqueAssistants: 0,
    topAssistants: [],
    delta: -1.4
  },
  {
    id: "e9",
    name: "Васильева Дарья",
    role: "Специалист поддержки",
    department: "Контакт центр",
    manager: "Васильев Михаил",
    group: "C",
    requests: 165,
    sessions: 40,
    uniqueAssistants: 4,
    topAssistants: [
      { name: "SQL-генератор", requests: 58 },
      { name: "Аналитик отчётов", requests: 36 }
    ],
    delta: 9.8
  },
  {
    id: "e10",
    name: "Егоров Максим",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Васильев Михаил",
    group: "C",
    requests: 121,
    sessions: 31,
    uniqueAssistants: 3,
    topAssistants: [
      { name: "Code reviewer", requests: 42 },
      { name: "Product coach", requests: 26 }
    ],
    delta: 5.2
  },
  {
    id: "e11",
    name: "Кириллова Нина",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Васильев Михаил",
    group: "C",
    requests: 56,
    sessions: 13,
    uniqueAssistants: 2,
    topAssistants: [
      { name: "HR-помощник", requests: 24 },
      { name: "Копирайтер", requests: 11 }
    ],
    delta: 2.1
  },
  {
    id: "e12",
    name: "Зимин Константин",
    role: "Оператор",
    department: "Контакт центр",
    manager: "Васильев Михаил",
    group: "C",
    requests: 0,
    sessions: 0,
    uniqueAssistants: 0,
    topAssistants: [],
    delta: -2.6
  }
];

const firstNames = [
  "Андрей",
  "Марина",
  "Павел",
  "Екатерина",
  "Олег",
  "Светлана",
  "Никита",
  "Татьяна",
  "Роман",
  "Ирина",
  "Глеб",
  "Юлия",
  "Артем",
  "Виктория",
  "Даниил",
  "Людмила",
  "Максим",
  "Оксана",
  "Федор",
  "Алина",
  "Илья",
  "Полина",
  "Степан",
  "Дарья"
];

const lastNames = [
  "Крылов",
  "Селезнева",
  "Громов",
  "Лазарева",
  "Климов",
  "Беляева",
  "Орехов",
  "Ковалева",
  "Баранов",
  "Новикова",
  "Сафонов",
  "Рябинина",
  "Гусев",
  "Полякова",
  "Карпов",
  "Жукова",
  "Ефремов",
  "Левина",
  "Корнилов",
  "Игнатова",
  "Морозов",
  "Денисова",
  "Чистяков",
  "Богданова"
];

const managerByBucket = ["Есина Яна", "Плишкин Роман", "Васильев Михаил"] as const;
const groupByManager: Record<(typeof managerByBucket)[number], "A" | "B" | "C"> = {
  "Есина Яна": "A",
  "Плишкин Роман": "B",
  "Васильев Михаил": "C"
};

const extraEmployeesPerManager = 32;
const extraEmployees: Employee[] = managerByBucket.flatMap((manager, managerIndex) =>
  Array.from({ length: extraEmployeesPerManager }, (_, innerIndex) => {
    const index = managerIndex * extraEmployeesPerManager + innerIndex;
    const group = groupByManager[manager];
    const active = index % 6 !== 0;
    const baseRequests = 44 + (index * 11) % 190;
    const requests = active ? baseRequests : 0;
    const sessions = active ? Math.max(7, Math.round(baseRequests * 0.23)) : 0;
    const uniqueAssistants = active ? 2 + (index % 4) : 0;
    const first = firstNames[index % firstNames.length];
    const last = lastNames[(index * 3) % lastNames.length];
    const suffix = Math.floor(index / firstNames.length) + 1;

    return {
      id: `e${index + 13}`,
      name: `${last} ${first}${suffix > 1 ? ` ${suffix}` : ""}`,
      role: active ? "Оператор" : "Оператор (неактивен)",
      department: "Контакт центр",
      manager,
      group,
      requests,
      sessions,
      uniqueAssistants,
      topAssistants: active
        ? [
            { name: "Аналитик отчётов", requests: Math.max(7, Math.round(baseRequests * 0.33)) },
            { name: "HR-помощник", requests: Math.max(4, Math.round(baseRequests * 0.2)) }
          ]
        : [],
      delta: active ? Number((2 + (index % 8) * 1.1).toFixed(1)) : -Number((1 + (index % 4) * 0.7).toFixed(1))
    };
  })
);

const allEmployees = [...employeesBase, ...extraEmployees];

const assistantsBase: TeamAssistant[] = [
  {
    id: "a1",
    name: "Аналитик отчётов",
    description: "Готовит сводки, строит таблицы и объясняет метрики по запросу.",
    owner: "Смирнова Анна",
    requests: 842,
    uniqueUsers: 126,
    sessions: 214,
    avgRequestsPerChat: 3.9,
    trend: buildTrend(842, 126, 214, 8, 12),
    delta: 11.3,
    tags: ["Аналитика", "Отчёты"]
  },
  {
    id: "a2",
    name: "HR-помощник",
    description: "Отвечает на вопросы по отпускам, бенефитам и внутренним регламентам.",
    owner: "Петрова Елена",
    requests: 615,
    uniqueUsers: 98,
    sessions: 171,
    avgRequestsPerChat: 3.6,
    trend: buildTrend(615, 98, 171, 6, 10),
    delta: 7.8,
    tags: ["HR", "Поддержка"]
  },
  {
    id: "a3",
    name: "Product coach",
    description: "Помогает формулировать гипотезы, user stories и критерии успеха.",
    owner: "Кузнецова Мария",
    requests: 488,
    uniqueUsers: 74,
    sessions: 132,
    avgRequestsPerChat: 3.7,
    trend: buildTrend(488, 74, 132, 5, 9),
    delta: 16.1,
    tags: ["Продукт", "Стратегия"]
  },
  {
    id: "a4",
    name: "Code reviewer",
    description: "Проверяет diff, предлагает улучшения и объясняет best practices.",
    owner: "Никитин Сергей",
    requests: 392,
    uniqueUsers: 61,
    sessions: 118,
    avgRequestsPerChat: 3.3,
    trend: buildTrend(392, 61, 118, 4, 8),
    delta: 4.5,
    tags: ["Разработка", "Качество"]
  },
  {
    id: "a5",
    name: "Копирайтер",
    description: "Пишет тексты для рассылок, лендингов и внутренних коммуникаций.",
    owner: "Васильева Дарья",
    requests: 356,
    uniqueUsers: 55,
    sessions: 104,
    avgRequestsPerChat: 3.4,
    trend: buildTrend(356, 55, 104, 4, 7),
    delta: 9.2,
    tags: ["Контент", "Маркетинг"]
  },
  {
    id: "a6",
    name: "SQL-генератор",
    description: "Строит SQL-запросы по описанию задачи и объясняет логику.",
    owner: "Егоров Максим",
    requests: 441,
    uniqueUsers: 67,
    sessions: 121,
    avgRequestsPerChat: 3.6,
    trend: buildTrend(441, 67, 121, 5, 8),
    delta: 13.4,
    tags: ["Data", "SQL"]
  }
];

function buildTrend(totalRequests: number, totalUsers: number, totalSessions: number, assistants: number, days: number): DailyPoint[] {
  const points: DailyPoint[] = [];
  const base = new Date("2026-06-10");
  for (let i = 0; i < days; i++) {
    const date = new Date(base);
    date.setDate(base.getDate() + i);
    const factor = 0.7 + Math.sin(i / 2) * 0.15 + i * 0.03;
    points.push({
      day: date.toISOString().slice(0, 10),
      requests: Math.round((totalRequests / days) * factor),
      uniqueUsers: Math.round((totalUsers / days) * (0.85 + i * 0.02)),
      sessions: Math.round((totalSessions / days) * factor),
      avgRequestsPerChat: Number((3.2 + (i % 3) * 0.2).toFixed(1)),
      activeAssistants: assistants - (i % 2)
    });
  }
  return points;
}

function periodScale(period: PeriodFilter) {
  switch (period) {
    case "Эта неделя":
      return 0.28;
    case "Этот месяц":
      return 1;
    case "Этот квартал":
      return 2.6;
    default:
      return 1;
  }
}

function scaleNumber(value: number, scale: number) {
  if (value === 0) return 0;
  return Math.max(1, Math.round(value * scale));
}

export function getEmployeesForPeriod(period: PeriodFilter, range?: DateRange): Employee[] {
  const scale = range ? customRangeScale(range) : periodScale(period);
  return allEmployees.map((employee) => ({
    ...employee,
    requests: scaleNumber(employee.requests, scale),
    sessions: scaleNumber(employee.sessions, scale),
    topAssistants: employee.topAssistants.map((item) => ({
      ...item,
      requests: scaleNumber(item.requests, scale)
    }))
  }));
}

export function getTeamKpisForPeriod(period: PeriodFilter, range?: DateRange) {
  const employees = getEmployeesForPeriod(period, range);
  const requests = employees.reduce((sum, item) => sum + item.requests, 0);
  const sessions = employees.reduce((sum, item) => sum + item.sessions, 0);
  const uniqueUsers = employees.length;
  const activeAssistants = assistantsBase.length;
  return {
    requests,
    uniqueUsers,
    sessions,
    avgRequestsPerChat: Number((requests / Math.max(sessions, 1)).toFixed(1)),
    activeAssistants,
    deltas: {
      requests: 12.8,
      uniqueUsers: 6.4,
      sessions: 9.1,
      avgRequestsPerChat: 2.3,
      activeAssistants: 4.0
    }
  };
}

export function getTrendForPeriod(period: PeriodFilter, range?: DateRange): DailyPoint[] {
  const scale = range ? customRangeScale(range) : periodScale(period);
  const days = period === "Эта неделя" ? 7 : period === "Этот квартал" ? 14 : 12;
  const base = buildTrend(900, 140, 220, 6, days);
  return base.map((point) => ({
    ...point,
    requests: scaleNumber(point.requests, scale),
    uniqueUsers: scaleNumber(point.uniqueUsers, scale),
    sessions: scaleNumber(point.sessions, scale)
  }));
}

export function getAssistantsForPeriod(period: PeriodFilter, range?: DateRange): TeamAssistant[] {
  const scale = range ? customRangeScale(range) : periodScale(period);
  return assistantsBase.map((assistant) => ({
    ...assistant,
    requests: scaleNumber(assistant.requests, scale),
    uniqueUsers: scaleNumber(assistant.uniqueUsers, scale),
    sessions: scaleNumber(assistant.sessions, scale),
    trend: assistant.trend.map((point) => ({
      ...point,
      requests: scaleNumber(point.requests, scale),
      uniqueUsers: scaleNumber(point.uniqueUsers, scale),
      sessions: scaleNumber(point.sessions, scale)
    }))
  }));
}

export function getAssistantsSummaryForPeriod(period: PeriodFilter, range?: DateRange) {
  const assistants = getAssistantsForPeriod(period, range);
  return {
    total: assistants.length,
    requests: assistants.reduce((sum, item) => sum + item.requests, 0),
    uniqueUsers: assistants.reduce((sum, item) => sum + item.uniqueUsers, 0),
    sessions: assistants.reduce((sum, item) => sum + item.sessions, 0)
  };
}

export function getAssistantDelta(period: PeriodFilter, key: "total" | "requests" | "uniqueUsers" | "sessions", range?: DateRange) {
  void range;
  void period;
  const map = { total: 4.0, requests: 11.3, uniqueUsers: 7.6, sessions: 8.9 };
  return map[key];
}

function customRangeScale(range: DateRange) {
  const from = new Date(range.from).getTime();
  const to = new Date(range.to).getTime();
  const days = Math.max(1, Math.round((to - from) / (1000 * 60 * 60 * 24)) + 1);
  return Math.min(3, Math.max(0.2, days / 30));
}
