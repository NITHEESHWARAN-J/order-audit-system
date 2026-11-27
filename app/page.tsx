
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

type Row = Record<string, any>;

const navigation = [
  { icon: "▦", label: "Dashboard", href: "/" },
  { icon: "▣", label: "Products", href: "/products" },
  { icon: "▤", label: "Sales & Orders", href: "/sales-orders" },
  { icon: "▧", label: "Invoices", href: "/invoices" },
  { icon: "⚙", label: "Production", href: "/production" },
  { icon: "▣", label: "Inventory", href: "/inventory" },
  { icon: "▥", label: "Purchases", href: "/purchases" },
  { icon: "₹", label: "Finance", href: "/finance" },
  { icon: "▤", label: "Reports & Audit", href: "/reports-audit" },
  { icon: "✦", label: "AI Assistant", href: "/ai-assistant" },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

const number = (value: unknown) => {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
};

function getValue(row: Row, keys: string[]) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) {
      return row[key];
    }
  }
  return 0;
}

function stockDirection(type: string) {
  const value = type.toLowerCase();

  if (
    value.includes("consumption") ||
    value.includes("consume") ||
    value.includes("issue") ||
    value.includes("dispatch") ||
    value.includes("sale") ||
    value.includes("damage") ||
    value.includes("wastage")
  ) {
    return -1;
  }

  return 1;
}

