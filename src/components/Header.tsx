import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  bagTotal: number;
  onOpenBag: () => void;
  hasActiveOrder: boolean;
}

export function Header({
  bagCount,
  bagTotal,
  onOpenBag,
  hasActiveOrder,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-700"
        >
          Tablefront
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <a
            href="#kitchens"
            className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Kitchens
          </a>
          <a
            href="#menu-catalog"
            className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Full Menu
          </a>
          <a
            href="#tracker"
            className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {hasActiveOrder ? 'Live Order' : 'Order Tracker'}
          </a>
          <a
            href="#promise"
            className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[40px] text-sm font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>Bag</span>
            <span className="font-mono text-xs tabular-nums opacity-90">
              ({bagCount})
            </span>
            {bagCount > 0 && (
              <span className="hidden sm:inline font-mono text-xs tabular-nums pl-1.5 border-l border-red-500/50">
                ${bagTotal.toFixed(2)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
