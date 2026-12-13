export function Footer() {
  return (
    <footer className="bg-zinc-50 border-t border-zinc-200 py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-lg font-bold text-zinc-900">
            Tablefront
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Independent neighborhood kitchens · Direct thermal courier dispatch
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600">
          <a href="#kitchens" className="hover:text-zinc-900 transition-colors">
            Kitchens
          </a>
          <a href="#menu-catalog" className="hover:text-zinc-900 transition-colors">
            Daily Menu
          </a>
          <a href="#tracker" className="hover:text-zinc-900 transition-colors">
            Order Tracker
          </a>
          <span className="text-zinc-400">
            © {new Date().getFullYear()} Tablefront Collective
          </span>
        </div>
      </div>
    </footer>
  );
}
