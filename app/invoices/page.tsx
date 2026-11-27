
"use client";

import { useMemo, useState } from "react";

type Invoice = {
  id: string;
  customer: string;
  date: string;
  amount: number;
  gst: number;
  total: number;
  status: string;
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: "INV-2026-001",
      customer: "Retailer A",
      date: "26 Nov 2026",
      amount: 7500,
      gst: 375,
      total: 7875,
      status: "Unpaid",
    },
    {
      id: "INV-2026-002",
      customer: "Distributor B",
      date: "26 Nov 2026",
      amount: 6000,
      gst: 300,
      total: 6300,
      status: "Unpaid",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState(0);
  const [gst, setGst] = useState(5);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  function createInvoice() {
    if (!customer.trim() || amount <= 0 || !Number.isFinite(amount)) {
      alert("Please enter valid invoice details.");
      return;
    }

    const tax = (amount * gst) / 100;

    const invoice: Invoice = {
      id: `INV-2026-${String(Date.now()).slice(-6)}`,
      customer: customer.trim(),
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      amount,
      gst: tax,
      total: amount + tax,
      status: "Unpaid",
    };

    setInvoices((previous) => [invoice, ...previous]);
    setCustomer("");
    setAmount(0);
    setGst(5);
    setShowForm(false);
  }

  function markAsPaid(id: string) {
    setInvoices((previous) =>
      previous.map((invoice) =>
        invoice.id === id ? { ...invoice, status: "Paid" } : invoice
      )
    );
  }

  function printInvoice(invoice: Invoice) {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to print the invoice.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${invoice.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1e293b; padding-bottom: 20px; }
            h1 { margin-bottom: 5px; }
            .muted { color: #64748b; }
            table { width: 100%; border-collapse: collapse; margin-top: 35px; }
            th, td { padding: 14px; border-bottom: 1px solid #e2e8f0; text-align: left; }
            .total { text-align: right; margin-top: 30px; line-height: 2; }
            .grand { font-size: 22px; font-weight: bold; }
            .footer { margin-top: 70px; border-top: 1px solid #ddd; padding-top: 15px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>FOOD MANUFACTURING</h1>
              <p class="muted">GST Tax Invoice</p>
            </div>
            <div>
              <h2>${invoice.id}</h2>
              <p>Date: ${invoice.date}</p>
            </div>
          </div>
          <h3>Bill To: ${invoice.customer}</h3>
          <table>
            <tr><th>Description</th><th>Taxable Amount</th><th>GST</th><th>Total</th></tr>
            <tr>
              <td>Food Products</td>
              <td>₹${invoice.amount.toFixed(2)}</td>
              <td>₹${invoice.gst.toFixed(2)}</td>
              <td>₹${invoice.total.toFixed(2)}</td>
            </tr>
          </table>
          <div class="total">
            <div>Taxable Amount: ₹${invoice.amount.toFixed(2)}</div>
            <div>GST: ₹${invoice.gst.toFixed(2)}</div>
            <div class="grand">Grand Total: ₹${invoice.total.toFixed(2)}</div>
          </div>
          <div class="footer">This is a computer-generated invoice preview. Add your registered business and GST details before using it as a legal tax invoice.</div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);

    printWindow.document.close();
  }

  const totalValue = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const unpaidInvoices = invoices.filter((inv) => inv.status === "Unpaid");
  const unpaidValue = unpaidInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const paidValue = invoices
    .filter((inv) => inv.status === "Paid")
    .reduce((sum, inv) => sum + inv.total, 0);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesSearch =
        invoice.id.toLowerCase().includes(search.toLowerCase()) ||
        invoice.customer.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || invoice.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [invoices, search, filter]);

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/60 pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
            Billing & Tax Management
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            GST Invoices
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Generate invoices, monitor payments and manage customer billing.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
        >
          + Create Invoice
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Invoices</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {invoices.length}
          </h2>
          <p className="mt-3 text-xs text-slate-400">Invoices generated</p>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-indigo-700">Total Billing</p>
          <h2 className="mt-3 text-3xl font-bold text-indigo-800">
            ₹{totalValue.toLocaleString("en-IN")}
          </h2>
          <p className="mt-3 text-xs text-indigo-600">Including GST</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-amber-700">Outstanding</p>
          <h2 className="mt-3 text-3xl font-bold text-amber-800">
            ₹{unpaidValue.toLocaleString("en-IN")}
          </h2>
          <p className="mt-3 text-xs text-amber-600">
            {unpaidInvoices.length} unpaid invoices
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-emerald-700">Paid Amount</p>
          <h2 className="mt-3 text-3xl font-bold text-emerald-800">
            ₹{paidValue.toLocaleString("en-IN")}
          </h2>
          <p className="mt-3 text-xs text-emerald-600">Payments received</p>
        </div>
      </div>

      {/* Invoice Form */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-indigo-50/60 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">
              Generate New Invoice
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter billing details to calculate GST automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Customer Name
              </label>
              <input
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Enter customer name"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Taxable Amount (₹)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount || ""}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="Enter taxable amount"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                GST Rate
              </label>
              <select
                value={gst}
                onChange={(e) => setGst(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                GST Amount
              </label>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                ₹{((Math.max(0, amount) * gst) / 100).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Invoice Grand Total
              </label>
              <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-5 py-4">
                <p className="text-xs font-medium text-indigo-600">
                  Taxable Amount + GST
                </p>
                <h3 className="mt-1 text-2xl font-bold text-indigo-800">
                  ₹{(Math.max(0, amount) * (1 + gst / 100)).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </h3>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 px-6 pb-6">
            <button
              onClick={createInvoice}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Generate Invoice
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Invoice Register */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Invoice Register
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Complete record of customer billing and payment status
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice or customer..."
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
            >
              <option>All</option>
              <option>Paid</option>
              <option>Unpaid</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Invoice ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Taxable Value</th>
                <th className="px-5 py-4">GST</th>
                <th className="px-5 py-4">Grand Total</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="border-t border-slate-100 transition hover:bg-slate-50/70"
                >
                  <td className="px-5 py-4 font-bold text-indigo-700">
                    {invoice.id}
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {invoice.customer}
                  </td>
                  <td className="px-5 py-4 text-slate-500">{invoice.date}</td>
                  <td className="px-5 py-4 text-slate-600">
                    ₹{invoice.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    ₹{invoice.gst.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 font-bold text-slate-900">
                    ₹{invoice.total.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      invoice.status === "Paid"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => printInvoice(invoice)}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Print
                      </button>
                      {invoice.status === "Unpaid" && (
                        <button
                          onClick={() => markAsPaid(invoice.id)}
                          className="text-xs font-semibold text-emerald-600 hover:underline"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-400">
                    No matching invoices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
          Showing {filteredInvoices.length} of {invoices.length} invoices
        </div>
      </div>
    </div>
  );
}
