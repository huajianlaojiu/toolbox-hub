// @ts-nocheck
"use client";
import SimpleTool from "@/components/shared/simple-tool";

export default function LoanCalculator() {
  const process = (input: string) => {
    const parts = input.split(",");
    const amount = parseFloat(parts[0]);
    if (!Number.isFinite(amount)) {
      return "Enter amount, annual rate, years (example: 200000, 5, 30)";
    }
    const rateText = parts.length > 1 ? parts[1].trim() : "";
    const yearText = parts.length > 2 ? parts[2].trim() : "";
    const rate = rateText === "" ? 5 : parseFloat(rateText);
    if (!Number.isFinite(rate) || rate < 0) {
      return "Enter an annual rate of 0 or more. Example: 200000, 5, 30";
    }
    const years = yearText === "" ? 30 : Number(yearText);
    if (!Number.isInteger(years) || years < 1) {
      return "Enter a whole number of years, at least 1. Example: 200000, 5, 30";
    }
    const months = years * 12;
    const monthlyRate = rate / 100 / 12;
    const payment =
      monthlyRate === 0
        ? amount / months
        : (amount * (monthlyRate * Math.pow(1 + monthlyRate, months))) / (Math.pow(1 + monthlyRate, months) - 1);
    if (!Number.isFinite(payment)) {
      return "Could not calculate a payment from those numbers. Example: 200000, 5, 30";
    }
    const total = payment * months;
    return "Monthly: $" + payment.toFixed(2) + "\nTotal paid: $" + total.toFixed(2) + "\nInterest: $" + (total - amount).toFixed(2);
  };
  return (
    <SimpleTool
      label="Input"
      placeholder="250000, 5, 30"
      hint="Amount, annual rate, years, separated by commas. No thousands comma."
      process={process}
    />
  );
}
