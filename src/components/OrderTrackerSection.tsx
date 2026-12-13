import { Bike, CheckCircle2, ChefHat, Clock, PackageCheck } from 'lucide-react';
import { OrderRecord, OrderStage } from '../types/delivery';

const STAGES: Array<{
  key: OrderStage;
  label: string;
  detail: string;
}> = [
  {
    key: 'confirmed',
    label: 'Order Confirmed',
    detail: 'Ticket received by kitchen dispatch',
  },
  {
    key: 'preparing',
    label: 'Kitchen Preparing',
    detail: 'Plated fresh and sealed in thermal vessels',
  },
  {
    key: 'en_route',
    label: 'Courier En Route',
    detail: 'Rider heading toward your doorstep',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    detail: 'Handed off at destination',
  },
];

interface OrderTrackerSectionProps {
  activeOrder: OrderRecord | null;
  orderHistory: OrderRecord[];
  onAdvanceStage: (orderId: string) => void;
  onSelectOrder: (order: OrderRecord) => void;
}

export function OrderTrackerSection({
  activeOrder,
  orderHistory,
  onAdvanceStage,
  onSelectOrder,
}: OrderTrackerSectionProps) {
  const currentStageIndex = activeOrder
    ? STAGES.findIndex((s) => s.key === activeOrder.stage)
    : -1;

  const progressPercent =
    currentStageIndex <= 0
      ? 12
      : currentStageIndex === 1
        ? 45
        : currentStageIndex === 2
          ? 78
          : 100;

  return (
    <section
      id="tracker"
      className="py-12 lg:py-16 bg-white border-t border-zinc-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
              Live Order Dispatch & Verification
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-1.5">
              Track kitchen prep, thermal dispatch, and verified courier arrival in real time.
            </p>
          </div>
          {activeOrder && activeOrder.stage !== 'delivered' && (
            <button
              type="button"
              onClick={() => onAdvanceStage(activeOrder.id)}
              className="px-4 py-2 min-h-[38px] text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              Simulate Next Dispatch Stage
            </button>
          )}
        </div>

        {!activeOrder ? (
          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                No Active Dispatch
              </p>
              <h3 className="font-display text-xl font-bold text-zinc-900">
                Place an order to unlock live courier tracking
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
                Once you confirm an order from your bag, this panel updates automatically with your order confirmation code, itemized receipt, courier route map, and four-stage kitchen status.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {STAGES.map((s, idx) => (
                <div
                  key={s.key}
                  className="bg-white border border-zinc-200 rounded-lg p-3.5"
                >
                  <p className="font-mono text-xs text-zinc-400 tabular-nums">
                    0{idx + 1}
                  </p>
                  <p className="text-xs font-semibold text-zinc-900 mt-1">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Active Order Status & Route Map */}
            <div className="lg:col-span-7 bg-zinc-50 border border-zinc-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-200">
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-zinc-500 tabular-nums">
                    <span className="font-mono font-semibold text-zinc-900">
                      Order #{activeOrder.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeOrder.mode === 'pickup'
                        ? 'Kitchen Pickup'
                        : `Courier: ${activeOrder.courierName}`}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-900 mt-1">
                    {STAGES[currentStageIndex]?.label ?? 'Order Confirmed'}
                  </h3>
                  <p className="text-sm text-zinc-600 mt-0.5">
                    {STAGES[currentStageIndex]?.detail}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-zinc-500">
                    {activeOrder.stage === 'delivered'
                      ? 'Completed'
                      : 'Estimated Arrival'}
                  </p>
                  <p className="font-mono text-lg font-bold text-zinc-900 tabular-nums">
                    {activeOrder.stage === 'delivered'
                      ? 'Arrived'
                      : `${activeOrder.etaMinutes} min`}
                  </p>
                </div>
              </div>

              {/* Clean Custom SVG Neighborhood Dispatch Path */}
              <div className="bg-white border border-zinc-200 rounded-lg p-4">
                <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
                  <span>Kitchen District</span>
                  <span className="truncate max-w-[220px] font-medium text-zinc-700">
                    {activeOrder.address}
                  </span>
                </div>
                <svg
                  viewBox="0 0 600 84"
                  className="w-full h-16"
                  role="img"
                  aria-label="Delivery progress path"
                >
                  {/* Subtle neighborhood grid lines */}
                  <line
                    x1="28"
                    y1="42"
                    x2="572"
                    y2="42"
                    stroke="#E4E4E7"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <line
                    x1="28"
                    y1="42"
                    x2={28 + (544 * progressPercent) / 100}
                    y2="42"
                    stroke="#B91C1C"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Origin Node */}
                  <circle cx="28" cy="42" r="7" fill="#18181B" />
                  {/* Courier Marker */}
                  <circle
                    cx={28 + (544 * progressPercent) / 100}
                    cy="42"
                    r="9"
                    fill="#B91C1C"
                  />
                  <circle
                    cx={28 + (544 * progressPercent) / 100}
                    cy="42"
                    r="3.5"
                    fill="#FFFFFF"
                  />
                  {/* Destination Node */}
                  <circle
                    cx="572"
                    cy="42"
                    r="7"
                    fill={
                      activeOrder.stage === 'delivered' ? '#15803D' : '#D4D4D8'
                    }
                  />
                </svg>
              </div>

              {/* 4-Stage Step List */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STAGES.map((stage, idx) => {
                  const completed = idx <= currentStageIndex;
                  const isCurrent = idx === currentStageIndex;
                  const Icon =
                    idx === 0
                      ? CheckCircle2
                      : idx === 1
                        ? ChefHat
                        : idx === 2
                          ? Bike
                          : PackageCheck;

                  return (
                    <div
                      key={stage.key}
                      className={`p-3 rounded-lg border transition-colors ${
                        isCurrent
                          ? 'bg-white border-zinc-900'
                          : completed
                            ? 'bg-white border-zinc-200'
                            : 'bg-zinc-100/60 border-zinc-200/70 opacity-65'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mb-2 ${
                          isCurrent
                            ? 'text-red-700'
                            : completed
                              ? 'text-zinc-900'
                              : 'text-zinc-400'
                        }`}
                        strokeWidth={1.75}
                      />
                      <p className="text-xs font-semibold text-zinc-900 leading-snug">
                        {stage.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Itemized Receipt & History */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Receipt Summary
                  </h3>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {activeOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery'
                      : activeOrder.paymentMethod === 'apple_pay'
                        ? 'Apple Pay'
                        : 'Card ··4242'}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  {activeOrder.items.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="flex justify-between gap-3 text-zinc-700"
                    >
                      <span>
                        <strong className="font-mono text-zinc-900 tabular-nums">
                          {item.quantity}x
                        </strong>{' '}
                        {item.dish.name}
                      </span>
                      <span className="font-mono text-zinc-900 tabular-nums shrink-0">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-zinc-100 space-y-1.5 text-xs text-zinc-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      ${activeOrder.subtotal.toFixed(2)}
                    </span>
                  </div>
                  {activeOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">
                        -${activeOrder.discount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery & Service</span>
                    <span className="font-mono tabular-nums">
                      $
                      {(
                        activeOrder.deliveryFee + activeOrder.serviceFee
                      ).toFixed(2)}
                    </span>
                  </div>
                  {activeOrder.tip > 0 && (
                    <div className="flex justify-between">
                      <span>Courier Tip</span>
                      <span className="font-mono tabular-nums">
                        ${activeOrder.tip.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-zinc-200 flex justify-between text-sm font-bold text-zinc-900">
                    <span>Total Paid</span>
                    <span className="font-mono tabular-nums">
                      ${activeOrder.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {orderHistory.length > 1 && (
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Recent Orders</span>
                  </h4>
                  <div className="space-y-2">
                    {orderHistory.slice(0, 4).map((ord) => (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => onSelectOrder(ord)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          ord.id === activeOrder.id
                            ? 'bg-white border-zinc-900 font-semibold text-zinc-900'
                            : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-400'
                        }`}
                      >
                        <span className="font-mono tabular-nums">
                          #{ord.id} · {ord.items.length} item
                          {ord.items.length === 1 ? '' : 's'}
                        </span>
                        <span className="font-mono tabular-nums text-zinc-900">
                          ${ord.total.toFixed(2)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
