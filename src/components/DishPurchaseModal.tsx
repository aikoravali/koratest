import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DishAddOn, DishOption, MenuItem } from '../types/delivery';
import { ResilientImage } from './ResilientImage';

interface DishPurchaseModalProps {
  dish: MenuItem | null;
  onClose: () => void;
  onAddToBag: (payload: {
    dish: MenuItem;
    selectedOption: DishOption;
    selectedAddOns: DishAddOn[];
    quantity: number;
    notes: string;
  }) => void;
}

export function DishPurchaseModal({
  dish,
  onClose,
  onAddToBag,
}: DishPurchaseModalProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (dish) {
      setSelectedOptionId(dish.options[0]?.id ?? '');
      setSelectedAddOnIds([]);
      setQuantity(1);
      setNotes('');
    }
  }, [dish]);

  if (!dish) return null;

  const selectedOption =
    dish.options.find((o) => o.id === selectedOptionId) ?? dish.options[0];
  const selectedAddOns = dish.addOns.filter((a) =>
    selectedAddOnIds.includes(a.id)
  );

  const unitPrice =
    dish.price +
    (selectedOption?.priceDelta ?? 0) +
    selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const lineTotal = unitPrice * quantity;

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    onAddToBag({
      dish,
      selectedOption,
      selectedAddOns,
      quantity,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${dish.name}`}
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Visual Column */}
        <div className="md:col-span-5 bg-zinc-100 flex flex-col">
          <div className="aspect-[4/3] md:aspect-auto md:flex-1 w-full overflow-hidden">
            <ResilientImage
              src={dish.image}
              alt={dish.name}
              title={dish.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5 bg-zinc-50 border-t border-zinc-200 hidden md:block">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              {dish.kitchenName}
            </p>
            <p className="text-xs text-zinc-600 mt-1 tabular-nums">
              {dish.prepMinutes} min kitchen prep · {dish.calories} kcal
            </p>
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-7 flex flex-col max-h-[90vh]">
          <div className="p-6 border-b border-zinc-200 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                {dish.category}
                {dish.dietary.length > 0
                  ? ` · ${dish.dietary.join(' · ')}`
                  : ''}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 mt-1">
                {dish.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close customization modal"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            <p className="text-sm text-zinc-600 leading-relaxed">
              {dish.description}
            </p>

            {/* Required Preparation / Size Option */}
            {dish.options.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                    Preparation & Size
                  </span>
                  <span className="text-xs text-zinc-500">Choose 1</span>
                </div>

                <div className="space-y-2">
                  {dish.options.map((opt) => {
                    const checked = selectedOption?.id === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          checked
                            ? 'border-zinc-900 bg-zinc-50'
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm font-medium text-zinc-900">
                          <input
                            type="radio"
                            name="dish-option"
                            checked={checked}
                            onChange={() => setSelectedOptionId(opt.id)}
                            className="accent-red-700 w-4 h-4"
                          />
                          <span>{opt.label}</span>
                        </span>
                        <span className="font-mono text-xs text-zinc-600 tabular-nums shrink-0">
                          {opt.priceDelta === 0
                            ? 'Included'
                            : opt.priceDelta > 0
                              ? `+$${opt.priceDelta.toFixed(2)}`
                              : `-$${Math.abs(opt.priceDelta).toFixed(2)}`}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Add-ons */}
            {dish.addOns.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                    Kitchen Enhancements
                  </span>
                  <span className="text-xs text-zinc-500">Optional</span>
                </div>

                <div className="space-y-2">
                  {dish.addOns.map((addOn) => {
                    const checked = selectedAddOnIds.includes(addOn.id);
                    return (
                      <label
                        key={addOn.id}
                        className={`flex items-center justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          checked
                            ? 'border-zinc-900 bg-zinc-50'
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm font-medium text-zinc-900">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddOn(addOn.id)}
                            className="accent-red-700 w-4 h-4 rounded"
                          />
                          <span>{addOn.label}</span>
                        </span>
                        <span className="font-mono text-xs text-zinc-600 tabular-nums shrink-0">
                          +${addOn.price.toFixed(2)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Kitchen Notes */}
            <div>
              <label className="block">
                <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Special Kitchen Instructions
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies, dressing on the side, extra napkins..."
                  className="w-full p-3 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 resize-none"
                />
              </label>
            </div>
          </div>

          {/* Sticky Bottom Purchase Bar */}
          <div className="p-5 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between gap-4">
            <div className="inline-flex items-center border border-zinc-300 bg-white rounded-lg">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded-l-lg transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-10 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-100 rounded-r-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 h-11 px-5 inline-flex items-center justify-between text-sm font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
            >
              <span>Add to Bag</span>
              <span className="font-mono tabular-nums">
                ${lineTotal.toFixed(2)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
