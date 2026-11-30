import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Coffee, ShoppingBag, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '../context/CartContext';
import { calculateOrderSummary, hasFreshItems } from '../utils/cart';
import { formatIDR } from '../utils/currency';
import { EASE_EDITORIAL, SPRING_PILL } from '../utils/motion';
import type { FulfillmentMethod, OrderReceipt, PickupWindow } from '../types/shop';

const PICKUP_WINDOWS: PickupWindow[] = ['In 15 mins', 'In 30 mins', 'In 1 hour'];

interface FormErrors {
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
}

function generateOrderId(): string {
  const randomCode = Math.floor(100000 + Math.random() * 900000);
  return `SORA-${randomCode}`;
}

export function CheckoutPage() {
  const { items, clearCart } = useCart();

  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('pickup');
  const [pickupWindow, setPickupWindow] = useState<PickupWindow>('In 15 mins');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  if (receipt) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
          className="rounded-md border border-[#DDD3C5] bg-[#FAF7F2] p-6 sm:p-10"
        >
          <div className="flex items-start gap-3 border-b border-[#DDD3C5] pb-6">
            <motion.span
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24, delay: 0.08 }}
              className="mt-1 inline-flex shrink-0"
            >
              <CheckCircle2 className="h-6 w-6 text-[#B85D3B]" aria-hidden="true" />
            </motion.span>
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#6E5D52]">
                Order Confirmed
              </p>
              <h1 className="font-display mt-1 text-3xl text-[#231915] sm:text-4xl">
                Thank you, {receipt.customerName}
              </h1>
              <p className="mt-2 text-sm text-[#6E5D52]">
                Order ID:{' '}
                <span className="tabular-nums font-semibold text-[#231915]">
                  {receipt.orderId}
                </span>
              </p>
            </div>
          </div>

          <div className="grid gap-6 border-b border-[#DDD3C5] py-6 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Fulfillment Details
              </h2>
              {receipt.fulfillment === 'pickup' ? (
                <div className="mt-2 space-y-1 text-sm text-[#231915]">
                  <p className="font-medium">Pickup at Bar</p>
                  <p className="text-[#6E5D52]">Window: {receipt.pickupWindow}</p>
                  <p className="text-[#6E5D52]">Sora Roastery &amp; Bar — Jl. Senopati No. 48</p>
                </div>
              ) : (
                <div className="mt-2 space-y-1 text-sm text-[#231915]">
                  <p className="font-medium">Courier Delivery</p>
                  <p className="text-[#6E5D52]">{receipt.deliveryAddress}</p>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Guest Contact
              </h2>
              <div className="mt-2 space-y-1 text-sm text-[#231915]">
                <p className="font-medium">{receipt.customerName}</p>
                <p className="tabular-nums text-[#6E5D52]">{receipt.customerPhone}</p>
                {receipt.notes && (
                  <p className="mt-2 rounded-md border border-[#DDD3C5] bg-[#EDE4D5] px-3 py-2 text-xs text-[#6E5D52]">
                    Note: {receipt.notes}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="py-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
              Itemized Summary
            </h2>
            <ul className="mt-4 divide-y divide-[#DDD3C5]">
              {receipt.items.map((item) => {
                const optionText = Object.entries(item.selectedOptions)
                  .filter(([, val]) => Boolean(val))
                  .map(([key, val]) => `${key}: ${val}`)
                  .join(' · ');

                return (
                  <li key={item.cartKey} className="flex items-start justify-between gap-4 py-3 text-sm">
                    <div>
                      <p className="font-medium text-[#231915]">
                        <span className="tabular-nums">{item.quantity}×</span> {item.name}
                      </p>
                      {optionText && (
                        <p className="mt-0.5 text-xs text-[#6E5D52]">{optionText}</p>
                      )}
                    </div>
                    <span className="tabular-nums shrink-0 font-medium text-[#231915]">
                      {formatIDR(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#DDD3C5] pt-4 text-sm">
              <div className="flex justify-between text-[#6E5D52]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatIDR(receipt.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#6E5D52]">
                <dt>Shipping</dt>
                <dd className="tabular-nums">
                  {receipt.shippingFee === 0 ? 'Free' : formatIDR(receipt.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#DDD3C5] pt-3 text-base font-semibold text-[#231915]">
                <dt>Total Paid</dt>
                <dd className="tabular-nums">{formatIDR(receipt.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-[#DDD3C5] pt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-md bg-[#B85D3B] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#9A492B]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Storefront</span>
            </Link>
          </div>
        </motion.div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-md border border-[#DDD3C5] bg-[#FAF7F2] px-6 py-14 sm:px-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-md border border-[#DDD3C5] bg-[#EDE4D5] text-[#6E5D52]">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl text-[#231915] sm:text-4xl">
            Your bag is empty
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6E5D52]">
            Add single-origin roasts, brewing gear, or fresh cafe drinks to your bag before heading to checkout.
          </p>
          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#B85D3B] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#9A492B]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </section>
    );
  }

  const containsFreshItems = hasFreshItems(items);
  const hasFreshDeliveryConflict = fulfillment === 'delivery' && containsFreshItems;
  const summary = calculateOrderSummary(items, fulfillment);

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = customerName.trim();
    const digitsOnly = customerPhone.replace(/\D/g, '');
    const trimmedPhone = customerPhone.trim();

    if (trimmedName.length < 2) {
      nextErrors.customerName = 'Please enter your full name (at least 2 characters).';
    }

    if (!trimmedPhone || !/^[+\d\s()-]+$/.test(trimmedPhone) || digitsOnly.length < 9) {
      nextErrors.customerPhone = 'Please enter a valid phone or WhatsApp number (at least 9 digits).';
    }

    if (fulfillment === 'delivery' && deliveryAddress.trim().length === 0) {
      nextErrors.deliveryAddress = 'Please enter your delivery street address.';
    }

    return nextErrors;
  };

  const handleFulfillmentChange = (method: FulfillmentMethod) => {
    setFulfillment(method);
    if (method === 'pickup') {
      setErrors((prev) => ({ ...prev, deliveryAddress: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (hasFreshDeliveryConflict) {
      return;
    }

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const createdReceipt: OrderReceipt = {
      orderId: generateOrderId(),
      createdAt: new Date().toISOString(),
      fulfillment,
      pickupWindow: fulfillment === 'pickup' ? pickupWindow : undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: fulfillment === 'delivery' ? deliveryAddress.trim() : undefined,
      notes: notes.trim() ? notes.trim() : undefined,
      items: items.map((item) => ({ ...item, selectedOptions: { ...item.selectedOptions } })),
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      total: summary.total,
    };

    setErrors({});
    setReceipt(createdReceipt);
    clearCart();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD3C5] pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#6E5D52]">
            Sora Roastery &amp; Bar
          </p>
          <h1 className="font-display mt-1 text-4xl text-[#231915]">Checkout</h1>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E5D52] transition-colors hover:text-[#231915]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Continue Browsing</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-md border border-[#DDD3C5] bg-[#FAF7F2] p-6">
            <h2 className="font-display text-2xl text-[#231915]">Fulfillment Method</h2>
            <p className="mt-1 text-sm text-[#6E5D52]">
              Choose bar pickup for immediate service or courier delivery for beans and brewing gear.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={fulfillment === 'pickup'}
                onClick={() => handleFulfillmentChange('pickup')}
                className={`relative flex items-start gap-3 rounded-md border p-4 text-left transition-colors ${
                  fulfillment === 'pickup'
                    ? 'border-[#B85D3B] bg-[#EDE4D5]/70 text-[#231915]'
                    : 'border-[#DDD3C5] bg-[#F5EFE6] text-[#231915] hover:border-[#6E5D52]'
                }`}
              >
                {fulfillment === 'pickup' && (
                  <motion.span
                    layoutId="checkout-fulfillment-pill"
                    transition={SPRING_PILL}
                    className="pointer-events-none absolute inset-0 rounded-md border-2 border-[#B85D3B]"
                    aria-hidden="true"
                  />
                )}
                <Coffee className="mt-0.5 h-5 w-5 shrink-0 text-[#B85D3B]" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold">Pickup at Bar</span>
                  <span className="tabular-nums mt-0.5 block text-xs text-[#6E5D52]">
                    Rp 0 · All items eligible
                  </span>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={fulfillment === 'delivery'}
                onClick={() => handleFulfillmentChange('delivery')}
                className={`relative flex items-start gap-3 rounded-md border p-4 text-left transition-colors ${
                  fulfillment === 'delivery'
                    ? 'border-[#B85D3B] bg-[#EDE4D5]/70 text-[#231915]'
                    : 'border-[#DDD3C5] bg-[#F5EFE6] text-[#231915] hover:border-[#6E5D52]'
                }`}
              >
                {fulfillment === 'delivery' && (
                  <motion.span
                    layoutId="checkout-fulfillment-pill"
                    transition={SPRING_PILL}
                    className="pointer-events-none absolute inset-0 rounded-md border-2 border-[#B85D3B]"
                    aria-hidden="true"
                  />
                )}
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#B85D3B]" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold">Courier Delivery</span>
                  <span className="tabular-nums mt-0.5 block text-xs text-[#6E5D52]">
                    {summary.amountToFreeShipping === 0 && !containsFreshItems
                      ? 'Free (order >= Rp 300.000)'
                      : 'Rp 15.000 · Free >= Rp 300.000'}
                  </span>
                </div>
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {fulfillment === 'pickup' && (
                <motion.div
                  key="pickup"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                  className="mt-5 border-t border-[#DDD3C5] pt-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                    Pickup Window
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Pickup Window">
                    {PICKUP_WINDOWS.map((windowOption) => (
                      <button
                        key={windowOption}
                        type="button"
                        aria-pressed={pickupWindow === windowOption}
                        onClick={() => setPickupWindow(windowOption)}
                        className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
                          pickupWindow === windowOption
                            ? 'border-[#B85D3B] bg-[#B85D3B] text-[#FAF7F2]'
                            : 'border-[#DDD3C5] bg-[#F5EFE6] text-[#231915] hover:border-[#6E5D52]'
                        }`}
                      >
                        {windowOption}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {hasFreshDeliveryConflict && (
                <motion.div
                  key="fresh-delivery-conflict"
                  role="alert"
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -6, height: 0 }}
                  transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                  className="overflow-hidden"
                >
                  <div className="mt-5 rounded-md border border-[#A63A2B] bg-[#A63A2B]/10 p-4 text-[#A63A2B]">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold">
                          Fresh bar drinks and pastries are pickup-only
                        </p>
                        <p className="mt-1 text-xs leading-relaxed">
                          Your bag includes fresh cafe items that cannot be shipped via courier delivery. Switch to Pickup at Bar to complete your order.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleFulfillmentChange('pickup')}
                          className="mt-3 inline-flex items-center rounded-md border border-[#A63A2B] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#A63A2B] transition-colors hover:bg-[#A63A2B] hover:text-[#FAF7F2]"
                        >
                          Switch to Pickup at Bar
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="rounded-md border border-[#DDD3C5] bg-[#FAF7F2] p-6">
            <h2 className="font-display text-2xl text-[#231915]">Guest Details</h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E5D52]"
                >
                  Full Name
                </label>
                <input
                  id="customer-name"
                  name="customerName"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) {
                      setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.customerName)}
                  aria-describedby={errors.customerName ? 'customer-name-error' : undefined}
                  placeholder="e.g. Nadia Kusuma"
                  className={`mt-1.5 w-full rounded-md border bg-[#F5EFE6] px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5D52]/60 focus:outline-none ${
                    errors.customerName
                      ? 'border-[#A63A2B]'
                      : 'border-[#DDD3C5] focus:border-[#B85D3B]'
                  }`}
                />
                <AnimatePresence initial={false}>
                  {errors.customerName && (
                    <motion.p
                      key="customer-name-error"
                      id="customer-name-error"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                      className="mt-1.5 text-xs text-[#A63A2B]"
                    >
                      {errors.customerName}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E5D52]"
                >
                  Phone / WhatsApp Number
                </label>
                <input
                  id="customer-phone"
                  name="customerPhone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (errors.customerPhone) {
                      setErrors((prev) => ({ ...prev, customerPhone: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.customerPhone)}
                  aria-describedby={errors.customerPhone ? 'customer-phone-error' : undefined}
                  placeholder="e.g. 081234567890"
                  className={`tabular-nums mt-1.5 w-full rounded-md border bg-[#F5EFE6] px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5D52]/60 focus:outline-none ${
                    errors.customerPhone
                      ? 'border-[#A63A2B]'
                      : 'border-[#DDD3C5] focus:border-[#B85D3B]'
                  }`}
                />
                <AnimatePresence initial={false}>
                  {errors.customerPhone && (
                    <motion.p
                      key="customer-phone-error"
                      id="customer-phone-error"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                      className="mt-1.5 text-xs text-[#A63A2B]"
                    >
                      {errors.customerPhone}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {fulfillment === 'delivery' && (
                  <motion.div
                    key="delivery"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                  >
                    <label
                      htmlFor="delivery-address"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#6E5D52]"
                    >
                      Delivery Street Address
                    </label>
                    <textarea
                      id="delivery-address"
                      name="deliveryAddress"
                      rows={3}
                      value={deliveryAddress}
                      onChange={(e) => {
                        setDeliveryAddress(e.target.value);
                        if (errors.deliveryAddress) {
                          setErrors((prev) => ({ ...prev, deliveryAddress: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.deliveryAddress)}
                      aria-describedby={errors.deliveryAddress ? 'delivery-address-error' : undefined}
                      placeholder="Street name, house/unit number, district, and postal code"
                      className={`mt-1.5 w-full rounded-md border bg-[#F5EFE6] px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5D52]/60 focus:outline-none ${
                        errors.deliveryAddress
                          ? 'border-[#A63A2B]'
                          : 'border-[#DDD3C5] focus:border-[#B85D3B]'
                      }`}
                    />
                    <AnimatePresence initial={false}>
                      {errors.deliveryAddress && (
                        <motion.p
                          key="delivery-address-error"
                          id="delivery-address-error"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                          className="mt-1.5 text-xs text-[#A63A2B]"
                        >
                          {errors.deliveryAddress}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E5D52]"
                >
                  Barista / Delivery Notes (Optional)
                </label>
                <input
                  id="order-notes"
                  name="notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Grind request, gate code, or cup sleeve note"
                  className="mt-1.5 w-full rounded-md border border-[#DDD3C5] bg-[#F5EFE6] px-3.5 py-2.5 text-sm text-[#231915] placeholder:text-[#6E5D52]/60 focus:border-[#B85D3B] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-md border border-[#DDD3C5] bg-[#FAF7F2] p-6">
            <h2 className="font-display text-2xl text-[#231915]">Order Summary</h2>

            <ul className="mt-4 divide-y divide-[#DDD3C5]">
              {items.map((item) => {
                const optionText = Object.entries(item.selectedOptions)
                  .filter(([, val]) => Boolean(val))
                  .map(([key, val]) => `${key}: ${val}`)
                  .join(' · ');

                return (
                  <li key={item.cartKey} className="flex items-start justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#231915]">
                        <span className="tabular-nums">{item.quantity}×</span> {item.name}
                      </p>
                      {optionText && (
                        <p className="mt-0.5 text-xs text-[#6E5D52]">{optionText}</p>
                      )}
                    </div>
                    <span className="tabular-nums shrink-0 text-sm font-medium text-[#231915]">
                      {formatIDR(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-[#DDD3C5] pt-4 text-sm">
              <div className="flex items-center justify-between text-[#6E5D52]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-[#231915]">{formatIDR(summary.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-[#6E5D52]">
                <dt>Shipping Fee</dt>
                <dd className="tabular-nums text-[#231915]">
                  {summary.shippingFee === 0 ? 'Free' : formatIDR(summary.shippingFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#DDD3C5] pt-3 text-base font-semibold text-[#231915]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatIDR(summary.total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={hasFreshDeliveryConflict}
              className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-[#B85D3B] px-5 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#9A492B] disabled:cursor-not-allowed disabled:bg-[#DDD3C5] disabled:text-[#6E5D52]"
            >
              Place Order
            </button>
          </div>
        </aside>
      </form>
    </section>
  );
}

export default CheckoutPage;
