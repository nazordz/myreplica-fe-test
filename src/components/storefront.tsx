"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import * as Yup from "yup";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
  accent: string;
};

type CartItem = Product & {
  quantity: number;
};

type Toast = {
  id: number;
  message: string;
};

const products: Product[] = [
  {
    id: 1,
    name: "Nebula Earbuds",
    price: 2999,
    category: "Audio",
    description: "Spatial audio earbuds with 32-hour battery life and a matte ceramic case.",
    accent: "from-amber-200 via-orange-100 to-white",
  },
  {
    id: 2,
    name: "Atlas Smartwatch",
    price: 8999,
    category: "Wearables",
    description: "A fitness-first watch with titanium edges, GPS, and deep sleep tracking.",
    accent: "from-emerald-200 via-teal-100 to-white",
  },
  {
    id: 3,
    name: "Flux Power Bank",
    price: 1299,
    category: "Travel",
    description: "Slim 10,000 mAh charger with dual USB-C output and fast pass-through charging.",
    accent: "from-sky-200 via-cyan-100 to-white",
  },
  {
    id: 4,
    name: "Arc Wireless Mouse",
    price: 899,
    category: "Workspace",
    description: "Quiet-click precision mouse with ergonomic sculpting and USB-C recharging.",
    accent: "from-stone-200 via-zinc-100 to-white",
  },
  {
    id: 5,
    name: "Forge Keyboard",
    price: 3999,
    category: "Workspace",
    description: "Low-profile mechanical keyboard with hot-swappable switches and warm backlight.",
    accent: "from-rose-200 via-pink-100 to-white",
  },
  {
    id: 6,
    name: "Halo Webcam",
    price: 2199,
    category: "Studio",
    description: "4K webcam with AI framing, dual microphones, and low-light correction.",
    accent: "from-violet-200 via-fuchsia-100 to-white",
  },
  {
    id: 7,
    name: "Pulse Flash Drive",
    price: 599,
    category: "Storage",
    description: "Compact metal USB drive built for quick transfers, backups, and keychain carry.",
    accent: "from-yellow-200 via-lime-100 to-white",
  },
  {
    id: 8,
    name: "Bloom Speaker",
    price: 1599,
    category: "Audio",
    description: "Desktop speaker with rich mids, fabric wrap, and a clean analog control dial.",
    accent: "from-orange-200 via-red-100 to-white",
  },
];

