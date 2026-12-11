"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import {
  ChefHat, TriangleAlert, CircleCheckBig, Percent, Search, Plus,
  ArrowUpRight, ArrowRight, FlaskConical, Flame, SlidersHorizontal,
} from "lucide-react";
import { Card, Badge, Button, Input } from "@/components/ui";
import { ProgressRing, LiveDot } from "@/components/effects";
import { toast } from "@/components/toast";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

const recipes = [
  { dish: "Paneer Lababdar", cost: "₹86", target: "30%", actual: "32.1%", status: "Review" },
  { dish: "Veg Biryani", cost: "₹64", target: "28%", actual: "27.4%", status: "Healthy" },
  { dish: "Masala Dosa", cost: "₹38", target: "26%", actual: "25.1%", status: "Healthy" },
  { dish: "Paneer Tikka", cost: "₹92", target: "30%", actual: "33.8%", status: "Review" },
  { dish: "Dal Fry + Jeera Rice", cost: "₹52", target: "27%", actual: "26.8%", status: "Healthy" },
];

type Recipe = (typeof recipes)[number];
type Category = "All" | "Starters" | "Mains" | "Breakfast";

const CATEGORIES: Category[] = ["All", "Starters", "Mains", "Breakfast"];

type RecipeMeta = {
  category: Exclude<Category, "All">;
  description: string;
  covers: number;
  ingredients: { name: string; share: number }[];
};

const LAB: Record<string, RecipeMeta> = {
  "Paneer Lababdar": {
    category: "Mains",
    description: "Silky tomato gravy, house paneer, finished with cream and butter.",
    covers: 38,
    ingredients: [
      { name: "Paneer", share: 52 },
      { name: "Cream", share: 18 },
      { name: "Tomato", share: 18 },
      { name: "Butter", share: 12 },
    ],
  },
  "Veg Biryani": {
    category: "Mains",
    description: "Dum-cooked basmati, seasonal vegetables, curd and whole spice.",
    covers: 46,
    ingredients: [
      { name: "Basmati", share: 42 },
      { name: "Veg", share: 28 },
      { name: "Curd", share: 16 },
      { name: "Spice", share: 14 },
    ],
  },
  "Masala Dosa": {
    category: "Breakfast",
    description: "Fermented batter, potato masala, ghee roast and coconut chutney.",
    covers: 61,
    ingredients: [
      { name: "Batter", share: 38 },
      { name: "Potato", share: 26 },
      { name: "Ghee", share: 18 },
      { name: "Chutney", share: 18 },
    ],
  },
  "Paneer Tikka": {
    category: "Starters",
    description: "Charred paneer, hung curd marinade, peppers and smoked finish.",
    covers: 52,
    ingredients: [
      { name: "Paneer", share: 58 },
      { name: "Curd", share: 16 },
      { name: "Peppers", share: 15 },
      { name: "Charcoal", share: 11 },
    ],
  },
  "Dal Fry + Jeera Rice": {
    category: "Mains",
    description: "Yellow dal tempered with cumin, paired with jeera basmati rice.",
    covers: 57,
    ingredients: [
      { name: "Dal", share: 42 },
      { name: "Rice", share: 34 },
      { name: "Ghee", share: 14 },
      { name: "Cumin", share: 10 },
    ],
  },
};

const pctNum = (v: string) => Number(v.replace(/[^0-9.]/g, "")) || 0;
const moneyNum = (v: string) => Number(v.replace(/[^0-9]/g, "")) || 0;

const priceOf = (r: Recipe) => {
  const actual = pctNum(r.actual);
  return actual > 0 ? Math.round(moneyNum(r.cost) / (actual / 100)) : moneyNum(r.cost);
};
const marginPctOf = (r: Recipe) => 100 - pctNum(r.actual);
const marginValueOf = (r: Recipe) => priceOf(r) - moneyNum(r.cost);
const driftOf = (r: Recipe) => pctNum(r.actual) - pctNum(r.target);

