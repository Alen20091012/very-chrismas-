import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const steps = [
  { t: "Соберите труппу", d: "Название, бюджет, дата обмена. Получите ссылку-приглашение для актёров и команды студии." },
  { t: "Заполните карточки", d: "Каждый подтверждает email и рассказывает о себе: интересы, пожелания, чего не дарить." },
  { t: "Распределите роли", d: "Пары назначаются на сервере. Организатор видит только статус «готово»." },
  { t: "Готовьте премьеру подарков", d: "Узнайте, что порадует вашего партнёра по сцене, и вручите подарок в назначенный день." },
];

const perks = [
  { t: "Режиссёр не подглядывает", d: "Таблица пар закрыта для всех клиентов: ни через панель, ни через API." },
  { t: "Закулисье в тайне", d: "Анонимный чат появится в одном из следующих обновлений." },
  { t: "Запретные пары", d: "Тех, кто уже дарит друг другу подарки вне игры, можно не сводить." },
  { t: "Только нужное", d: "Санта видит пожелания получателя и больше ничего." },
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#7a1a1f_0%,#5A1014_55%,#2A0A0C_100%)]">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="sway absolute left-[6%] top-0"><div className="mx-auto h-24 w-px bg-gold/60" /><div className="bauble h-14 w-14" /></div>
          <div className="sway absolute right-[9%] top-0 [animation-delay:-3s]"><div className="mx-auto h-40 w-px bg-gold/60" /><div className="bauble gold h-20 w-20" /></div>
          <div className="sway absolute right-[28%] top-0 hidden [animation-delay:-5s] md:block"><div className="mx-auto h-16 w-px bg-gold/60" /><div className="bauble h-10 w-10" /></div>
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-pine/70 to-transparent" />
        </div>
        <SiteHeader />
        <div className="relative z-10 mx-auto max-w-4xl px-5 pb-28 pt-16 text-center md:pt-24">
          <p className="font-serif text-8xl leading-none text-gold md:text-9xl">Ъ</p>
          <p className="mt-2 text-sm uppercase tracking-[0.3em] text-champagne/70">театральная студия</p>
          <h1 className="mt-6 font-serif text-5xl font-medium leading-[0.95] text-champagne md:text-7xl">Тайный Санта</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-champagne/85">
            Новогодний обмен подарками для всей труппы. Жеребьёвку нельзя подсмотреть, даже режиссёру.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/rooms/new" className="rounded-full bg-xmas px-8 py-3.5 font-medium text-champagne shadow-card hover:brightness-110">Собрать труппу</Link>
            <Link href="/join" className="rounded-full border border-gold px-8 py-3.5 font-medium text-gold hover:bg-gold hover:text-wine">Присоединиться</Link>
          </div>
        </div>
      </section>

      <section id="how" className="bg-champagne px-5 py-20 text-wine">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-4xl md:text-5xl">Как это работает</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.t} className="flex gap-5 rounded-3xl bg-white/50 p-6 shadow-card">
                <span className="font-serif text-5xl leading-none text-gold">{i + 1}</span>
                <div><h3 className="font-serif text-2xl font-semibold">{s.t}</h3><p className="mt-2 text-wine/80">{s.d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="privacy" className="bg-pine px-5 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-4xl text-champagne md:text-5xl">Тайна до самого занавеса</h2>
          <div className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {perks.map((p) => (
              <div key={p.t} className="border-l-2 border-gold pl-5">
                <h3 className="font-serif text-2xl text-gold">{p.t}</h3>
                <p className="mt-1 text-champagne/80">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
