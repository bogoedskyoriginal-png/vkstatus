import { useState } from "react";
import { Bot, BrainCircuit, ChevronDown, Home, Send, Sparkles, UserRound, Zap } from "lucide-react";

export function MegaMenu({
  onOpenActivity,
  onOpenAssistants,
  onOpenMyStats
}: {
  onOpenActivity: () => void;
  onOpenAssistants: () => void;
  onOpenMyStats: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <header className="relative z-50 px-3 pt-3">
        <div className="mx-auto flex h-20 max-w-[1880px] items-center justify-center rounded-[20px] border border-white/70 bg-white/80 px-6 shadow-sm backdrop-blur">
          <div className="grid w-full max-w-[1020px] grid-cols-[1fr_auto_1fr] items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-red-600 font-black text-white">A</div>
              <p className="text-xl font-bold text-slate-950">Alfa People</p>
            </div>

            <nav className="flex items-center rounded-[18px] bg-slate-100/80 p-1">
              <button type="button" className="grid h-9 w-10 place-items-center rounded-2xl bg-slate-950 text-white">
                <Home size={17} />
              </button>
              <button type="button" className="grid h-9 w-10 place-items-center rounded-2xl text-slate-800">
                <Zap size={16} />
              </button>
              <button type="button" className="h-9 rounded-2xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-white">
                Личное
              </button>
              <button
                type="button"
                onMouseEnter={() => setIsOpen(true)}
                className={isOpen ? "h-9 rounded-2xl bg-slate-200 px-4 text-sm font-semibold text-slate-950" : "h-9 rounded-2xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-white"}
              >
                Alfa AI
              </button>
              <button type="button" className="h-9 rounded-2xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-white">
                Рабочее
              </button>
              <button type="button" className="h-9 rounded-2xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-white">
                Жизнь
              </button>
            </nav>

            <div className="flex items-center justify-end gap-3">
              <button type="button" className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-100 text-slate-700">
                <Sparkles size={18} />
              </button>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-100 text-slate-700">
                <BrainCircuit size={18} />
              </button>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-white">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {isOpen ? (
        <div className="fixed inset-x-0 bottom-0 top-[92px] z-40 bg-slate-950/20 backdrop-blur-[5px]" onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
          <section className="mx-auto mt-1 w-[1020px] rounded-[24px] border border-white/70 bg-white px-7 py-7 shadow-[0_24px_55px_rgba(15,23,42,0.20)]">
            <div className="border-b border-slate-200 pb-5">
              <h1 className="text-xl font-bold text-slate-950">Alfa AI</h1>
              <p className="mt-2 text-sm text-slate-500">Искусственный интеллект</p>
            </div>

            <div className="grid min-h-[230px] gap-7 pt-5 lg:grid-cols-[240px_260px_1fr]">
              <nav className="grid content-start gap-2">
                {["От Alfa AI", "Внутренние модели", "Внешние модели", "Умный поиск по A-Book", "Анализ файлов", "Иллюстратор", "Alfa Notes"].map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    className={
                      index === 0
                        ? "flex h-9 items-center gap-3 rounded-xl bg-slate-100 px-3 text-left text-sm font-semibold text-slate-900"
                        : "h-9 rounded-xl px-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    }
                  >
                    {index === 0 ? <span className="h-4 w-4 rounded-full bg-rose-500 shadow-[0_0_0_4px_rgba(244,63,94,0.15)]" /> : null}
                    {item}
                  </button>
                ))}
              </nav>

              <nav className="grid content-start gap-2">
                <p className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-950">
                  <Sparkles size={17} className="text-rose-500" />
                  AI-ассистенты
                </p>
                {["Все AI-ассистенты", "Топ-10 месяца", "Популярные", "Новые", "С поиском по A-Book", "Созданные мной"].map((item) => (
                  <button key={item} type="button" className="h-9 rounded-xl px-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                    {item}
                  </button>
                ))}
              </nav>

              <div className="grid content-start gap-3 pt-8">
                <button
                  type="button"
                  onClick={onOpenActivity}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-2.5 text-left transition hover:border-rose-200 hover:bg-rose-100"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-rose-600 text-white">
                    <BrainCircuit size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-950">AI-активность команды</span>
                  </span>
                  <ChevronDown size={16} className="ml-auto -rotate-90 text-rose-600" />
                </button>

                <button
                  type="button"
                  onClick={onOpenAssistants}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-pink-100 bg-pink-50 px-3.5 py-2.5 text-left transition hover:border-pink-200 hover:bg-pink-100"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-pink-600 text-white">
                    <Bot size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-950">AI-ассистенты команды</span>
                  </span>
                  <ChevronDown size={16} className="ml-auto -rotate-90 text-pink-600" />
                </button>

                <button
                  type="button"
                  onClick={onOpenMyStats}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-cyan-100 bg-cyan-50 px-3.5 py-2.5 text-left transition hover:border-cyan-200 hover:bg-cyan-100"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cyan-600 text-white">
                    <Sparkles size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-950">Моя AI-статистика</span>
                  </span>
                  <ChevronDown size={16} className="ml-auto -rotate-90 text-cyan-600" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