function MarginRing({ value, size = 68, strokeWidth = 5 }: { value: number; size?: number; strokeWidth?: number }) {
  const tint = value >= 70 ? "var(--good)" : value >= 68 ? "var(--warn)" : "var(--bad)";
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Gross margin ${value.toFixed(1)} percent`}
    >
      <span className="block w-full h-full" style={{ "--brand": tint } as CSSProperties}>
        <ProgressRing value={value} size={size} strokeWidth={strokeWidth} />
      </span>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none pointer-events-none">
        <span className="display font-extrabold tabular-nums" style={{ fontSize: Math.max(11, size * 0.165) }}>
          {value.toFixed(1)}%
        </span>
        <span className="text-[7.5px] font-semibold uppercase tracking-[0.12em] muted mt-1">margin</span>
      </span>
    </div>
  );
}

function FoodCostGauge({ actual, target, compact = false }: { actual: number; target: number; compact?: boolean }) {
  const over = actual > target;
  const tint = over ? "var(--bad)" : "var(--good)";
  return (
    <div
      role="img"
      aria-label={`Food cost ${actual.toFixed(1)} percent against a ${target.toFixed(1)} percent target`}
    >
      <div className={cn("relative rounded-full overflow-hidden", compact ? "h-[5px]" : "h-2")} style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}>
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${Math.min(100, actual * 2)}%`, background: `linear-gradient(90deg, color-mix(in srgb, ${tint} 55%, transparent), ${tint})` }}
        />
        <span
          aria-hidden
          className="absolute -top-px -bottom-px w-[2px]"
          style={{ left: `${Math.min(100, target * 2)}%`, background: "color-mix(in srgb, var(--text) 38%, transparent)" }}
        />
      </div>
    </div>
  );
}

function IngredientPills({ meta, compact = false }: { meta: RecipeMeta; compact?: boolean }) {
  const shown = compact ? meta.ingredients.slice(0, 3) : meta.ingredients;
  return (
    <ul className="flex flex-wrap gap-1.5 min-w-0" aria-label="Ingredient composition">
      {shown.map((i) => (
        <li
          key={i.name}
          className="inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-[10px] font-medium whitespace-nowrap"
          style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
        >
          {i.name}
          <span className="mono text-[8.5px] opacity-70">{i.share}%</span>
        </li>
      ))}
      {compact && meta.ingredients.length > shown.length ? (
        <li
          className="inline-flex items-center rounded-full px-2 py-[3px] text-[10px] font-semibold whitespace-nowrap"
          style={{ background: "var(--card-elev)", border: "1px solid var(--border)", color: "var(--muted)" }}
        >
          +{meta.ingredients.length - shown.length}
        </li>
      ) : null}
    </ul>
  );
}

