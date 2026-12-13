/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { DishPurchaseModal } from './components/DishPurchaseModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { KitchenExplorer } from './components/KitchenExplorer';
import { KitchenMenuDrawer } from './components/KitchenMenuDrawer';
import { OrderTrackerSection } from './components/OrderTrackerSection';
import { NEIGHBORHOOD_PRESETS } from './data/kitchens';
import {
  CartItem,
  DeliveryMode,
  DishAddOn,
  DishOption,
  Kitchen,
  MenuItem,
  OrderRecord,
  OrderStage,
  PaymentMethod,
} from './types/delivery';

const BAG_STORAGE_KEY = 'tablefront_bag_v1';
const ORDERS_STORAGE_KEY = 'tablefront_orders_v1';

const STAGE_SEQUENCE: OrderStage[] = [
  'confirmed',
  'preparing',
  'en_route',
  'delivered',
];

const COURIERS = ['Marcus T.', 'Sora K.', 'Devon L.', 'Nadia R.'];

function readStoredJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [address, setAddress] = useState(NEIGHBORHOOD_PRESETS[0].address);
  const [activeNeighborhoodId, setActiveNeighborhoodId] = useState(
    NEIGHBORHOOD_PRESETS[0].id
  );
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('delivery');

  const [bag, setBag] = useState<CartItem[]>(() =>
    readStoredJSON<CartItem[]>(BAG_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStoredJSON<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );
  const [activeOrderId, setActiveOrderId] = useState<string | null>(() => {
    const stored = readStoredJSON<OrderRecord[]>(ORDERS_STORAGE_KEY, []);
    return stored[0]?.id ?? null;
  });

  const [activeKitchen, setActiveKitchen] = useState<Kitchen | null>(null);
  const [customizingDish, setCustomizingDish] = useState<MenuItem | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist bag and orders
  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  // Escape key closes overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (customizingDish) {
          setCustomizingDish(null);
        } else if (isBagOpen) {
          setIsBagOpen(false);
        } else if (activeKitchen) {
          setActiveKitchen(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [customizingDish, isBagOpen, activeKitchen]);

  // Subtle auto-dismissing cart feedback toast
  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activePreset =
    NEIGHBORHOOD_PRESETS.find((p) => p.id === activeNeighborhoodId) ??
    NEIGHBORHOOD_PRESETS[0];

  const handleSelectPreset = (presetId: string) => {
    const found = NEIGHBORHOOD_PRESETS.find((p) => p.id === presetId);
    if (found) {
      setActiveNeighborhoodId(found.id);
      setAddress(found.address);
    }
  };

  const addItemToBag = useCallback(
    ({
      dish,
      selectedOption,
      selectedAddOns,
      quantity,
      notes,
    }: {
      dish: MenuItem;
      selectedOption: DishOption;
      selectedAddOns: DishAddOn[];
      quantity: number;
      notes: string;
    }) => {
      const unitPrice =
        dish.price +
        (selectedOption?.priceDelta ?? 0) +
        selectedAddOns.reduce((sum, a) => sum + a.price, 0);

      const addOnKey = selectedAddOns
        .map((a) => a.id)
        .sort()
        .join(',');
      const signature = `${dish.id}__${selectedOption.id}__${addOnKey}__${notes}`;

      setBag((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            `${item.dish.id}__${item.selectedOption.id}__${item.selectedAddOns
              .map((a) => a.id)
              .sort()
              .join(',')}__${item.notes}` === signature
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }

        const newItem: CartItem = {
          cartItemId: `${dish.id}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          dish,
          selectedOption,
          selectedAddOns,
          quantity,
          notes,
          unitPrice,
        };
        return [...prev, newItem];
      });

      showToast(`Added ${quantity}× ${dish.name} to bag`);
    },
    [showToast]
  );

  const handleQuickAddDish = useCallback(
    (dish: MenuItem) => {
      addItemToBag({
        dish,
        selectedOption: dish.options[0],
        selectedAddOns: [],
        quantity: 1,
        notes: '',
      });
    },
    [addItemToBag]
  );

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setBag((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = (details: {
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
  }) => {
    const orderNum = `TF-${Math.floor(1000 + Math.random() * 9000)}`;
    const courierName = COURIERS[Math.floor(Math.random() * COURIERS.length)];

    const newOrder: OrderRecord = {
      id: orderNum,
      createdAt: new Date().toISOString(),
      mode: deliveryMode,
      address: details.address,
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      instructions: details.instructions,
      paymentMethod: details.paymentMethod,
      items: bag,
      subtotal: details.subtotal,
      deliveryFee: details.deliveryFee,
      serviceFee: details.serviceFee,
      discount: details.discount,
      tip: details.tip,
      total: details.total,
      stage: 'confirmed',
      etaMinutes:
        deliveryMode === 'pickup' ? 15 : 26 + activePreset.etaOffset,
      courierName,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newOrder.id);
    setBag([]);
    setIsBagOpen(false);
    showToast(`Order #${newOrder.id} confirmed`);

    window.setTimeout(() => {
      const tracker = document.getElementById('tracker');
      if (tracker) {
        tracker.scrollIntoView({ behavior: 'smooth' });
      }
    }, 120);
  };

  const advanceOrderStage = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = STAGE_SEQUENCE.indexOf(order.stage);
        if (idx === -1 || idx >= STAGE_SEQUENCE.length - 1) return order;
        const nextStage = STAGE_SEQUENCE[idx + 1];
        const nextEta =
          nextStage === 'preparing'
            ? Math.max(10, order.etaMinutes - 7)
            : nextStage === 'en_route'
              ? Math.max(4, order.etaMinutes - 14)
              : 0;
        return {
          ...order,
          stage: nextStage,
          etaMinutes: nextEta,
        };
      })
    );
  }, []);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? orders[0] ?? null,
    [orders, activeOrderId]
  );

  // Automatic gentle stage progression for an active non-delivered order
  useEffect(() => {
    if (!activeOrder || activeOrder.stage === 'delivered') return;
    const timer = window.setTimeout(() => {
      advanceOrderStage(activeOrder.id);
    }, 14000);
    return () => window.clearTimeout(timer);
  }, [activeOrder, advanceOrderStage]);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const bagSubtotal = bag.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      <Header
        bagCount={bagCount}
        bagTotal={bagSubtotal}
        onOpenBag={() => setIsBagOpen(true)}
        hasActiveOrder={Boolean(
          activeOrder && activeOrder.stage !== 'delivered'
        )}
      />

      <main className="flex-1">
        <HeroSection
          address={address}
          onAddressChange={setAddress}
          deliveryMode={deliveryMode}
          onDeliveryModeChange={setDeliveryMode}
          activeNeighborhoodId={activeNeighborhoodId}
          onSelectPreset={handleSelectPreset}
          etaOffset={activePreset.etaOffset}
        />

        <KitchenExplorer
          deliveryMode={deliveryMode}
          etaOffset={activePreset.etaOffset}
          onOpenKitchen={(kitchen) => setActiveKitchen(kitchen)}
          onSelectDish={(dish) => setCustomizingDish(dish)}
          onQuickAddDish={handleQuickAddDish}
        />

        <OrderTrackerSection
          activeOrder={activeOrder}
          orderHistory={orders}
          onAdvanceStage={advanceOrderStage}
          onSelectOrder={(ord) => setActiveOrderId(ord.id)}
        />
      </main>

      <Footer />

      {/* Kitchen Full Menu Slide-Over */}
      <KitchenMenuDrawer
        kitchen={activeKitchen}
        deliveryMode={deliveryMode}
        etaOffset={activePreset.etaOffset}
        onClose={() => setActiveKitchen(null)}
        onSelectDish={(dish) => setCustomizingDish(dish)}
        onQuickAddDish={handleQuickAddDish}
      />

      {/* Dish Customization Contiguous Purchase Modal */}
      <DishPurchaseModal
        dish={customizingDish}
        onClose={() => setCustomizingDish(null)}
        onAddToBag={addItemToBag}
      />

      {/* Slide-Over Bag & Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isBagOpen}
        items={bag}
        deliveryMode={deliveryMode}
        address={address}
        onAddressChange={setAddress}
        onDeliveryModeChange={setDeliveryMode}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBag([])}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Non-intrusive Add-to-Bag Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 bg-zinc-900 text-white px-4 py-3 rounded-lg shadow-lg border border-zinc-800 flex items-center gap-4 text-xs font-medium"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="text-red-400 hover:text-red-300 font-semibold underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}
