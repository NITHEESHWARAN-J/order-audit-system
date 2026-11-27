
"use client";

import { useMemo, useState } from "react";

type Payment = {
  id: number;
  customer: string;
  invoice: string;
  amount: number;
  date: string;
  method: string;
  status: "Completed" | "Pending";
};

const initialPayments: Payment[] = [
  {
    id: 1,
    customer: "Retailer A",
    invoice: "INV-2026-001",
    amount: 4000,
    date: "2026-11-26",
    method: "UPI",
    status: "Completed",
  },
  {
    id: 2,
    customer: "Distributor B",
    invoice: "INV-2026-002",
    amount: 2500,
    date: "2026-11-25",
    method: "Bank Transfer",
    status: "Completed",
  },
  {
    id: 3,
    customer: "Sri Murugan Stores",
    invoice: "INV-2026-003",
    amount: 1500,
    date: "2026-11-24",
    method: "Cash",
    status: "Pending",
  },
  {
    id: 4,
    customer: "Kumar Agencies",
    invoice: "INV-2026-004",
    amount: 3200,
    date: "2026-11-23",
    method: "UPI",
    status: "Completed",
  },
];

const initialReceivables = [
  { customer: "Retailer A", invoice: "INV-2026-001", total: 7875, paid: 4000 },
  { customer: "Distributor B", invoice: "INV-2026-002", total: 6300, paid: 2500 },
  { customer: "Sri Murugan Stores", invoice: "INV-2026-003", total: 5000, paid: 1500 },
  { customer: "Kumar Agencies", invoice: "INV-2026-004", total: 8200, paid: 3200 },
];