export default function RecipesPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category>("All");

  const drifting = recipes.filter((r) => r.status === "Review").length;
  const healthy = recipes.length - drifting;
  const avgCost = Math.round(recipes.reduce((s, r) => s + moneyNum(r.cost), 0) / recipes.length);
  const avgActual = recipes.reduce((s, r) => s + pctNum(r.actual), 0) / recipes.length;
  const avgTarget = recipes.reduce((s, r) => s + pctNum(r.target), 0) / recipes.length;
  const avgMargin = 100 - avgActual;

  const featured = recipes.reduce((a, b) => (driftOf(b) > driftOf(a) ? b : a));
  const featuredMeta = LAB[featured.dish];
  const featuredCost = moneyNum(featured.cost);
  const featuredMargin = marginPctOf(featured);
  const featuredDrift = driftOf(featured);

  const reviewRows = recipes.filter((r) => r.status === "Review");

  const term = q.trim().toLowerCase();
  const rows = recipes
    .map((r, index) => ({ ...r, index }))
    .filter((r) => {
      const meta = LAB[r.dish];
      const matchesCategory = category === "All" || meta.category === category;
      const haystack = `${r.dish} ${r.status} ${meta.category} ${meta.ingredients.map((i) => i.name).join(" ")}`.toLowerCase();
      return matchesCategory && (!term || haystack.includes(term));
    });

  return (
    <div className="space-y-5 fade-up min-w-0 max-w-full">
      {/* Lab masthead */}
      <header className="pb-4 border-b min-w-0" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] muted">
              <LiveDot /> Menu economics · cost lab
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="display text-[27px] sm:text-[31px] font-extrabold tracking-tight break-words">Recipe cost lab</h1>
              <Badge tone={drifting === 0 ? "good" : "warn"}>{drifting} drifting</Badge>
            </div>
            <p className="text-[12.5px] sm:text-[13px] muted mt-1 max-w-[70ch] break-words">
              Every plate priced against target food cost — margins, drift and ingredient weight on one bench.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <dl className="hidden md:grid grid-cols-3 gap-x-5 gap-y-1 border-r pr-4 min-w-0" style={{ borderColor: "var(--border)" }}>
              <div>
                <dt className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Avg cost</dt>
                <dd className="mono text-[13px] font-bold mt-0.5 tabular-nums">{inr(avgCost)}</dd>
              </div>
              <div>
                <dt className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Food cost</dt>
                <dd className="mono text-[13px] font-bold mt-0.5 tabular-nums">{avgActual.toFixed(1)}%</dd>
              </div>
              <div>
                <dt className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Gross margin</dt>
                <dd className="mono text-[13px] font-bold mt-0.5 tabular-nums" style={{ color: "var(--good)" }}>{avgMargin.toFixed(1)}%</dd>
              </div>
            </dl>
            <Button onClick={() => toast("Recipe editor", "Opened (demo)")}>
              <Plus size={14} /> New Recipe
            </Button>
          </div>
        </div>
      </header>

      {/* Spotlight + signal rail */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_334px] gap-5 items-stretch min-w-0">
        <Card className="relative p-0 overflow-hidden min-w-0 max-w-full">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: "linear-gradient(90deg, var(--kpi-orange), var(--kpi-rose) 55%, var(--kpi-violet))" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full"
            style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--kpi-orange) 9%, transparent), transparent)" }}
          />
          <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_224px] min-w-0">
            <div className="p-5 sm:p-6 min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.13em]" style={{ color: "var(--kpi-orange)" }}>
                <Flame size={11} /> Featured dish · largest drift
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <h2 className="display text-[23px] sm:text-[26px] font-extrabold tracking-tight break-words">{featured.dish}</h2>
                <Badge tone={featured.status === "Healthy" ? "good" : "warn"}>{featured.status}</Badge>
              </div>
              <p className="text-[12px] muted mt-1 max-w-[52ch] break-words">{featuredMeta.description}</p>

              <ul className="flex flex-wrap gap-1.5 mt-4" aria-label="Ingredient cost split">
                {featuredMeta.ingredients.map((i) => (
                  <li
                    key={i.name}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap"
                    style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--text)" }}
                  >
                    {i.name}
                    <span className="mono text-[9px] muted">{inr(Math.round(featuredCost * (i.share / 100)))}</span>
                  </li>
                ))}
              </ul>

              <dl className="grid grid-cols-3 gap-3 mt-5 pt-3.5 border-t min-w-0" style={{ borderColor: "var(--border)" }}>
                <div className="min-w-0">
                  <dt className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Menu price</dt>
                  <dd className="mono text-[13.5px] font-bold mt-0.5 tabular-nums">{inr(priceOf(featured))}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Plate cost</dt>
                  <dd className="mono text-[13.5px] font-bold mt-0.5 tabular-nums">{featured.cost}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[8.5px] font-semibold uppercase tracking-[0.1em] muted">Gross margin</dt>
                  <dd className="mono text-[13.5px] font-bold mt-0.5 tabular-nums" style={{ color: "var(--good)" }}>
                    {inr(marginValueOf(featured))}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                <Button size="sm" onClick={() => toast("Cost review opened", `${featured.dish} · rebalance portions (demo)`)}>
                  Rebalance recipe <ArrowRight size={13} />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toast("Cost card", `${featured.dish} · ingredient split (demo)`)}
                >
                  Open cost card
                </Button>
              </div>

              <p className="text-[10px] muted mt-3">
                {featuredMeta.covers} covers this week · ingredient weight from latest purchase rates.
              </p>
            </div>

            <div
              className="border-t md:border-t-0 md:border-l p-5 flex flex-col items-center justify-center min-w-0"
              style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
            >
              <MarginRing value={featuredMargin} size={126} strokeWidth={8} />
              <div className="w-full max-w-[218px] mt-4">
                <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.08em] muted">
                  <span>Food cost</span>
                  <span>Target {featured.target}</span>
                </div>
                <div className="mt-1.5">
                  <FoodCostGauge actual={pctNum(featured.actual)} target={pctNum(featured.target)} />
                </div>
                <div className="flex items-center justify-between text-[9px] muted mt-1">
                  <span>0%</span>
                  <span className="mono text-[10px] font-semibold" style={{ color: "var(--bad)" }}>+{featuredDrift.toFixed(1)} pts drift</span>
                  <span>50%</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4 min-w-0">
          <Card className="p-4 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Menu blend</p>
                <h2 className="display text-[13px] font-bold mt-0.5">Average economics</h2>
              </div>
              <span className="mono text-[10px] muted shrink-0">{recipes.length} cards</span>
            </div>
            <div className="flex items-center gap-4 mt-3 min-w-0">
              <MarginRing value={avgMargin} size={78} strokeWidth={6} />
              <dl className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <dt className="muted truncate">Food cost</dt>
                  <dd className="mono font-semibold tabular-nums whitespace-nowrap">{avgActual.toFixed(1)}%</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <dt className="muted truncate">Target</dt>
                  <dd className="mono font-semibold tabular-nums whitespace-nowrap">{avgTarget.toFixed(1)}%</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <dt className="muted truncate">Avg cost</dt>
                  <dd className="mono font-semibold tabular-nums whitespace-nowrap">{inr(avgCost)}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-3">
              <FoodCostGauge actual={avgActual} target={avgTarget} compact />
              <div className="flex items-center justify-between text-[9px] muted mt-1">
                <span>{avgActual > avgTarget ? "Menu running above target" : "Menu within target"}</span>
                <span className="mono">{healthy} healthy</span>
              </div>
            </div>
          </Card>

          <Card className="p-4 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Drift watch</p>
                <h2 className="display text-[13px] font-bold mt-0.5">Above target</h2>
              </div>
              <span
                className="inline-flex items-center gap-1 text-[9.5px] font-semibold rounded-full px-1.5 py-0.5 shrink-0"
                style={{ background: "var(--warn-bg)", color: "var(--warn)", border: "1px solid color-mix(in srgb, var(--warn) 16%, transparent)" }}
              >
                <TriangleAlert size={9} /> {drifting}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1.5">
              {reviewRows.map((r) => {
                const gap = driftOf(r);
                return (
                  <li
                    key={r.dish}
                    className="rounded-lg px-2.5 py-2 min-w-0"
                    style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11.5px] font-semibold truncate">{r.dish}</span>
                      <span className="mono text-[10px] font-bold shrink-0 tabular-nums" style={{ color: "var(--bad)" }}>
                        +{gap.toFixed(1)} pts
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 min-w-0">
                        <FoodCostGauge actual={pctNum(r.actual)} target={pctNum(r.target)} compact />
                      </div>
                      <span className="mono text-[9px] muted whitespace-nowrap">{r.actual} / {r.target}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Button
              size="sm"
              variant="secondary"
              className="w-full mt-3"
              onClick={() => toast("Review queue", `${drifting} recipe cards flagged for rebalancing (demo)`)}
            >
              <SlidersHorizontal size={13} /> Review cost cards
            </Button>
          </Card>
        </div>
      </div>

      {/* Card library */}
      <section className="min-w-0 max-w-full" aria-labelledby="menu-cards-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] muted">Card library</p>
            <h2 id="menu-cards-title" className="display text-[16px] font-bold mt-0.5">Menu cost cards</h2>
            <p className="text-[11px] muted mt-0.5" aria-live="polite">
              {rows.length} of {recipes.length} cards · standard portions · latest purchase rates
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-0.5 p-0.5 rounded-lg max-w-full overflow-x-auto scroll-thin"
              style={{ background: "var(--card-elev)", border: "1px solid var(--border)" }}
              role="group"
              aria-label="Filter recipes by category"
            >
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "h-8 px-2.5 rounded-[7px] text-[11.5px] font-medium transition-colors whitespace-nowrap",
                    category === c ? "text-[var(--text)]" : "muted hover:text-[var(--text)]"
                  )}
                  style={category === c ? { background: "var(--card)", boxShadow: "var(--shadow-xs)" } : undefined}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-[238px] max-w-full min-w-0">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search dishes, ingredients…"
                aria-label="Search recipes"
                className="pl-9"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 mt-4">
          {rows.map((r) => {
            const meta = LAB[r.dish];
            const margin = marginPctOf(r);
            const price = priceOf(r);
            const marginValue = marginValueOf(r);
            const actual = pctNum(r.actual);
            const target = pctNum(r.target);
            const over = actual > target;
            return (
              <article key={r.dish} className="panel panel-hover rounded-[var(--radius)] p-4 flex flex-col min-w-0 max-w-full">
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <p className="text-[8.5px] font-semibold uppercase tracking-[0.12em] muted">
                      <span className="mono">{String(r.index + 1).padStart(2, "0")}</span> · {meta.category}
                    </p>
                    <h3 className="display text-[15px] font-bold tracking-tight mt-1 break-words">{r.dish}</h3>
                    <p className="text-[10.5px] muted mt-1 line-clamp-2 break-words">{meta.description}</p>
                  </div>
                  <MarginRing value={margin} size={64} strokeWidth={5} />
                </div>

                <div className="mt-3">
                  <IngredientPills meta={meta} compact />
                </div>

                <div className="mt-auto pt-4">
                  <dl className="grid grid-cols-3 gap-2 pt-3 border-t min-w-0" style={{ borderColor: "var(--border)" }}>
                    <div className="min-w-0">
                      <dt className="text-[8px] font-semibold uppercase tracking-[0.09em] muted">Cost</dt>
                      <dd className="mono text-[11.5px] font-semibold mt-0.5 tabular-nums whitespace-nowrap">{r.cost}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[8px] font-semibold uppercase tracking-[0.09em] muted">Price</dt>
                      <dd className="mono text-[11.5px] font-semibold mt-0.5 tabular-nums whitespace-nowrap">{inr(price)}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[8px] font-semibold uppercase tracking-[0.09em] muted">Margin</dt>
                      <dd className="mono text-[11.5px] font-semibold mt-0.5 tabular-nums whitespace-nowrap" style={{ color: "var(--good)" }}>
                        {inr(marginValue)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-2.5">
                    <div className="flex items-center justify-between gap-2 text-[9.5px]">
                      <span className="muted">
                        Food cost <span className="mono font-semibold" style={{ color: over ? "var(--bad)" : "var(--good)" }}>{r.actual}</span>
                      </span>
                      <span className="muted">target {r.target}</span>
                    </div>
                    <div className="mt-1.5">
                      <FoodCostGauge actual={actual} target={target} compact />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-3">
                    <Badge tone={r.status === "Healthy" ? "good" : "warn"}>{r.status}</Badge>
                    <button
                      type="button"
                      onClick={() => toast("Recipe card", `${r.dish} · standard portion opened (demo)`)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold rounded-md px-1.5 py-1 transition-colors hover:bg-[var(--card-elev)] focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ color: "var(--brand)" }}
                      aria-label={`Open cost card for ${r.dish}`}
                    >
                      Open card <ArrowUpRight size={12} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {rows.length === 0 ? (
          <Card className="p-0 mt-4 min-w-0">
            <div className="py-12 px-4 text-center">
              <span className="mx-auto w-11 h-11 rounded-xl grid place-items-center" style={{ background: "var(--card-elev)", color: "var(--muted)" }}>
                <Search size={18} />
              </span>
              <p className="display text-[13.5px] font-semibold mt-3">No recipe cards match</p>
              <p className="text-[11.5px] muted mt-1">Try another category or clear the search.</p>
              <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setQ(""); setCategory("All"); }}>
                Reset library
              </Button>
            </div>
          </Card>
        ) : null}

        <div
          className="rounded-[var(--radius)] border px-4 py-3 mt-4 flex items-start gap-2.5 min-w-0"
          style={{ borderColor: "var(--border)", background: "var(--card-elev)" }}
        >
          <span
            className="w-6 h-6 rounded-lg grid place-items-center shrink-0"
            style={{ background: "color-mix(in srgb, var(--brand) 8%, transparent)", color: "var(--brand)" }}
          >
            <FlaskConical size={13} />
          </span>
          <p className="text-[11px] muted break-words leading-relaxed">
            Method: POS sales × standard quantity = theoretical consumption, compared against actual stock movement.
            Avg recipe cost <span className="font-semibold" style={{ color: "var(--text)" }}>{inr(avgCost)}</span> · menu
            food cost <span className="font-semibold" style={{ color: "var(--text)" }}>{avgActual.toFixed(1)}%</span> vs
            <span className="font-semibold" style={{ color: "var(--text)" }}> {avgTarget.toFixed(1)}%</span> target.
            {" "}<span style={{ color: "var(--good)" }}><CircleCheckBig size={10} className="inline align-[-1px]" /> {healthy} healthy</span>
            {" · "}<span style={{ color: "var(--warn)" }}><Percent size={10} className="inline align-[-1px]" /> {drifting} to rebalance</span>
            {" · "}<span className="inline-flex items-center gap-1"><ChefHat size={10} /> {recipes.length} standard cards</span>
          </p>
        </div>
      </section>
    </div>
  );
}
