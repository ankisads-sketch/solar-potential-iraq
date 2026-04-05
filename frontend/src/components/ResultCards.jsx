import { formatCurrency, formatNumber } from "../utils/formatters";

function Card({ label, value, tone = "amber", suffix, description, valueDir = "ltr" }) {
  const toneClasses =
    tone === "amber"
      ? "border-amber-400/20 bg-amber-400/10 text-amber-50"
      : "border-cobalt-500/20 bg-cobalt-500/10 text-mist-100";

  return (
    <div dir="rtl" className={`rounded-[1.75rem] border p-5 text-right shadow-glow ${toneClasses}`}>
      <p className="text-xs tracking-[0.16em] opacity-80">{label}</p>
      <div className="mt-4 flex max-w-full flex-wrap items-end gap-2">
        <p dir={valueDir} className="max-w-full break-all font-display text-[clamp(1.7rem,4vw,3.4rem)] leading-none text-white">
          {value}
        </p>
        {suffix ? <span className="text-base text-white/90">{suffix}</span> : null}
      </div>
      <p className="mt-3 text-xs leading-6 text-mist-200/85">{description}</p>
    </div>
  );
}

export default function ResultCards({ result, currency }) {
  const { solar, roi } = result;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card
        label="الإنتاج السنوي"
        value={formatNumber(solar.ac_annual_kwh)}
        suffix="ك.و.س"
        description="هذه كمية الكهرباء التي يتوقع أن تنتجها المنظومة خلال سنة كاملة."
      />
      <Card
        label="فترة الاسترداد"
        value={formatNumber(roi.paybackYears, 1)}
        suffix="سنة"
        tone="blue"
        description="عدد السنوات التقريبي اللازم حتى يغطي التوفير كلفة المنظومة."
      />
      <Card
        label="توفير 25 سنة"
        value={formatCurrency(roi.lifetime25SavingsUSD, currency)}
        description="إجمالي التوفير المتوقع على مدى 25 سنة وفق الافتراضات الحالية."
      />
      <Card
        label="التوفير الشهري"
        value={formatCurrency(roi.monthlyAverageSavingsUSD, currency)}
        tone="blue"
        description="متوسط ما قد توفره شهريا من فاتورة الشبكة وكلفة المولدة معا."
      />
    </div>
  );
}