const checkoutSchema = Yup.object({
  name: Yup.string().min(2, "Enter your full name").required("Name is required"),
  email: Yup.string().email("Enter a valid email").required("Email is required"),
  address: Yup.string().min(10, "Add a fuller delivery address").required("Address is required"),
  notes: Yup.string().max(200, "Keep notes under 200 characters"),
});

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function Storefront() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [query, setQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<CartItem | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const deferredQuery = useDeferredValue(query);

  const filteredProducts = useMemo(() => {
    const keyword = deferredQuery.trim().toLowerCase();

    if (!keyword) {
      return products;
    }

    return products.filter((product) => {
      return (
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword) ||
        product.description.toLowerCase().includes(keyword)
      );
    });
  }, [deferredQuery]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    if (!toasts.length) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setToasts((current) => current.slice(1));
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [toasts]);

  const pushToast = (message: string) => {
    startTransition(() => {
      setToasts((current) => [...current, { id: Date.now() + Math.random(), message }]);
    });
  };

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });

    pushToast(`${product.name} added to your cart`);
  };

  const updateQuantity = (productId: number, amount: number) => {
    setCart((current) => {
      return current.reduce<CartItem[]>((next, item) => {
        if (item.id !== productId) {
          next.push(item);
          return next;
        }

        const quantity = item.quantity + amount;

        if (quantity > 0) {
          next.push({ ...item, quantity });
        }

        return next;
      }, []);
    });
  };

  const removeFromCart = () => {
    if (!removeTarget) {
      return;
    }

    setCart((current) => current.filter((item) => item.id !== removeTarget.id));
    pushToast(`${removeTarget.name} removed from your cart`);
    setRemoveTarget(null);
  };

  const completeCheckout = () => {
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    pushToast("Order placed successfully");
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div className="animate-fade-up rounded-[2rem] border border-white/70 bg-[var(--panel)] p-6 shadow-[var(--shadow)] backdrop-blur md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent-strong)]">
                Luma Cart
              </p>
              <h1 className="text-4xl leading-tight text-slate-900 md:text-6xl">
                A warm, fast storefront built for decisive shopping.
              </h1>
              <p className="max-w-xl text-base leading-7 text-slate-600 md:text-lg">
                Browse premium desk and travel tech, search instantly, fine-tune quantities, and
                check out through a validated flow without losing the cart context on mobile.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:w-[24rem]">
              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-medium text-slate-600">Search products</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Headphones, workspace, storage..."
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-900 outline-none ring-0 transition focus:border-[var(--accent)]"
                />
              </label>

              <div className="rounded-2xl bg-slate-900 px-4 py-4 text-white">
                <p className="text-sm text-white/70">Cart items</p>
                <p className="mt-2 text-3xl font-semibold">{cartCount}</p>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="rounded-2xl bg-[var(--accent)] px-4 py-4 text-left text-white transition hover:bg-[var(--accent-strong)]"
              >
                <p className="text-sm text-white/70">Current total</p>
                <p className="mt-2 text-2xl font-semibold">{currency.format(cartTotal)}</p>
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <article
              key={product.id}
              className="animate-fade-up overflow-hidden rounded-[1.75rem] border border-white/70 bg-[var(--panel-strong)] shadow-[var(--shadow)] backdrop-blur"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className={`h-44 bg-gradient-to-br ${product.accent} p-5`}>
                <div className="flex h-full flex-col justify-between rounded-[1.25rem] border border-white/60 bg-white/35 p-4 backdrop-blur">
                  <span className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                    {product.category}
                  </span>
                  <div>
                    <p className="text-2xl font-semibold text-slate-900">{product.name}</p>
                    <p className="mt-2 max-w-xs text-sm leading-6 text-slate-600">
                      {product.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Price</p>
                    <p className="mt-1 text-3xl font-semibold text-slate-900">
                      {currency.format(product.price)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--mint)]/15 px-3 py-1 text-sm font-medium text-[var(--mint)]">
                    Ready to ship
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="w-full rounded-full bg-slate-900 px-4 py-3 font-medium text-white transition hover:-translate-y-0.5 hover:bg-slate-700"
                >
                  Add to cart
                </button>
              </div>
            </article>
          ))}
        </div>

        {!filteredProducts.length && (
          <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/70 p-10 text-center text-slate-500">
            No products matched that search. Try a category like <span className="font-semibold">Audio</span>
            {" "}or <span className="font-semibold">Workspace</span>.
          </div>
        )}
      </section>

      <aside
        className={`fixed inset-y-0 right-0 z-30 w-full max-w-md transform border-l border-white/70 bg-[var(--panel-strong)] p-6 shadow-[var(--shadow)] backdrop-blur transition duration-300 ${isCartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Your cart</p>
              <h2 className="mt-2 text-3xl text-slate-900">Order summary</h2>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-500 transition hover:border-slate-400 hover:text-slate-900"
            >
              Close
            </button>
          </div>

          <div className="mt-6 flex-1 space-y-4 overflow-y-auto pr-1">
            {cart.length ? (
              cart.map((item) => (
                <div key={item.id} className="rounded-[1.5rem] border border-slate-200 bg-white/90 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRemoveTarget(item)}
                      className="text-sm font-medium text-[var(--accent)] transition hover:text-[var(--accent-strong)]"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center rounded-full bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="rounded-full px-3 py-2 text-slate-700 transition hover:bg-white"
                        aria-label={`Decrease quantity for ${item.name}`}
                      >
                        -
                      </button>
                      <span className="min-w-10 text-center text-sm font-semibold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="rounded-full px-3 py-2 text-slate-700 transition hover:bg-white"
                        aria-label={`Increase quantity for ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <p className="text-lg font-semibold text-slate-900">
                      {currency.format(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-500">
                Your cart is empty. Add a few pieces and the checkout dialog will be ready.
              </div>
            )}
          </div>

          <div className="mt-6 rounded-[1.75rem] bg-slate-900 p-5 text-white">
            <div className="flex items-center justify-between text-sm text-white/70">
              <span>Total items</span>
              <span>{cartCount}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-lg">Total</span>
              <span className="text-3xl font-semibold">{currency.format(cartTotal)}</span>
            </div>
            <button
              type="button"
              disabled={!cart.length}
              onClick={() => setIsCheckoutOpen(true)}
              className="mt-5 w-full rounded-full bg-[var(--accent)] px-4 py-3 font-medium text-white transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/50"
            >
              Checkout
            </button>
          </div>
        </div>
      </aside>

      {(isCartOpen || isCheckoutOpen || removeTarget) && (
        <button
          type="button"
          aria-label="Close overlay"
          className="fixed inset-0 z-20 bg-slate-950/30 backdrop-blur-sm"
          onClick={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(false);
            setRemoveTarget(null);
          }}
        />
      )}

      {removeTarget && (
        <section className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-[var(--shadow)]">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Remove item</p>
            <h2 className="mt-2 text-3xl text-slate-900">Delete {removeTarget.name}?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              This removes the item from the cart entirely. You can still add it back from the catalog.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-slate-700 transition hover:border-slate-400"
              >
                Keep it
              </button>
              <button
                type="button"
                onClick={removeFromCart}
                className="flex-1 rounded-full bg-[var(--accent)] px-4 py-3 text-white transition hover:bg-[var(--accent-strong)]"
              >
                Remove item
              </button>
            </div>
          </div>
        </section>
      )}

      {isCheckoutOpen && (
        <section className="fixed inset-0 z-40 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-[var(--shadow)] md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Checkout</p>
                <h2 className="mt-2 text-3xl text-slate-900">Delivery details</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-500 transition hover:border-slate-400 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <Formik
              initialValues={{ name: "", email: "", address: "", notes: "" }}
              validationSchema={checkoutSchema}
              onSubmit={(_, helpers) => {
                helpers.setSubmitting(true);

                window.setTimeout(() => {
                  helpers.setSubmitting(false);
                  helpers.resetForm();
                  completeCheckout();
                }, 900);
              }}
            >
              {({ isSubmitting }) => (
                <Form className="mt-8 grid gap-5">
                  <FormField name="name" label="Full name" placeholder="Avery Morgan" />
                  <FormField name="email" label="Email address" placeholder="avery@example.com" type="email" />
                  <FormField
                    name="address"
                    label="Delivery address"
                    placeholder="14 Orchard Lane, Brooklyn, NY"
                    as="textarea"
                  />
                  <FormField
                    name="notes"
                    label="Delivery notes"
                    placeholder="Leave at the front desk"
                    as="textarea"
                  />

                  <div className="rounded-[1.75rem] bg-slate-50 p-5">
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <span>Items</span>
                      <span>{cartCount}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-lg font-semibold text-slate-900">
                      <span>Order total</span>
                      <span>{currency.format(cartTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-full bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isSubmitting ? "Processing order..." : "Place order"}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </section>
      )}

      <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-slide-in rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-lg"
          >
            {toast.message}
          </div>
        ))}
      </div>
    </main>
  );
}

type FormFieldProps = {
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  as?: "input" | "textarea";
};

function FormField({
  name,
  label,
  placeholder,
  type = "text",
  as = "input",
}: FormFieldProps) {
  const fieldClassName =
    "mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-[var(--accent)]";

  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <Field
        as={as}
        name={name}
        type={type}
        placeholder={placeholder}
        rows={as === "textarea" ? 4 : undefined}
        className={fieldClassName}
      />
      <ErrorMessage name={name}>
        {(message) => <p className="mt-2 text-sm text-[var(--accent-strong)]">{message}</p>}
      </ErrorMessage>
    </label>
  );
}
