
"use client";

import { useMemo, useState } from "react";

type ProductionRun = {
  id: string;
  product: string;
  planned: number;
  actual: number;
  status: string;
  date: string;
};

export default function ProductionPage() {
  const [runs, setRuns] = useState<ProductionRun[]>([
    {
      id: "PR-001",
      product: "Murukku 200g",
      planned: 200,
      actual: 188,
      status: "Completed",
      date: "26 Nov 2026",
    },
    {
      id: "PR-002",
      product: "Mixture 200g",
      planned: 150,
      actual: 145,
      status: "Completed",
      date: "25 Nov 2026",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [product, setProduct] = useState("Murukku 200g");
  const [planned, setPlanned] = useState(200);
  const [actual, setActual] = useState(188);
  const [search, setSearch] = useState("");

  const totalPlanned = runs.reduce((sum, run) => sum + run.planned, 0);
  const totalOutput = runs.reduce((sum, run) => sum + run.actual, 0);
  const completed = runs.filter((run) => run.status === "Completed").length;

  const averageYield = totalPlanned > 0
    ? (totalOutput / totalPlanned) * 100
    : 0;

  const filteredRuns = useMemo(() => {
    return runs.filter((run) =>
      run.id.toLowerCase().includes(search.toLowerCase()) ||
      run.product.toLowerCase().includes(search.toLowerCase())
    );
  }, [runs, search]);

  function createRun() {
    if (
      !Number.isInteger(planned) ||
      !Number.isInteger(actual) ||
      planned <= 0 ||
      actual < 0 ||
      actual > planned
    ) {
      alert("Enter valid production quantities.");
      return;
    }

    const newRun: ProductionRun = {
      id: `PR-${String(Date.now()).slice(-6)}`,
      product,
      planned,
      actual,
      status: "Completed",
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setRuns((previous) => [newRun, ...previous]);
    setShowForm(false);
    setProduct("Murukku 200g");
    setPlanned(200);
    setActual(188);
  }

  const yieldPercentage = planned > 0 ? (actual / planned) * 100 : 0;
  const variance = planned > 0
    ? ((actual - planned) / planned) * 100
    : 0;

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/60 pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-violet-600">
            <span className="h-2 w-2 rounded-full bg-violet-600"></span>
            Manufacturing Operations
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Production Control
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor production batches, output performance and manufacturing yield.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-100 transition hover:bg-violet-700"
        >
          + New Production Run
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Production Runs</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">{runs.length}</h2>
          <p className="mt-3 text-xs text-slate-400">Recorded manufacturing batches</p>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-violet-700">Planned Output</p>
          <h2 className="mt-3 text-3xl font-bold text-violet-800">
            {totalPlanned.toLocaleString("en-IN")}
          </h2>
          <p className="mt-3 text-xs text-violet-600">Packets scheduled</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-emerald-700">Good Output</p>
          <h2 className="mt-3 text-3xl font-bold text-emerald-800">
            {totalOutput.toLocaleString("en-IN")}
          </h2>
          <p className="mt-3 text-xs text-emerald-600">Successfully produced packets</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-blue-700">Average Yield</p>
          <h2 className="mt-3 text-3xl font-bold text-blue-800">
            {averageYield.toFixed(1)}%
          </h2>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${Math.min(averageYield, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Production Form */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-violet-50/60 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">
              Register Production Batch
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter planned and actual production quantities.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Product
              </label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
              >
                <option>Murukku 200g</option>
                <option>Mixture 200g</option>
                <option>Chips 200g</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Planned Output (Packets)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={planned}
                onChange={(e) => setPlanned(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Actual Good Output
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={actual}
                onChange={(e) => setActual(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Production Yield
              </label>
              <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
                <span className="text-xl font-bold text-violet-800">
                  {yieldPercentage.toFixed(2)}%
                </span>
                <p className="mt-1 text-xs text-violet-600">
                  Actual output against planned output
                </p>
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Output variance</span>
                  <span className={`font-bold ${variance < 0 ? "text-red-600" : "text-emerald-600"}`}>
                    {variance > 0 ? "+" : ""}{variance.toFixed(2)}%
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  {variance < 0
                    ? "Actual production is below the planned target."
                    : variance > 0
                    ? "Actual production exceeds the planned target."
                    : "Production matches the planned target."}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 px-6 pb-6">
            <button
              onClick={createRun}
              className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Save Production Run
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

      {/* Production Performance */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="font-bold text-slate-900">Production Performance</h2>
          <p className="mt-1 text-xs text-slate-500">
            Planned output compared with actual good output
          </p>

          <div className="mt-6 space-y-5">
            {runs.slice(0, 4).map((run) => {
              const percentage = run.planned > 0
                ? (run.actual / run.planned) * 100
                : 0;

              return (
                <div key={run.id}>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-semibold text-slate-700">
                      {run.product} <span className="font-normal text-slate-400">({run.id})</span>
                    </span>
                    <span className="font-bold text-slate-800">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {run.actual} good packets / {run.planned} planned packets
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
            Factory Overview
          </p>
          <h2 className="mt-3 text-xl font-bold">Batch Summary</h2>

          <div className="mt-7 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-sm text-slate-300">Completed Runs</span>
              <span className="text-xl font-bold">{completed}</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="text-sm text-slate-300">Production Loss</span>
              <span className="text-xl font-bold text-amber-300">
                {Math.max(totalPlanned - totalOutput, 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Average Yield</span>
              <span className="text-xl font-bold text-emerald-300">
                {averageYield.toFixed(1)}%
              </span>
            </div>
          </div>

          <p className="mt-7 rounded-xl bg-white/10 p-3 text-xs leading-5 text-slate-300">
            Production figures are currently sample data. Inventory consumption and material costing will be connected in the next integration stage.
          </p>
        </div>
      </div>

      {/* Production History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Production History</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manufacturing batch records and output variance
            </p>
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search run or product..."
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Run ID</th>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Planned</th>
                <th className="px-5 py-4">Actual Output</th>
                <th className="px-5 py-4">Variance</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredRuns.map((run) => {
                const variance = run.planned > 0
                  ? ((run.actual - run.planned) / run.planned) * 100
                  : 0;

                return (
                  <tr
                    key={run.id}
                    className="border-t border-slate-100 transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4 font-bold text-violet-700">{run.id}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">{run.product}</td>
                    <td className="px-5 py-4 text-slate-500">{run.date}</td>
                    <td className="px-5 py-4 text-slate-600">{run.planned}</td>
                    <td className="px-5 py-4 font-bold text-slate-900">{run.actual}</td>
                    <td className={`px-5 py-4 font-semibold ${variance < 0 ? "text-red-600" : "text-emerald-600"}`}>
                      {variance > 0 ? "+" : ""}{variance.toFixed(2)}%
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        {run.status}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {filteredRuns.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">
                    No production records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
          Showing {filteredRuns.length} of {runs.length} production runs
        </div>
      </div>
    </div>
  );
}