export default function FinancePage() {
  const [payments, setPayments] = useState(initialPayments);
  const [receivables, setReceivables] = useState(initialReceivables);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [customer, setCustomer] = useState("Retailer A");
  const [invoice, setInvoice] = useState("INV-2026-001");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");

  const totalInvoiced = receivables.reduce(
    (sum, item) => sum + item.total, 0
  );

  const totalReceived = payments
    .filter((payment) => payment.status === "Completed")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const totalOutstanding = receivables.reduce(
    (sum, item) => sum + Math.max(0, item.total - item.paid), 0
  );

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch =
        payment.customer.toLowerCase().includes(search.toLowerCase()) ||
        payment.invoice.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || payment.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [payments, search, filter]);

  function recordPayment() {
    const value = Number(amount);

    const target = receivables.find(
      (item) => item.invoice === invoice && item.customer === customer
    );

    if (!target || !amount || value <= 0) {
      alert("Please enter valid payment details.");
      return;
    }

    const balance = target.total - target.paid;

    if (value > balance) {
      alert(`Payment exceeds outstanding balance of ₹${balance}.`);
      return;
    }

    const newPayment: Payment = {
      id: Date.now(),
      customer,
      invoice,
      amount: value,
      date: new Date().toISOString().slice(0, 10),
      method,
      status: "Completed",
    };

    setPayments((previous) => [newPayment, ...previous]);

    setReceivables((previous) =>
      previous.map((item) =>
        item.invoice === invoice
          ? { ...item, paid: item.paid + value }
          : item
      )
    );

    setAmount("");
    setShowForm(false);
  }

  function currency(value: number) {
    return "₹" + value.toLocaleString("en-IN");
  }

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-600">
            Finance / Accounts Department
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Financial Overview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor cash flow, customer receivables and payment activity.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-800"
        >
          + Record Payment
        </button>
      </div>

      {/* Financial Highlight */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-7 text-white shadow-xl">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-emerald-500/10" />
        <div className="absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-medium text-slate-400">
              Total Payments Received
            </p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              {currency(totalReceived)}
            </h2>
            <p className="mt-3 text-sm text-emerald-400">
              ✓ Recorded completed transactions
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs text-slate-400">Total Invoiced</p>
              <p className="mt-3 text-xl font-bold">
                {currency(totalInvoiced)}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-5">
              <p className="text-xs text-amber-300">Outstanding</p>
              <p className="mt-3 text-xl font-bold text-amber-300">
                {currency(totalOutstanding)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Collection Rate</p>
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-blue-600">
              %
            </span>
          </div>

          <h2 className="mt-4 text-3xl font-bold text-slate-900">
            {totalInvoiced > 0
              ? ((totalReceived / totalInvoiced) * 100).toFixed(1)
              : "0.0"}%
          </h2>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{
                width: `${Math.min(
                  100,
                  (totalReceived / Math.max(1, totalInvoiced)) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Completed Payments</p>
          <h2 className="mt-4 text-3xl font-bold text-emerald-800">
            {payments.filter((p) => p.status === "Completed").length}
          </h2>
          <p className="mt-2 text-xs text-emerald-600">
            Successfully recorded
          </p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
          <p className="text-sm text-amber-700">Pending Payments</p>
          <h2 className="mt-4 text-3xl font-bold text-amber-800">
            {payments.filter((p) => p.status === "Pending").length}
          </h2>
          <p className="mt-2 text-xs text-amber-600">
            Awaiting confirmation
          </p>
        </div>

        <div className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
          <p className="text-sm text-purple-700">Active Customers</p>
          <h2 className="mt-4 text-3xl font-bold text-purple-800">
            {receivables.length}
          </h2>
          <p className="mt-2 text-xs text-purple-600">
            Customers with invoice records
          </p>
        </div>
      </div>

      {/* Payment Form */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
          <div className="bg-emerald-50 px-6 py-4">
            <h2 className="font-bold text-slate-900">
              Record Customer Payment
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Add a payment against an existing invoice.
            </p>
          </div>

          <div className="grid gap-5 p-6 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Customer
              </label>
              <select
                value={customer}
                onChange={(e) => {
                  const selected = receivables.find(
                    (item) => item.customer === e.target.value
                  );
                  setCustomer(e.target.value);
                  if (selected) setInvoice(selected.invoice);
                }}
                className="w-full rounded-lg border p-3 text-sm"
              >
                {receivables.map((item) => (
                  <option key={item.customer}>{item.customer}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Invoice Number
              </label>
              <select
                value={invoice}
                onChange={(e) => {
                  const selected = receivables.find(
                    (item) => item.invoice === e.target.value
                  );
                  setInvoice(e.target.value);
                  if (selected) setCustomer(selected.customer);
                }}
                className="w-full rounded-lg border p-3 text-sm"
              >
                {receivables.map((item) => (
                  <option key={item.invoice} value={item.invoice}>
                    {item.invoice}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Payment Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border p-3 text-sm"
              />
              {receivables.find((item) => item.invoice === invoice) && (
                <p className="mt-2 text-xs text-emerald-700">
                  Balance: {currency(
                    Math.max(
                      0,
                      receivables.find((item) => item.invoice === invoice)!.total -
                      receivables.find((item) => item.invoice === invoice)!.paid
                    )
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Payment Method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-lg border p-3 text-sm"
              >
                <option>UPI</option>
                <option>Bank Transfer</option>
                <option>Cash</option>
                <option>Cheque</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 border-t bg-slate-50 px-6 py-4">
            <button
              onClick={recordPayment}
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Save Payment
            </button>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border bg-white px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Receivables */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <div className="border-b p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Customer Receivables
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Track outstanding invoice balances and collection progress.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Invoice</th>
                <th className="p-4">Invoice Amount</th>
                <th className="p-4">Paid</th>
                <th className="p-4">Outstanding</th>
                <th className="p-4">Collection</th>
              </tr>
            </thead>

            <tbody>
              {receivables.map((item) => {
                const balance = Math.max(0, item.total - item.paid);
                const progress = item.total > 0
                  ? Math.min(100, (item.paid / item.total) * 100)
                  : 0;

                return (
                  <tr key={item.invoice} className="border-t">
                    <td className="p-4 font-semibold text-slate-800">
                      {item.customer}
                    </td>
                    <td className="p-4 text-blue-700">{item.invoice}</td>
                    <td className="p-4">{currency(item.total)}</td>
                    <td className="p-4 font-medium text-emerald-700">
                      {currency(item.paid)}
                    </td>
                    <td className="p-4 font-semibold text-amber-700">
                      {currency(balance)}
                    </td>
                    <td className="min-w-36 p-4">
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {progress.toFixed(0)}% paid
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transactions */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Transaction History
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Recent customer payment activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer..."
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              <option>All</option>
              <option>Completed</option>
              <option>Pending</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Invoice</th>
                <th className="p-4">Date</th>
                <th className="p-4">Method</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="border-t hover:bg-slate-50">
                  <td className="p-4 font-semibold text-slate-800">
                    {payment.customer}
                  </td>
                  <td className="p-4 text-blue-700">{payment.invoice}</td>
                  <td className="p-4 text-slate-500">{payment.date}</td>
                  <td className="p-4">{payment.method}</td>
                  <td className="p-4 font-bold">
                    {currency(payment.amount)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        payment.status === "Completed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPayments.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-400">
              No transactions found.
            </p>
          )}
        </div>
      </section>

      <p className="text-xs text-slate-400">
        Demonstration data only. Payment records currently use local page state.
        Supabase integration, persistent payment records and server-side
        financial validation will be added during backend integration.
      </p>

    </div>
  );
}
