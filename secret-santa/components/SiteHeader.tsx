import Link from "next/link";

const links = [
  { href: "#how", label: "Как это устроено" },
  { href: "#privacy", label: "Приватность" },
];

export function SiteHeader() {
  return (
    <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
      <Link href="/" className="flex items-baseline gap-3 text-champagne" aria-label="Студия Ъ, на главную"><span className="font-serif text-4xl font-semibold text-gold">Ъ</span><span className="font-serif text-xl tracking-wide">Тайный Санта</span></Link>
      <nav className="hidden items-center gap-8 md:flex" aria-label="Основное меню">
        {links.map((l) => <a key={l.href} href={l.href} className="text-sm text-champagne/80 hover:text-gold">{l.label}</a>)}
        <Link href="/join" className="rounded-full border border-gold/60 px-5 py-2 text-sm text-gold hover:bg-gold hover:text-wine">Присоединиться</Link>
      </nav>
      <details className="group relative md:hidden">
        <summary className="cursor-pointer list-none rounded-full border border-gold/60 px-4 py-2 text-sm text-gold">Меню</summary>
        <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-champagne p-3 text-wine shadow-card">
          {links.map((l) => <a key={l.href} href={l.href} className="block rounded-xl px-3 py-2 hover:bg-gold/30">{l.label}</a>)}
          <Link href="/join" className="mt-1 block rounded-xl px-3 py-2 font-medium hover:bg-gold/30">Присоединиться</Link>
        </div>
      </details>
    </header>
  );
}