export default function Home() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [invoices, setInvoices] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [transactions, setTransactions] = useState<Row[]>([]);
  const [materials, setMaterials] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [customers, setCustomers] = useState<Row[]>([]);
  const [payments, setPayments] = useState<Row[]>([]);
  const [batches, setBatches] = useState<Row[]>([]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed: " + error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  useEffect(() => {
    async function checkAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        router.replace("/login");
        return;
      }

      setCheckingAuth(false);
    }

    checkAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) router.replace("/login");
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    if (checkingAuth) return;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      const results = await Promise.all([
        supabase.from("invoices").select("*"),
        supabase.from("sales_orders").select("*").order("created_at", { ascending: false }),
        supabase.from("inventory_transactions").select("*"),
        supabase.from("raw_materials").select("*"),
        supabase.from("products").select("*"),
        supabase.from("customers").select("*"),
        supabase.from("payments").select("*"),
        supabase.from("production_batches").select("*"),
      ]);

      const failed = results.filter((result) => result.error);

      if (failed.length > 0) {
        setError(failed.map((r) => r.error?.message).join(" | "));
      }

      setInvoices(results[0].data || []);
      setOrders(results[1].data || []);
      setTransactions(results[2].data || []);
      setMaterials(results[3].data || []);
      setProducts(results[4].data || []);
      setCustomers(results[5].data || []);
      setPayments(results[6].data || []);
      setBatches(results[7].data || []);

      setLoading(false);
    }

    loadDashboard();
  }, [checkingAuth]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        Checking authentication...
      </div>
    );
  }

  // DATABASE CALCULATIONS

  const totalSales = invoices.reduce(
    (sum, invoice) => sum + number(invoice.total_amount),
    0
  );

  const pendingOrders = orders.filter((order) =>
    ["pending", "submitted", "awaiting approval"].includes(
      String(order.status || "").toLowerCase()
    )
  ).length;

  const paidByInvoice: Record<string, number> = {};

  payments.forEach((payment) => {
    const id = payment.invoice_id;
    if (!id) return;

    paidByInvoice[id] =
      (paidByInvoice[id] || 0) +
      number(getValue(payment, ["amount", "payment_amount", "paid_amount"]));
  });

  const outstanding = invoices.reduce((sum, invoice) => {
    const paid = paidByInvoice[invoice.id] || 0;

    const amount = number(invoice.total_amount);

    return sum + Math.max(0, amount - paid);
  }, 0);

  const rawMaterialStock = materials.map((material) => {
    const materialTransactions = transactions.filter(
      (transaction) =>
        transaction.raw_material_id === material.id ||
        (
          !transaction.raw_material_id &&
          transaction.item_type === "raw_material" &&
          transaction.item_id === material.id
        )
    );

    const stock = materialTransactions.reduce((sum, transaction) => {
      return (
        sum +
        number(transaction.quantity) *
          stockDirection(String(transaction.transaction_type || ""))
      );
    }, 0);

    return {
      name: material.name,
      unit: material.unit,
      stock,
      minimum: number(material.minimum_stock),
    };
  });

  const finishedStock = products.map((product) => {
    const productTransactions = transactions.filter(
      (transaction) =>
        transaction.product_id === product.id ||
        (
          !transaction.product_id &&
          transaction.item_type === "product" &&
          transaction.item_id === product.id
        )
    );

    const stock = productTransactions.reduce((sum, transaction) => {
      return (
        sum +
        number(transaction.quantity) *
          stockDirection(String(transaction.transaction_type || ""))
      );
    }, 0);

    return { ...product, stock };
  });

  const totalFinishedStock = finishedStock.reduce(
    (sum, product) => sum + product.stock,
    0
  );

  const monthlySales = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.toLocaleString("en-IN", { month: "short" });
    const year = date.getFullYear();

    const value = invoices
      .filter((invoice) => {
        const invoiceDate = new Date(
          invoice.invoice_date || invoice.created_at
        );

        return (
          invoiceDate.getMonth() === date.getMonth() &&
          invoiceDate.getFullYear() === year
        );
      })
      .reduce((sum, invoice) => sum + number(invoice.total_amount), 0);

    return { month, value };
  });

  const maxSales = Math.max(...monthlySales.map((item) => item.value), 1);

  const customerName = (id: string) =>
    customers.find((customer) => customer.id === id)?.name || "Customer";

  const recentOrders = orders.slice(0, 5);

  const currentMonth = new Date().toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const stats = [
    {
      title: "Total Sales",
      value: money(totalSales),
      detail: `${invoices.length} invoices recorded`,
      icon: "₹",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Pending Orders",
      value: String(pendingOrders),
      detail: "Awaiting approval",
      icon: "◷",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Finished Stock",
      value: totalFinishedStock.toLocaleString("en-IN"),
      detail: "Packets available",
      icon: "▣",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Outstanding",
      value: money(outstanding),
      detail: "Customer receivables",
      icon: "₹",
      color: "bg-purple-50 text-purple-700",
    },
  ];

  const lowStock = rawMaterialStock.filter(
    (material) =>
      material.minimum > 0 && material.stock <= material.minimum
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
        <p className="font-semibold text-slate-600">
          Loading live business data...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] md:flex">

      {/* SIDEBAR */}

      <aside className="z-30 flex w-full flex-col bg-[#101b2d] text-white md:fixed md:inset-y-0 md:w-64">

        <div className="border-b border-slate-700/60 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-2xl font-black">
              O
            </div>
            <div>
              <h1 className="text-xl font-bold">OrderAudit</h1>
              <p className="text-xs text-slate-400">MANUFACTURING ERP</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Main Workspace
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item, index) => (
              <Link
                href={item.href}
                key={item.label}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                  index === 0
                    ? "bg-emerald-600 font-semibold text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span className="w-7 text-center text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800/50 p-4">
            <p className="text-xs font-bold text-emerald-400">
              ✦ AI BUSINESS MONITOR
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              Monitor production, inventory and financial activity.
            </p>
            <Link
              href="/ai-assistant"
              className="mt-3 block text-xs font-semibold text-emerald-400"
            >
              Explore AI Assistant →
            </Link>
          </div>
        </div>

        <div className="hidden border-t border-slate-700 p-5 md:block">
          <p className="text-[10px] font-bold text-slate-500">
            BUSINESS ACCOUNT
          </p>
          <p className="mt-3 text-sm font-semibold">
            Snack Manufacturing Co.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Tamil Nadu, India
          </p>
        </div>
      </aside>

      {/* MAIN */}

      <main className="min-w-0 flex-1 md:ml-64">

        {/* TOPBAR */}

        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Dashboard
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Live business overview and performance
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              A
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-bold text-slate-800">Admin</p>
              <p className="text-xs text-slate-500">Factory Admin</p>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">

          {/* WELCOME */}

          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                BUSINESS OVERVIEW
              </p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">
                Welcome back, Admin
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Here's what's happening in your business today.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-slate-400">
                REPORTING PERIOD
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {currentMonth}
              </p>
            </div>
          </section>

          {/* DATABASE ERROR */}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-bold">Some dashboard data could not load.</p>
              <p className="mt-1 break-words">{error}</p>
            </div>
          )}

          {/* KPI CARDS */}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${stat.color}`}>
                    {stat.icon}
                  </span>
                </div>

                <h3 className="mt-5 break-words text-2xl font-bold text-slate-900">
                  {stat.value}
                </h3>

                <p className="mt-3 text-xs text-slate-400">
                  {stat.detail}
                </p>
              </div>
            ))}
          </section>

          {/* SALES AND INVENTORY */}

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

            {/* SALES CHART */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
              <h3 className="text-lg font-bold text-slate-900">
                Sales Overview
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Monthly invoice sales · Live database data
              </p>

              <div className="mt-9 flex h-56 items-end justify-around gap-4 border-b border-slate-100">
                {monthlySales.map((item) => (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <div className="flex h-full w-full items-end justify-center">
                      <div
                        title={money(item.value)}
                        style={{
                          height: `${(item.value / maxSales) * 100}%`,
                          minHeight: item.value > 0 ? "5px" : "0px",
                        }}
                        className="w-full max-w-12 rounded-t-lg bg-emerald-500 transition-all hover:bg-emerald-700"
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-xs text-slate-400">
                  Total recorded invoice sales
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {money(totalSales)}
                </p>
              </div>
            </div>

            {/* INVENTORY */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">
                Inventory Health
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Raw material stock levels
              </p>

              <div className="mt-7 space-y-6">
                {rawMaterialStock.slice(0, 6).map((material) => {
                  const isLow =
                    material.minimum > 0 &&
                    material.stock <= material.minimum;

                  return (
                    <div key={material.name}>
                      <div className="mb-2 flex justify-between gap-2 text-sm">
                        <span className="font-semibold text-slate-700">
                          {material.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          {material.stock.toLocaleString("en-IN")} {material.unit}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            isLow ? "bg-red-500" : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                0,
                                material.minimum > 0
                                  ? (material.stock / (material.minimum * 2)) * 100
                                  : 100
                              )
                            )}%`,
                          }}
                        />
                      </div>

                      <p className={`mt-1.5 text-[11px] font-semibold ${
                        isLow ? "text-red-600" : "text-emerald-600"
                      }`}>
                        {isLow ? "● Low stock" : "● Available"}
                      </p>
                    </div>
                  );
                })}

                {rawMaterialStock.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No raw materials found.
                  </p>
                )}
              </div>

              <Link
                href="/inventory"
                className="mt-7 flex justify-center rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50"
              >
                Manage Inventory →
              </Link>
            </div>
          </section>

          {/* RECENT ORDERS */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Recent Orders
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Latest customer transactions
                </p>
              </div>

              <Link
                href="/sales-orders"
                className="rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                View all orders →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-4 font-bold text-blue-700">
                        {order.order_number || order.id?.slice(0, 8)}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">
                        {customerName(order.customer_id)}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {order.order_date
                          ? new Date(order.order_date).toLocaleDateString("en-IN")
                          : "-"}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {money(number(order.total_amount))}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                          String(order.status).toLowerCase() === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : String(order.status).toLowerCase() === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-blue-50 text-blue-700"
                        }`}>
                          {order.status || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {recentOrders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                        No orders recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* BUSINESS INSIGHTS */}

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6">
              <h3 className="font-bold text-emerald-950">
                ✦ Business Insights
              </h3>
              <p className="mt-1 text-xs text-emerald-700">
                DATABASE-BASED OBSERVATIONS
              </p>

              <div className="mt-5 space-y-3 text-sm leading-6 text-emerald-900">
                <p>
                  Your business has recorded {invoices.length} invoices
                  with total sales of {money(totalSales)}.
                </p>
                <p>
                  There are {pendingOrders} orders awaiting approval.
                </p>
                <p>
                  {lowStock.length > 0
                    ? `${lowStock.length} raw materials are at or below their minimum stock levels. Review purchasing requirements.`
                    : "No raw materials are currently below their configured minimum stock levels."}
                </p>
                <p>
                  Current outstanding receivables: {money(outstanding)}.
                </p>
              </div>

              <Link
                href="/ai-assistant"
                className="mt-5 inline-block rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Open AI Assistant →
              </Link>
            </div>

            {/* PRODUCTION */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Production Overview
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Production records from database
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-emerald-50 p-5">
                  <p className="text-xs text-emerald-700">
                    Total Production Runs
                  </p>
                  <p className="mt-2 text-3xl font-bold text-emerald-900">
                    {batches.length}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-xs text-blue-700">
                    Finished Products
                  </p>
                  <p className="mt-2 text-3xl font-bold text-blue-900">
                    {totalFinishedStock}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-5">
                <p className="text-sm font-semibold text-slate-700">
                  Inventory transactions
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {transactions.length}
                </p>
              </div>

              <Link
                href="/production"
                className="mt-5 block rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-emerald-50"
              >
                View Production →
              </Link>
            </div>
          </section>

          <footer className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400">
            <p>OrderAudit · Manufacturing Management System</p>
            <p>Version 1.0 · November 2026</p>
          </footer>

        </div>
      </main>
    </div>
  );
}
