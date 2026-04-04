import { USD_TO_IQD } from "./constants";

export function formatNumber(value, maximumFractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    minimumFractionDigits: maximumFractionDigits > 0 ? 1 : 0,
  }).format(value ?? 0);
}

export function formatCurrency(value, currency = "USD") {
  const convertedValue = currency === "IQD" ? (value ?? 0) * USD_TO_IQD : value ?? 0;

  return new Intl.NumberFormat(currency === "IQD" ? "ar-IQ" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "IQD" ? 0 : 2,
  }).format(convertedValue);
}

export function getMonthName(month) {
  return new Date(2026, month - 1, 1).toLocaleString("en-US", { month: "short" });
}
