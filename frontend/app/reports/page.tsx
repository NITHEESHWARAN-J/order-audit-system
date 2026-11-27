
"use client";

import { useMemo, useState } from "react";

type Report = {
  id: string;
  title: string;
  category: string;
  date: string;
  status: "Verified" | "Pending" | "Flagged";
  amount: number;
};

const initialReports: Report[] = [
  { id: "AUD-001", title: "Murukku Production Audit", category: "Production", date: "26 Nov 2026", status: "Verified", amount: 12500 },
  { id: "AUD-002", title: "Retailer A Sales Reconciliation", category: "Sales", date: "25 Nov 2026", status: "Pending", amount: 7875 },
  { id: "AUD-003", title: "Raw Material Stock Check", category: "Inventory", date: "24 Nov 2026", status: "Verified", amount: 18400 },
  { id: "AUD-004", title: "Distributor B Shortage Review", category: "Dispatch", date: "23 Nov 2026", status: "Flagged", amount: 3200 },
  { id: "AUD-005", title: "Supplier Payment Review", category: "Finance", date: "22 Nov 2026", status: "Pending", amount: 9500 },
  { id: "AUD-006", title: "GST Invoice Verification", category: "Finance", date: "21 Nov 2026", status: "Verified", amount: 5600 },
];

const statusStyles: Record<Report["status"], string> = {
  Verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Flagged: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function ReportsPage() {
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Report | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch =
        report.title.toLowerCase().includes(search.toLowerCase()) ||
        report.id.toLowerCase().includes(search.toLowerCase()) ||
        report.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === "All" || report.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [reports, search, filter]);

  const verifiedCount = reports.filter((r) => r.status === "Verified").length;
  const pendingCount = reports.filter((r) => r.status === "Pending").length;
  const flaggedCount = reports.filter((r) => r.status === "Flagged").length;

  const totalValue = reports.reduce((sum, report) => sum + report.amount, 0);

  function updateStatus(id: string, status: Report["status"]) {
    setReports((current) =>
      current.map((report) =>
        report.id === id ? { ...report, status } : report
      )
    );
    setSelected(null);
  }

  function exportCSV() {
    const headers = ["Report ID", "Report Title", "Category", "Date", "Status", "Amount"];
    const rows = filteredReports.map((r) => [
      r.id,
      r.title,
      r.category,
      r.date,
      r.status,
      r.amount,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "order-audit-reports.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-[#f5f6fc] p-4 sm:p-6 lg:p-8 text-slate-800">
      <div className="mx-auto max-w-7xl space-y-7">

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 via-indigo-900 to-blue-800 p-7 text-white shadow-xl">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute bottom-[-90px] right-52 h-52 w-52 rounded-full bg-blue-400/10 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-indigo-200">
                Business intelligence / Control centre
              </p>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Reports & Audit
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100">
                Monitor business performance, review transactions and track
                operational audit activities from one place.
              </p>
            </div>

            <button
              onClick={exportCSV}
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              ↓ Export CSV
            </button>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Reports</span>
              <span className="rounded-xl bg-indigo-50 p-2 text-lg">▤</span>
            </div>
            <p className="mt-4 text-3xl font-black">{reports.length}</p>
            <p className="mt-1 text-xs text-slate-400">Available audit records</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Verified</span>
              <span className="rounded-xl bg-emerald-50 p-2 text-lg">✓</span>
            </div>
            <p className="mt-4 text-3xl font-black text-emerald-600">{verifiedCount}</p>
            <p className="mt-1 text-xs text-slate-400">Successfully reviewed</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Pending Review</span>
              <span className="rounded-xl bg-amber-50 p-2 text-lg">◷</span>
            </div>
            <p className="mt-4 text-3xl font-black text-amber-600">{pendingCount}</p>
            <p className="mt-1 text-xs text-slate-400">Awaiting verification</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Flagged Issues</span>
              <span className="rounded-xl bg-rose-50 p-2 text-lg">!</span>
            </div>
            <p className="mt-4 text-3xl font-black text-rose-600">{flaggedCount}</p>
            <p className="mt-1 text-xs text-slate-400">Require attention</p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Audit overview</h2>
                <p className="mt-1 text-xs text-slate-400">Current report status distribution</p>
              </div>
              <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                Live demo
              </span>
            </div>

            <div className="space-y-5">
              {[
                { label: "Verified", count: verifiedCount, color: "bg-emerald-500" },
                { label: "Pending", count: pendingCount, color: "bg-amber-400" },
                { label: "Flagged", count: flaggedCount, color: "bg-rose-500" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold text-slate-600">{item.label}</span>
                    <span className="font-bold">{item.count} reports</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${reports.length ? (item.count / reports.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
              <div>
                <p className="text-xs text-slate-400">Total recorded value</p>
                <p className="mt-1 text-xl font-black">₹{totalValue.toLocaleString("en-IN")}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Verification rate</p>
                <p className="mt-1 text-xl font-black">
                  {reports.length ? Math.round((verifiedCount / reports.length) * 100) : 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#172554] p-6 text-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
              Audit attention
            </p>
            <h2 className="mt-3 text-2xl font-black">Review required</h2>
            <p className="mt-2 text-sm leading-6 text-blue-100">
              Flagged and pending records should be checked before closing the
              business audit.
            </p>

            <div className="mt-7 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-white/10 p-4">
                <span className="text-sm text-blue-100">Pending reviews</span>
                <span className="text-xl font-black">{pendingCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/10 p-4">
                <span className="text-sm text-blue-100">Flagged records</span>
                <span className="text-xl font-black">{flaggedCount}</span>
              </div>
            </div>

            <button
              onClick={() => setFilter("Flagged")}
              className="mt-6 w-full rounded-xl bg-blue-400 px-4 py-3 text-sm font-bold text-blue-950 transition hover:bg-blue-300"
            >
              View flagged records →
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Audit register</h2>
              <p className="mt-1 text-xs text-slate-400">
                Search and manage your report records
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports..."
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
              >
                <option value="All">All statuses</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
                <option value="Flagged">Flagged</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Report details</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="transition hover:bg-indigo-50/40">
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-800">{report.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{report.id}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{report.category}</td>
                    <td className="px-5 py-4 text-slate-500">{report.date}</td>
                    <td className="px-5 py-4 font-semibold">
                      ₹{report.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusStyles[report.status]}`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelected(report)}
                        className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredReports.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                      No matching reports found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
            Showing {filteredReports.length} of {reports.length} reports
          </div>
        </section>

        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Report review
                  </p>
                  <h3 className="mt-2 text-xl font-black">{selected.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{selected.id}</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100"
                >
                  ×
                </button>
              </div>

              <div className="my-6 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                <p className="flex justify-between"><span className="text-slate-500">Category</span><strong>{selected.category}</strong></p>
                <p className="flex justify-between"><span className="text-slate-500">Date</span><strong>{selected.date}</strong></p>
                <p className="flex justify-between"><span className="text-slate-500">Amount</span><strong>₹{selected.amount.toLocaleString("en-IN")}</strong></p>
                <p className="flex justify-between"><span className="text-slate-500">Current status</span><strong>{selected.status}</strong></p>
              </div>

              <p className="mb-3 text-sm font-bold">Update audit status</p>
              <div className="grid grid-cols-3 gap-2">
                {(["Verified", "Pending", "Flagged"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => updateStatus(selected.id, status)}
                    className={`rounded-xl border px-2 py-3 text-xs font-bold transition hover:opacity-75 ${statusStyles[status]}`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setSelected(null)}
                className="mt-5 w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-700"
              >
                Close review
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-slate-400">
          Order Audit System · Reports & Audit Module · Demo data (database integration pending)
        </p>
      </div>
    </main>
  );
}
