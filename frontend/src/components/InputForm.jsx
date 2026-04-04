import { Switch } from "@headlessui/react";
import { useState } from "react";

import { BAGHDAD_DEFAULTS, IRAQ_RATE_HINT } from "../utils/constants";
import { formatCurrency } from "../utils/formatters";

const fieldClassName =
  "w-full rounded-2xl border border-white/10 bg-ink-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-mist-300/50 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20";

export default function InputForm({
  onSubmit,
  isLoading,
  errors = [],
  currency,
  setCurrency,
}) {
  const [form, setForm] = useState(BAGHDAD_DEFAULTS);

  const fieldErrors = new Map(errors.map((error) => [error.field, error.message]));

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <section className="print-hide relative overflow-hidden rounded-[2rem] border border-white/10 bg-ink-900/70 p-5 shadow-glow sm:p-7">
      <div className="pointer-events-none absolute inset-0 bg-solar-radial opacity-70" />
      <div className="relative">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.36em] text-amber-400">Baghdad-First Assumptions</p>
            <h1 className="mt-3 font-display text-4xl leading-none text-white sm:text-5xl">
              Should I install solar panels right now?
            </h1>
            <p className="mt-4 text-sm leading-6 text-mist-200 sm:text-base">
              Enter your address and household costs to model real PV output, diesel generator displacement, and a 25-year investment case built for Iraq.
            </p>
          </div>
          <div className="rounded-3xl border border-amber-400/20 bg-amber-400/10 px-4 py-4 text-sm text-amber-50">
            <p className="text-xs uppercase tracking-[0.3em] text-amber-300">Default Baghdad Profile</p>
            <p className="mt-2">5 kW system, {formatCurrency(BAGHDAD_DEFAULTS.monthlyGeneratorCostUSD, currency)}/month diesel spend, south-facing roof.</p>
          </div>
        </div>

        <form className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" onSubmit={handleSubmit}>
          <label className="sm:col-span-2 xl:col-span-2">
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">Address</span>
            <input
              className={fieldClassName}
              value={form.address}
              onChange={(event) => updateField("address", event.target.value)}
              disabled={isLoading}
              placeholder="Baghdad, Iraq"
            />
            {fieldErrors.get("address") ? <p className="mt-2 text-xs text-rose-300">{fieldErrors.get("address")}</p> : null}
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">System Size (kW)</span>
            <input
              type="number"
              min="1"
              max="100"
              step="0.1"
              className={fieldClassName}
              value={form.systemKw}
              onChange={(event) => updateField("systemKw", Number(event.target.value))}
              disabled={isLoading}
            />
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">System Cost</span>
            <input
              type="number"
              min="100"
              step="100"
              className={fieldClassName}
              value={form.systemCostUSD}
              onChange={(event) => updateField("systemCostUSD", Number(event.target.value))}
              disabled={isLoading}
            />
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">Electricity Rate ($/kWh)</span>
            <input
              type="number"
              min="0"
              max="5"
              step="0.01"
              className={fieldClassName}
              value={form.electricityRateUSD}
              onChange={(event) => updateField("electricityRateUSD", Number(event.target.value))}
              disabled={isLoading}
            />
            <p className="mt-2 text-xs text-mist-300/70">{IRAQ_RATE_HINT}</p>
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">Monthly Generator Cost (diesel)</span>
            <input
              type="number"
              min="0"
              max="2000"
              step="10"
              className={fieldClassName}
              value={form.monthlyGeneratorCostUSD}
              onChange={(event) => updateField("monthlyGeneratorCostUSD", Number(event.target.value))}
              disabled={isLoading}
            />
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">Roof Tilt (deg)</span>
            <input
              type="number"
              min="0"
              max="90"
              className={fieldClassName}
              value={form.roofTiltDeg}
              onChange={(event) => updateField("roofTiltDeg", Number(event.target.value))}
              disabled={isLoading}
            />
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">Azimuth (deg)</span>
            <input
              type="number"
              min="0"
              max="360"
              className={fieldClassName}
              value={form.azimuthDeg}
              onChange={(event) => updateField("azimuthDeg", Number(event.target.value))}
              disabled={isLoading}
            />
          </label>

          <label>
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-mist-300">System Losses (%)</span>
            <input
              type="number"
              min="0"
              max="30"
              step="0.5"
              className={fieldClassName}
              value={form.losses}
              onChange={(event) => updateField("losses", Number(event.target.value))}
              disabled={isLoading}
            />
          </label>

          <div className="sm:col-span-2 xl:col-span-4 flex flex-col gap-4 border-t border-white/10 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <Switch
                checked={currency === "IQD"}
                onChange={(checked) => setCurrency(checked ? "IQD" : "USD")}
                className={`${currency === "IQD" ? "bg-cobalt-500" : "bg-white/10"} relative inline-flex h-7 w-14 items-center rounded-full transition`}
              >
                <span className={`${currency === "IQD" ? "translate-x-8" : "translate-x-1"} inline-block h-5 w-5 rounded-full bg-white transition`} />
              </Switch>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-mist-300">Currency Display</p>
                <p className="text-sm text-white">{currency === "IQD" ? "Iraqi Dinar" : "US Dollar"}</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-ink-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Calculating..." : "Calculate Solar Potential"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
