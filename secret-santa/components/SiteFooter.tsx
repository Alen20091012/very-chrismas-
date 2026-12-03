export function SiteFooter() {
  return (
    <footer className="border-t border-gold/30 bg-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 text-sm text-champagne/70 md:flex-row md:items-center md:justify-between">
        <p className="font-serif text-xl text-champagne"><span className="text-gold">Ъ</span> театральная студия</p>
        <p>Кто кому дарит, не знает даже организатор. Тайна остаётся за кулисами.</p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
