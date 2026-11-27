
"use client";

import { useMemo, useState } from "react";

type Order = {
  id: string;
  customer: string;
  product: string;
  quantity: number;
  amount: number;
  status: string;
  date: string;
};

export default function SalesOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([
    {
      id: "ORD-001",
      customer: "Retailer A",
      product: "Murukku 200g",
      quantity: 150,
      amount: 7500,
      status: "Pending",
      date: "26 Nov 2026",
    },
    {
      id: "ORD-002",
      customer: "Distributor B",
      product: "Murukku 200g",
      quantity: 120,
      amount: 6000,
      status: "Pending",
      date: "26 Nov 2026",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("Murukku 200g");
  const [quantity, setQuantity] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const price = product === "Murukku 200g" ? 50 :
    product === "Mixture 200g" ? 60 : 45;

  function createOrder() {
    if (!customer.trim() || quantity <= 0 || !Number.isFinite(quantity)) {
      alert("Please enter valid order details.");
      return;
    }

    const newOrder: Order = {
      id: `ORD-${String(Date.now()).slice(-6)}`,
      customer: customer.trim(),
      product,
      quantity,
      amount: quantity * price,
      status: "Pending",
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setOrders((previous) => [newOrder, ...previous]);
    setCustomer("");
    setQuantity(1);
    setProduct("Murukku 200g");
    setShowForm(false);
  }

  function updateStatus(id: string, status: string) {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  }

  const totalSales = orders.reduce((sum, order) => sum + order.amount, 0);
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const approvedOrders = orders.filter((o) => o.status === "Approved").length;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.product.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === "All" || order.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [orders, search, filter]);

  const statusStyle: Record<string, string> = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/60 pb-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600"></span>
            Order Management
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Sales & Orders
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track customer orders, monitor approvals and manage sales.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-200 transition hover:bg-blue-700"
        >
          + Create New Order
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Orders</p>
          <div className="mt-3 flex items-end justify-between">
            <h2 className="text-3xl font-bold text-slate-900">{orders.length}</h2>
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
              ORDERS
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400">All recorded orders</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-amber-700">Pending Orders</p>
          <div className="mt-3 flex items-end justify-between">
            <h2 className="text-3xl font-bold text-amber-800">{pendingOrders}</h2>
            <span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-amber-700">
              WAITING
            </span>
          </div>
          <p className="mt-3 text-xs text-amber-600">Awaiting approval</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-emerald-700">Approved Orders</p>
          <div className="mt-3 flex items-end justify-between">
            <h2 className="text-3xl font-bold text-emerald-800">{approvedOrders}</h2>
            <span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-emerald-700">
              APPROVED
            </span>
          </div>
          <p className="mt-3 text-xs text-emerald-600">Ready for processing</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 shadow-sm">
          <p className="text-sm font-medium text-blue-700">Total Order Value</p>
          <div className="mt-3">
            <h2 className="text-3xl font-bold text-blue-800">
              ₹{totalSales.toLocaleString("en-IN")}
            </h2>
          </div>
          <p className="mt-3 text-xs text-blue-600">Combined order amount</p>
        </div>
      </div>

      {/* Create Order Form */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-blue-50/50 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">Create New Order</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the customer and product details below.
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
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Product
              </label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Murukku 200g</option>
                <option>Mixture 200g</option>
                <option>Chips 200g</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Order Quantity
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Estimated Order Amount
              </label>
              <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-lg font-bold text-blue-800">
                ₹{(Math.max(0, quantity) * price).toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 px-6 pb-6">
            <button
              onClick={createOrder}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Save Order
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

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Order Register</h2>
            <p className="mt-1 text-xs text-slate-500">
              View and manage all customer orders
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option>All</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Order ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-slate-100 transition hover:bg-slate-50/70"
                >
                  <td className="px-5 py-4 font-bold text-blue-700">{order.id}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{order.customer}</td>
                  <td className="px-5 py-4 text-slate-600">{order.product}</td>
                  <td className="px-5 py-4 font-medium text-slate-700">{order.quantity}</td>
                  <td className="px-5 py-4 font-bold text-slate-900">
                    ₹{order.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-slate-500">{order.date}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle[order.status] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {order.status === "Pending" ? (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => updateStatus(order.id, "Approved")}
                          className="text-xs font-bold text-emerald-600 hover:underline"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateStatus(order.id, "Rejected")}
                          className="text-xs font-bold text-red-500 hover:underline"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">No action</span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-400">
                    No matching orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>
    </div>
  );
}
