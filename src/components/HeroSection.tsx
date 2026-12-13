import { ArrowRight, MapPin } from 'lucide-react';
import { IMAGES, NEIGHBORHOOD_PRESETS } from '../data/kitchens';
import { DeliveryMode } from '../types/delivery';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  address: string;
  onAddressChange: (value: string) => void;
  deliveryMode: DeliveryMode;
  onDeliveryModeChange: (mode: DeliveryMode) => void;
  activeNeighborhoodId: string;
  onSelectPreset: (presetId: string) => void;
  etaOffset: number;
}

export function HeroSection({
  address,
  onAddressChange,
  deliveryMode,
  onDeliveryModeChange,
  activeNeighborhoodId,
  onSelectPreset,
  etaOffset,
}: HeroSectionProps) {
  const scrollToKitchens = () => {
    const el = document.getElementById('kitchens');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="top" className="bg-white border-b border-zinc-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-8 pb-10 lg:pt-12 lg:pb-14">
        {/* 2-Column Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline + Delivery Address Module */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-zinc-500 mb-3">
                Arts District · Midtown West · North Quay
              </p>

              <h1
                className="font-display font-bold tracking-tight text-zinc-900 leading-[1.08] mb-5 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
              >
                Neighborhood kitchens, plated hot at your table.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-[54ch] mb-8">
                Order directly from six independent culinary workshops at true menu prices. Dedicated thermal couriers deliver straight from oven and broth kettle in under {32 + etaOffset} minutes.
              </p>
            </div>

            {/* Interactive Delivery Controls */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-4">
              {/* Segmented Delivery vs Pickup Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Fulfillment mode"
                  className="inline-flex items-center p-1 bg-zinc-200/75 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => onDeliveryModeChange('delivery')}
                    className={`px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      deliveryMode === 'delivery'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Courier Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeliveryModeChange('pickup')}
                    className={`px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      deliveryMode === 'pickup'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Kitchen Pickup ($0 fee)
                  </button>
                </div>

                <span className="text-xs font-medium text-zinc-500 tabular-nums">
                  {deliveryMode === 'delivery'
                    ? `Est. ${22 + etaOffset}–${32 + etaOffset} min`
                    : 'Ready in 15 min'}
                </span>
              </div>

              {/* Address Input + Primary CTA */}
              <div className="flex flex-col sm:flex-row gap-3">
                <label className="relative flex-1 block">
                  <span className="sr-only">Delivery street address</span>
                  <MapPin
                    className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={2}
                  />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => onAddressChange(e.target.value)}
                    placeholder="Enter street address and apt..."
                    className="w-full h-11 pl-10 pr-3.5 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
                  />
                </label>

                <button
                  type="button"
                  onClick={scrollToKitchens}
                  className="inline-flex items-center justify-center gap-2 px-5 h-11 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  <span>Browse Kitchens</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </button>
              </div>

              {/* Quick Neighborhood Switcher */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-zinc-500">
                <span>Quick zones:</span>
                {NEIGHBORHOOD_PRESETS.map((preset) => {
                  const isActive = activeNeighborhoodId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      className={`font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'text-red-700 underline underline-offset-4'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Full-height 16:9 Culinary Photography */}
          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 min-h-[260px] lg:min-h-[420px]">
              <ResilientImage
                src={IMAGES.heroSpread}
                alt="Artisanal table spread with wood-fired margherita pizza, tonkotsu ramen, wild salmon farro bowl, and sliced sourdough"
                title="Tablefront Artisanal Spread"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Service Promise Strip */}
        <div
          id="promise"
          className="mt-10 pt-8 border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          <div>
            <p className="font-mono text-lg font-medium text-zinc-900 tabular-nums">
              {22 + etaOffset}–{32 + etaOffset} min
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Average courier arrival window
            </p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-zinc-900 tabular-nums">
              $0 Markup
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Identical to dine-in menu pricing
            </p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-zinc-900 tabular-nums">
              Free over $35
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Automatic courier fee waiver
            </p>
          </div>
          <div>
            <p className="font-mono text-lg font-medium text-zinc-900 tabular-nums">
              Thermal Dispatch
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Broths and pastries sealed separately
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
