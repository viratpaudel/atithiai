/**
 * Luxury Pricing, Tax Calculation & Multi-Currency Engine
 * Handles hospitality GST breakdowns, service charges, and foreign exchange conversions.
 */

export const DEFAULT_EXCHANGE_RATES = {
  INR: 1.0,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
  AED: 0.044,
};

const CURRENCY_SYMBOLS = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
};

function resolveRate(value, fallback) {
  if (value === undefined || value === null || value === "" || typeof value === "boolean") {
    return fallback;
  }
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : fallback;
}

/**
 * Calculates itemized luxury hospitality invoice breakdown.
 * @param {number} baseAmount - Base price in INR
 * @param {Object} [options]
 * @param {number} [options.gstRate=0.18] - Goods & Services Tax (standard 18% for luxury hospitality)
 * @param {number} [options.serviceChargeRate=0.05] - Discretionary service fee (5%)
 * @param {number} [options.discountRate=0] - Optional discount rate (0 to 1)
 * @returns {Object} Invoice summary
 */
export function calculateHospitalityInvoice(baseAmount, options = {}) {
  const safeOptions = options && typeof options === "object" ? options : {};
  const numericBase = Number(baseAmount);
  const base = Number.isFinite(numericBase) ? Math.max(0, numericBase) : 0;
  const gstRate = resolveRate(safeOptions.gstRate, 0.18);
  const serviceRate = resolveRate(safeOptions.serviceChargeRate, 0.05);
  const discountRate = Math.min(1, resolveRate(safeOptions.discountRate, 0));

  const discountAmount = Math.round(base * discountRate);
  const discountedBase = Math.max(0, base - discountAmount);
  const gstAmount = Math.round(discountedBase * gstRate);
  const serviceCharge = Math.round(discountedBase * serviceRate);
  const totalAmount = discountedBase + gstAmount + serviceCharge;

  return {
    baseAmount: base,
    discountRate,
    discountAmount,
    gstRate,
    gstAmount,
    serviceChargeRate: serviceRate,
    serviceCharge,
    totalAmount,
  };
}

/**
 * Converts an INR amount to a target currency.
 * @param {number} inrAmount
 * @param {string} [targetCurrency='USD'] - 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' (or key in customRates)
 * @param {Object|null} [customRates=null]
 * @returns {Object} { currency, amount, formatted }
 */
export function convertCurrency(inrAmount, targetCurrency = "USD", customRates = null) {
  const code = typeof targetCurrency === "string" && targetCurrency.trim()
    ? targetCurrency.trim().toUpperCase()
    : "USD";
  const rates = customRates && typeof customRates === "object" ? customRates : DEFAULT_EXCHANGE_RATES;
  const rate = rates[code];

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new RangeError(`Unsupported currency code: ${code}`);
  }

  const numericInr = Number(inrAmount);
  const safeInr = Number.isFinite(numericInr) ? numericInr : 0;
  const converted = Math.round(safeInr * rate * 100) / 100;
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code} `;

  return {
    currency: code,
    amount: converted,
    formatted: `${symbol}${converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  };
}

/**
 * Calculates an invoice and formats the total in the requested currency.
 * @param {number} baseAmount - Base price in INR
 * @param {Object} [options] - Invoice options plus optional `currency` and `customRates`
 * @returns {Object} Invoice breakdown with `currency`, `convertedTotal`, and `formattedTotal`
 */
export function formatInvoiceSummary(baseAmount, options = {}) {
  const safeOptions = options && typeof options === "object" ? options : {};
  const invoice = calculateHospitalityInvoice(baseAmount, safeOptions);
  const currency = safeOptions.currency || "INR";
  const conversion = convertCurrency(invoice.totalAmount, currency, safeOptions.customRates || null);

  return {
    ...invoice,
    currency: conversion.currency,
    convertedTotal: conversion.amount,
    formattedTotal: conversion.formatted,
  };
}

/**
 * Splits a total invoice amount across a number of guests.
 * @param {number} totalAmount
 * @param {number} [guestCount=1]
 * @returns {Object} { guestCount, perGuestAmount, totalAmount }
 */
export function splitInvoiceByGuests(totalAmount, guestCount = 1) {
  const numericTotal = Number(totalAmount);
  const safeTotal = Number.isFinite(numericTotal) ? Math.max(0, numericTotal) : 0;
  const numericGuests = Number(guestCount);
  const safeGuests = Number.isFinite(numericGuests) ? Math.max(1, Math.floor(numericGuests)) : 1;

  return {
    guestCount: safeGuests,
    perGuestAmount: Math.round((safeTotal / safeGuests) * 100) / 100,
    totalAmount: safeTotal,
  };
}
