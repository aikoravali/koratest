import { Plus, Star, X } from 'lucide-react';
import { MENU_ITEMS } from '../data/kitchens';
import { DeliveryMode, Kitchen, MenuItem } from '../types/delivery';
import { ResilientImage } from './ResilientImage';

interface KitchenMenuDrawerProps {
  kitchen: Kitchen | null;
  deliveryMode: DeliveryMode;
  etaOffset: number;
  onClose: () => void;
  onSelectDish: (dish: MenuItem) => void;
  onQuickAddDish: (dish: MenuItem) => void;
}

export function KitchenMenuDrawer({
  kitchen,
  deliveryMode,
  etaOffset,
  onClose,
  onSelectDish,
  onQuickAddDish,
}: KitchenMenuDrawerProps) {
  if (!kitchen) return null;

  const dishes = MENU_ITEMS.filter((item) => item.kitchenId === kitchen.id);
  const etaMin = deliveryMode === 'pickup' ? 12 : kitchen.etaMin + etaOffset;
  const etaMax = deliveryMode === 'pickup' ? 18 : kitchen.etaMax + etaOffset;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${kitchen.name} menu`}
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 truncate">
              {kitchen.cuisine} · {kitchen.neighborhood}
            </p>
            <h2 className="font-display text-xl font-bold text-zinc-900 truncate">
              {kitchen.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close kitchen menu"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Kitchen Hero Banner */}
        <div className="p-6 border-b border-zinc-200 space-y-4">
          <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
            <ResilientImage
              src={kitchen.image}
              alt={kitchen.name}
              title={kitchen.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-600 tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-zinc-900">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {kitchen.rating.toFixed(1)} ({kitchen.reviewCount} reviews)
            </span>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <span className="font-medium text-zinc-900">
              {etaMin}–{etaMax} min{' '}
              {deliveryMode === 'pickup' ? 'pickup' : 'delivery'}
            </span>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <span>
              {deliveryMode === 'pickup' || kitchen.deliveryFee === 0
                ? '$0 delivery fee'
                : `$${kitchen.deliveryFee.toFixed(2)} delivery (free over $35)`}
            </span>
          </div>

          <p className="text-sm text-zinc-600 leading-relaxed">
            {kitchen.story}
          </p>
        </div>

        {/* Menu List */}
        <div className="p-6 space-y-5 flex-1">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Daily Kitchen Menu ({dishes.length} items)
          </h3>

          <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
            {dishes.map((dish) => (
              <div
                key={dish.id}
                className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h4 className="text-base font-semibold text-zinc-900">
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="text-left hover:text-red-700 transition-colors cursor-pointer"
                      >
                        {dish.name}
                      </button>
                    </h4>
                    {dish.featuredTag && (
                      <span className="text-xs font-semibold text-red-700">
                        · {dish.featuredTag}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-zinc-600 mt-1 leading-relaxed">
                    {dish.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-xs text-zinc-500 tabular-nums">
                    <span className="font-mono text-sm font-semibold text-zinc-900">
                      ${dish.price.toFixed(2)}
                    </span>
                    <span aria-hidden="true" className="text-zinc-300">
                      ·
                    </span>
                    <span>{dish.prepMinutes} min prep</span>
                    <span aria-hidden="true" className="text-zinc-300">
                      ·
                    </span>
                    <span>{dish.calories} kcal</span>
                    {dish.dietary.length > 0 && (
                      <>
                        <span aria-hidden="true" className="text-zinc-300">
                          ·
                        </span>
                        <span className="text-zinc-700 font-medium">
                          {dish.dietary.join(', ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start">
                  <button
                    type="button"
                    onClick={() => onSelectDish(dish)}
                    className="px-3.5 py-2 min-h-[38px] text-xs font-semibold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Customize
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickAddDish(dish)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
