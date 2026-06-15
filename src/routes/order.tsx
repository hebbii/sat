import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useI18n, Modal, COUNTRY_CODES, SHIPPING, type CountryCode } from "@/lib/i18n";
import { CountdownChip } from "@/lib/countdown";
import { SiteNav, SiteFooter } from "@/components/SiteNav";

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "Liqui Model 1 — Order" },
      { name: "description", content: "Order your Liqui Model 1 smart bottle." },
    ],
  }),
  component: OrderPage,
});

const UNIT_PRICE = 34.99;
const ORIGINAL_PRICE = 69.99;

function OrderPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [country, setCountry] = useState<CountryCode>("de");
  const [open, setOpen] = useState(false);

  const subtotal = useMemo(() => UNIT_PRICE * qty, [qty]);
  const original = useMemo(() => ORIGINAL_PRICE * qty, [qty]);
  const savings = original - subtotal;
  const shipping = SHIPPING[country] ?? 9.99;
  const total = subtotal + shipping;
  const fmt = (n: number) => n.toFixed(2).replace(".", ",") + " €";

  return (
    <main className="relative min-h-screen pt-28 pb-20">
      <SiteNav variant="page" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] bg-[radial-gradient(60%_60%_at_50%_0%,oklch(0.88_0.07_220/.5),transparent)]" />

      <div className="relative mx-auto max-w-5xl px-4">
        <button onClick={() => navigate({ to: "/" })} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {t.order.back}
        </button>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-4xl md:text-5xl">{t.order.title}</h1>
            <p className="mt-2 text-muted-foreground">{t.order.subtitle}</p>
          </div>
          <CountdownChip />
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); setOpen(true); }}
          className="mt-10 grid gap-8 md:grid-cols-[1.4fr_1fr]"
        >
          <div className="rounded-3xl glass p-7">
            <h2 className="text-lg font-semibold">{t.order.yourInfo}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t.order.first} name="first" required />
              <Field label={t.order.last} name="last" required />
              <Field label={t.order.email} type="email" name="email" required className="sm:col-span-2" />
            </div>

            <h2 className="mt-8 text-lg font-semibold">{t.order.address}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-6">
              <Field label={t.order.street} name="street" required className="sm:col-span-6" />
              <Field label={t.order.zip} name="zip" required className="sm:col-span-2" />
              <Field label={t.order.city} name="city" required className="sm:col-span-4" />
              <label className="sm:col-span-6 text-sm">
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{t.order.country}</span>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value as CountryCode)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-aqua-deep"
                >
                  {COUNTRY_CODES.map((code) => (
                    <option key={code} value={code}>
                      {t.order.countries[code]} — {fmt(SHIPPING[code])}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <aside className="h-fit rounded-3xl glass p-7">
            <h2 className="text-lg font-semibold">{t.order.summary}</h2>
            <div className="mt-5 flex items-center justify-between gap-4 border-b border-border/60 pb-4">
              <div>
                <div className="text-sm font-medium">{t.order.product}</div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs font-semibold">{fmt(UNIT_PRICE)}</span>
                  <span className="text-[10px] text-muted-foreground line-through">{fmt(ORIGINAL_PRICE)}</span>
                  <span className="rounded-full bg-[var(--gradient-aqua)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">−50%</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="h-7 w-7 rounded-full bg-secondary">−</button>
                <span className="w-6 text-center text-sm">{qty}</span>
                <button type="button" onClick={() => setQty(qty + 1)} className="h-7 w-7 rounded-full bg-secondary">+</button>
              </div>
            </div>
            <Row label={t.order.subtotal} value={fmt(subtotal)} />
            <Row label={t.order.save} value={`− ${fmt(savings)}`} highlight />
            <Row label={t.order.ship} value={fmt(shipping)} />
            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-base font-semibold">
              <span>{t.order.total}</span>
              <span className="text-gradient">{fmt(total)}</span>
            </div>
            <div className="mt-3 flex justify-end">
              <CountdownChip />
            </div>
            <button type="submit" className="mt-5 w-full rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">
              {t.order.place}
            </button>
          </aside>
        </form>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t.order.demoTitle} body={t.order.demoBody} ok={t.order.ok} />
      <SiteFooter />
    </main>
  );
}

function Field({ label, className = "", ...props }: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`text-sm ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        {...props}
        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-aqua-deep"
      />
    </label>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="mt-3 flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${highlight ? "text-aqua-deep" : ""}`}>{value}</span>
    </div>
  );
}
