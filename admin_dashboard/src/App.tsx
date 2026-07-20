import { useState } from "react";
import { Bot, CalendarDays, Gift, GraduationCap, Heart, Search, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MegaMenu } from "./components/MegaMenu";
import { MyAiStatsModal } from "./components/MyAiStatsModal";
import { TeamActivityModal } from "./components/TeamActivityModal";
import { TeamAssistantsModal } from "./components/TeamAssistantsModal";

type OpenModal = "activity" | "assistants" | "myStats" | null;

const news = [
  { title: "«Сфера» открывает годовую подписку на синхронизацию", date: "18 июня" },
  { title: "Есть знакомые студенты? Расскажите им о стажировках", date: "16 июня" },
  { title: "Придумали летающий автомобиль и флешку", date: "11 июня" }
];

export default function App() {
  const [openModal, setOpenModal] = useState<OpenModal>(() => {
    const modal = new URLSearchParams(window.location.search).get("modal");
    if (modal === "activity" || modal === "assistants") return modal;
    if (modal === "my-stats") return "myStats";
    return null;
  });

  const closeModal = () => {
    setOpenModal(null);
    window.history.replaceState(null, "", window.location.pathname);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[linear-gradient(115deg,#fff3fb_0%,#e8fbff_48%,#e8efff_100%)] text-slate-950">
      <MegaMenu onOpenActivity={() => setOpenModal("activity")} onOpenAssistants={() => setOpenModal("assistants")} onOpenMyStats={() => setOpenModal("myStats")} />

      <section className="mx-auto max-w-[1460px] px-5 pb-10 pt-10">
        <label className="mx-auto flex h-12 max-w-[675px] items-center gap-3 rounded-[24px] bg-slate-300/55 px-5 text-slate-600 shadow-sm backdrop-blur">
          <Search size={20} className="text-slate-900" />
          <input
            className="h-full min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-slate-500"
            placeholder="Найти сотрудника, сервис или ответ на вопрос"
          />
        </label>

        <div className="mt-8 rounded-[24px] border border-white/70 bg-white/55 p-8 shadow-soft backdrop-blur">
          <div className="mx-auto mb-8 flex w-fit rounded-[18px] bg-slate-200/80 p-1 shadow-sm">
            {["Виджеты", "Новости", "AI-ассистенты"].map((tab, index) => (
              <button
                key={tab}
                type="button"
                className={index === 0 ? "h-9 rounded-2xl bg-white px-7 text-sm font-bold shadow-sm" : "h-9 rounded-2xl px-7 text-sm font-semibold text-slate-700"}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mx-auto grid max-w-[1020px] grid-cols-12 gap-5">
            <section className="col-span-12 rounded-[16px] bg-white/80 p-4 shadow-sm lg:col-span-4">
              <div className="grid gap-4">
                {news.map((item) => (
                  <article key={item.title} className="grid grid-cols-[1fr_68px] gap-3 border-b border-slate-200 pb-4 last:border-0 last:pb-0">
                    <div>
                      <h3 className="text-sm font-bold leading-5">{item.title}</h3>
                      <p className="mt-2 text-xs text-slate-500">{item.date}</p>
                    </div>
                    <div className="h-[58px] rounded-2xl bg-gradient-to-br from-red-500 via-pink-400 to-violet-500" />
                  </article>
                ))}
              </div>
              <button type="button" className="mt-4 h-9 w-full rounded-xl bg-slate-200 text-sm font-semibold">
                Все новости
              </button>
            </section>

            <section className="col-span-12 rounded-[16px] bg-white/80 p-4 shadow-sm lg:col-span-4">
              <div className="grid grid-cols-[1fr_120px] gap-4">
                <div>
                  <h3 className="text-lg font-bold">Alfa Award</h3>
                  <p className="mt-2 text-sm leading-5 text-slate-500">Подвели итоги премии, посмотрите лучшие команды</p>
                  <button type="button" className="mt-10 h-9 rounded-xl bg-slate-200 px-4 text-sm font-semibold">
                    Смотреть результаты
                  </button>
                </div>
                <div className="grid place-items-center rounded-[18px] bg-gradient-to-br from-blue-100 via-rose-100 to-lime-100">
                  <Gift size={58} className="text-rose-500" />
                </div>
              </div>
            </section>

            <SmallWidget icon={Heart} title="Выбирайте, что нравится" note="Знаете ли вы?" />
            <SmallWidget icon={CalendarDays} title="13 дней" note="до зарплаты" />
            <SmallWidget icon={Sparkles} title="Чат с Alfa AI" note="Чем вам помочь сегодня?" />
            <SmallWidget icon={Bot} title="Иллюстратор" note="Визуализируйте свои идеи" />

            <section className="col-span-12 rounded-[16px] bg-white/80 p-4 shadow-sm lg:col-span-4">
              <h3 className="text-lg font-bold">Помощь</h3>
              <div className="mt-4 grid gap-3">
                {["Бланки и шаблоны документов", "Настройка Indeed для iOS"].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-[16px] bg-white p-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-rose-500">
                      <GraduationCap size={20} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item}</p>
                      <p className="mt-1 text-xs text-slate-500">Фирменный стиль</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="col-span-12 rounded-[16px] bg-white/80 p-4 shadow-sm lg:col-span-4">
              <h3 className="text-lg font-bold">Открытки</h3>
              <p className="mt-2 text-sm text-slate-500">Радуйте открытками хоть каждый день</p>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="h-14 rounded-xl bg-rose-100" />
                <div className="h-14 rounded-xl bg-pink-100" />
                <div className="h-14 rounded-xl bg-cyan-100" />
              </div>
            </section>

            <section className="col-span-12 rounded-[16px] bg-white/80 p-4 shadow-sm lg:col-span-4">
              <h3 className="text-lg font-bold">Моё обучение</h3>
              <p className="mt-2 text-sm text-slate-500">Траектория развития и актуальные курсы</p>
              <div className="mt-5 h-16 rounded-2xl bg-gradient-to-r from-blue-100 to-rose-100" />
            </section>
          </div>
        </div>
      </section>

      {openModal === "activity" ? <TeamActivityModal onClose={closeModal} /> : null}
      {openModal === "assistants" ? <TeamAssistantsModal onClose={closeModal} /> : null}
      {openModal === "myStats" ? <MyAiStatsModal onClose={closeModal} /> : null}
    </main>
  );
}

function SmallWidget({ icon: Icon, title, note }: { icon: LucideIcon; title: string; note: string }) {
  return (
    <section className="col-span-6 min-h-[154px] rounded-[16px] bg-white/80 p-4 shadow-sm lg:col-span-2">
      <div className="flex h-full flex-col justify-between">
        <Icon size={32} className="text-rose-500" />
        <div>
          <p className="text-xs text-slate-500">{note}</p>
          <h3 className="mt-2 text-lg font-bold leading-5">{title}</h3>
        </div>
      </div>
    </section>
  );
}
