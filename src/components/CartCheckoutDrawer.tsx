import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { CartItem, DeliveryMode, PaymentMethod } from '../types/delivery';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  deliveryMode: DeliveryMode;
  address: string;
  onAddressChange: (value: string) => void;
  onDeliveryModeChange: (mode: DeliveryMode) => void;
  onClose: () => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearBag: () => void;
  onPlaceOrder: (details: {
    customerName: string;
    customerPhone: string;
    address: string;
    instructions: string;
    paymentMethod: PaymentMethod;
    subtotal: number;
    deliveryFee: number;
    serviceFee: number;
    discount: number;
    tip: number;
    total: number;
  }) => void;
}

export function CartCheckoutDrawer({
  isOpen,
  items,
  deliveryMode,
  address,
  onAddressChange,
  onDeliveryModeChange,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onPlaceOrder,
}: CartCheckoutDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<'FIRST15' | 'FREEDEL' | null>(
    null
  );
  const [promoFeedback, setPromoFeedback] = useState<string>('');
  const [tipRate, setTipRate] = useState<number>(0.15);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const freeDeliveryThreshold = 35;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);

  const baseDeliveryFee =
    deliveryMode === 'pickup' || subtotal >= freeDeliveryThreshold || subtotal === 0
      ? 0
      : 2.99;

  const deliveryFee = appliedPromo === 'FREEDEL' ? 0 : baseDeliveryFee;
  const discount = appliedPromo === 'FIRST15' ? subtotal * 0.15 : 0;
  const serviceFee = subtotal > 0 ? Math.min(3.5, subtotal * 0.05) : 0;
  const tip = deliveryMode === 'pickup' ? 0 : subtotal * tipRate;
  const total = Math.max(0, subtotal - discount + deliveryFee + serviceFee + tip);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'FIRST15') {
      setAppliedPromo('FIRST15');
      setPromoFeedback('15% off subtotal applied (FIRST15).');
    } else if (code === 'FREEDEL') {
      setAppliedPromo('FREEDEL');
      setPromoFeedback('Courier delivery fee waived (FREEDEL).');
    } else {
      setPromoFeedback('Code not recognized. Try FIRST15 or FREEDEL.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim()) {
      setFormError('Please enter a recipient name for the courier.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.trim().length < 7) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (deliveryMode === 'delivery' && !address.trim()) {
      setFormError('Please provide a street delivery address.');
      return;
    }

    setFormError('');
    onPlaceOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address:
        deliveryMode === 'pickup'
          ? 'Kitchen Counter Pickup'
          : address.trim(),
      instructions: instructions.trim(),
      paymentMethod,
      subtotal,
      deliveryFee,
      serviceFee,
      discount,
      tip,
      total,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Your order bag and checkout"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-zinc-900" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Your Order Bag
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearBag}
                className="text-xs font-medium text-zinc-500 hover:text-red-700 transition-colors cursor-pointer"
              >
                Clear Bag
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
              <ShoppingBag className="w-5 h-5 text-zinc-400" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              Your bag is empty
            </h3>
            <p className="text-sm text-zinc-500 mt-1 max-w-xs">
              Browse our six neighborhood kitchens and add wood-fired pies, ramen, bowls, or pastries to begin.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
            >
              Explore Kitchens
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
            <div className="p-6 space-y-6 flex-1">
              {/* Free Delivery Threshold Notice */}
              {deliveryMode === 'delivery' && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3.5 text-xs text-zinc-700">
                  {remainingForFreeDelivery > 0 ? (
                    <span>
                      Add{' '}
                      <strong className="font-mono text-zinc-900 tabular-nums">
                        ${remainingForFreeDelivery.toFixed(2)}
                      </strong>{' '}
                      more for complimentary courier delivery (orders $35+).
                    </span>
                  ) : (
                    <span className="font-medium text-emerald-800">
                      Unlocked: Complimentary courier delivery on this order.
                    </span>
                  )}
                </div>
              )}

              {/* Fulfillment Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex p-1 bg-zinc-100 rounded-lg w-full">
                  <button
                    type="button"
                    onClick={() => onDeliveryModeChange('delivery')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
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
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      deliveryMode === 'pickup'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Pickup ($0 fee)
                  </button>
                </div>
              </div>

              {/* Itemized Cart List */}
              <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
                {items.map((item) => (
                  <div key={item.cartItemId} className="py-4 flex gap-3.5">
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                        {item.dish.kitchenName}
                      </p>
                      <h4 className="text-sm font-semibold text-zinc-900 mt-0.5">
                        {item.dish.name}
                      </h4>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {item.selectedOption.label}
                        {item.selectedAddOns.length > 0 &&
                          ` · +${item.selectedAddOns
                            .map((a) => a.label)
                            .join(', ')}`}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-zinc-500 italic mt-1">
                          Note: {item.notes}
                        </p>
                      )}

                      <div className="flex items-center gap-3 mt-3">
                        <div className="inline-flex items-center border border-zinc-200 rounded-md bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.cartItemId, -1)
                            }
                            aria-label="Decrease quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.cartItemId, 1)
                            }
                            aria-label="Increase quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label={`Remove ${item.dish.name}`}
                          className="text-xs text-zinc-400 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    <span className="font-mono text-sm font-medium text-zinc-900 tabular-nums shrink-0">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Try FIRST15 or FREEDEL"
                    className="flex-1 h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 h-10 text-xs font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p className="text-xs text-zinc-600 mt-1.5">{promoFeedback}</p>
                )}
              </div>

              {/* Courier Tip */}
              {deliveryMode === 'delivery' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                      Courier Tip (100% to rider)
                    </span>
                    <span className="font-mono text-xs text-zinc-600 tabular-nums">
                      ${tip.toFixed(2)}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[0.1, 0.15, 0.2, 0].map((rate) => {
                      const active = tipRate === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setTipRate(rate)}
                          className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-zinc-900 bg-zinc-900 text-white'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          {rate === 0 ? 'No Tip' : `${Math.round(rate * 100)}%`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recipient & Payment Details */}
              <div className="space-y-3.5 pt-2 border-t border-zinc-200">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  Delivery & Payment Verification
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs text-zinc-600 mb-1">
                      Full Name
                    </span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Elena Vance"
                      className="w-full h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs text-zinc-600 mb-1">
                      Mobile Number
                    </span>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="(415) 555-0194"
                      className="w-full h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                  </label>
                </div>

                {deliveryMode === 'delivery' && (
                  <label className="block">
                    <span className="block text-xs text-zinc-600 mb-1">
                      Street Address & Apt
                    </span>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => onAddressChange(e.target.value)}
                      placeholder="418 Mateo St, Loft 3B"
                      className="w-full h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                    />
                  </label>
                )}

                <label className="block">
                  <span className="block text-xs text-zinc-600 mb-1">
                    Drop-off Instructions (optional)
                  </span>
                  <input
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Buzz #302 or leave with building concierge"
                    className="w-full h-10 px-3 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                </label>

                <div>
                  <span className="block text-xs text-zinc-600 mb-1.5">
                    Payment Method
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'card', label: 'Card ··4242' },
                        { id: 'apple_pay', label: 'Apple Pay' },
                        { id: 'cod', label: 'Cash on Delivery' },
                      ] as const
                    ).map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap truncate cursor-pointer ${
                          paymentMethod === pm.id
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fee Summary */}
              <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Promo Discount (15%)</span>
                    <span className="font-mono tabular-nums">
                      -${discount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>
                    {deliveryMode === 'pickup' ? 'Pickup Fee' : 'Courier Delivery'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {deliveryFee === 0 ? '$0.00' : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Kitchen Packaging & Service</span>
                  <span className="font-mono tabular-nums">
                    ${serviceFee.toFixed(2)}
                  </span>
                </div>
                {deliveryMode === 'delivery' && (
                  <div className="flex justify-between text-zinc-600">
                    <span>Courier Tip</span>
                    <span className="font-mono tabular-nums">
                      ${tip.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-zinc-200 flex justify-between text-sm font-bold text-zinc-900">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                >
                  {formError}
                </p>
              )}
            </div>

            {/* Sticky Submit Button */}
            <div className="sticky bottom-0 bg-white border-t border-zinc-200 p-5">
              <button
                type="submit"
                className="w-full h-12 px-5 inline-flex items-center justify-between text-sm font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer"
              >
                <span>
                  {paymentMethod === 'cod'
                    ? 'Confirm Cash on Delivery Order'
                    : 'Place Order'}
                </span>
                <span className="font-mono tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
