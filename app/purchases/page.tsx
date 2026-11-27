
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Supplier = {
  id: string;
  name: string;
  phone: string | null;
};

type Material = {
  id: string;
  name: string;
  unit: string;
  current_price: number;
};

type Purchase = {
  id: string;
  purchase_number: string;
  supplier_id: string;
  purchase_date: string;
  total_amount: number;
  status: string;
  supplierName: string;
  items: {
    name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }[];
};

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [supplier, setSupplier] = useState("");
  const [material, setMaterial] = useState("");
  const [quantity, setQuantity] = useState("");
  const [rate, setRate] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const money = (value: number) =>
    "₹" + Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  async function loadData() {
    setLoading(true);

    try {
      const [purchaseRes, supplierRes, materialRes, itemRes] =
        await Promise.all([
          supabase.from("purchase_orders").select("*").order("created_at", {
            ascending: false,
          }),
          supabase.from("suppliers").select("id,name,phone"),
          supabase.from("raw_materials").select(
            "id,name,unit,current_price"
          ),
          supabase.from("purchase_order_items").select("*"),
        ]);

      if (purchaseRes.error) throw purchaseRes.error;
      if (supplierRes.error) throw supplierRes.error;
      if (materialRes.error) throw materialRes.error;
      if (itemRes.error) throw itemRes.error;

      const supplierData = supplierRes.data || [];
      const materialData = materialRes.data || [];
      const itemData = itemRes.data || [];

      setSuppliers(supplierData);
      setMaterials(materialData);

      if (!supplier && supplierData.length > 0) {
        setSupplier(supplierData[0].id);
      }

      if (!material && materialData.length > 0) {
        setMaterial(materialData[0].id);
        setRate(String(materialData[0].current_price || 0));
      }

      const formatted: Purchase[] = (purchaseRes.data || []).map(
        (purchase: any) => {
          const supplierInfo = supplierData.find(
            (s) => s.id === purchase.supplier_id
          );

          const items = itemData
            .filter((item: any) => item.purchase_id === purchase.id)
            .map((item: any) => {
              const materialInfo = materialData.find(
                (m) => m.id === item.raw_material_id
              );

              return {
                name: materialInfo?.name || "Unknown material",
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
                total_price: Number(item.total_price),
              };
            });

          return {
            ...purchase,
            supplierName: supplierInfo?.name || "Unknown supplier",
            items,
          };
        }
      );

      setPurchases(formatted);
    } catch (error: any) {
      console.error("Purchase loading error:", error);
      alert(error.message || "Unable to load purchase records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const selectedMaterial = materials.find(
    (item) => item.id === material
  );

  const totalValue = purchases.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0
  );

  const received = purchases.filter(
    (item) => item.status?.toLowerCase() === "received"
  ).length;

  const pending = purchases.filter(
    (item) => item.status?.toLowerCase() === "pending"
  ).length;

  const filteredPurchases = useMemo(() => {
    return purchases.filter((purchase) => {
      const matchesSearch =
        purchase.purchase_number?.toLowerCase().includes(search.toLowerCase()) ||
        purchase.supplierName.toLowerCase().includes(search.toLowerCase()) ||
        purchase.items.some((item) =>
          item.name.toLowerCase().includes(search.toLowerCase())
        );

      const matchesFilter =
        filter === "All" ||
        purchase.status?.toLowerCase() === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [purchases, search, filter]);

  async function addPurchase() {
    const qty = Number(quantity);
    const price = Number(rate);

    if (!supplier || !material || qty <= 0 || price <= 0) {
      alert("Please select a supplier, material and valid quantity and rate.");
      return;
    }

    setSaving(true);

    const reference =
      "PO-" +
      new Date().getFullYear() +
      "-" +
      String(Date.now()).slice(-6);

    try {
      const total = qty * price;

      const { data: order, error: orderError } = await supabase
        .from("purchase_orders")
        .insert({
          purchase_number: reference,
          supplier_id: supplier,
          purchase_date: purchaseDate,
          total_amount: total,
          status: "pending",
        })
        .select("id")
        .single();

      if (orderError) throw orderError;

      const { error: itemError } = await supabase
        .from("purchase_order_items")
        .insert({
          purchase_id: order.id,
          raw_material_id: material,
          quantity: qty,
          unit_price: price,
          total_price: total,
        });

      if (itemError) {
        throw new Error(
          "Order created, but item saving failed: " + itemError.message
        );
      }

      alert("Purchase order created successfully!");

      setQuantity("");
      setRate("");
      setShowForm(false);

      await loadData();
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Unable to create purchase.");
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function markReceived(id: string) {
    if (!confirm("Confirm receipt of this purchase? Inventory will be updated.")) {
      return;
    }

    try {
      const { error } = await supabase.rpc("receive_purchase", {
        p_purchase_id: id,
      });

      if (error) throw error;

      alert("Purchase received and inventory transaction recorded!");

      await loadData();
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Unable to receive purchase.");
      await loadData();
    }
  }

  return (
    <div className="space-y-7">

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
            Procurement Center / Operations
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Purchase Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage suppliers, purchase orders and incoming raw materials.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-100 hover:bg-orange-700"
        >
          + Create Purchase Order
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Purchase Value</p>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">
            {money(totalValue)}
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Recorded purchase orders
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 p-5 text-white">
          <p className="text-sm text-slate-300">Total Orders</p>
          <h2 className="mt-4 text-3xl font-bold">{purchases.length}</h2>
          <p className="mt-2 text-xs text-slate-400">
            Across all suppliers
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
          <p className="text-sm font-medium text-emerald-700">
            Successfully Received
          </p>
          <h2 className="mt-4 text-3xl font-bold text-emerald-800">
            {received}
          </h2>
          <p className="mt-2 text-xs text-emerald-600">
            Completed orders
          </p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
          <p className="text-sm font-medium text-amber-700">
            Pending Deliveries
          </p>
          <h2 className="mt-4 text-3xl font-bold text-amber-800">
            {pending}
          </h2>
          <p className="mt-2 text-xs text-amber-600">
            Awaiting receipt
          </p>
        </div>
      </div>

      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
          <div className="bg-orange-50 px-6 py-4">
            <h2 className="font-bold text-slate-900">
              New Purchase Order
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter supplier and material purchase information.
            </p>
          </div>

          <div className="grid gap-5 p-6 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Supplier
              </label>
              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full rounded-lg border p-3 text-sm"
              >
                <option value="">Select supplier</option>
                {suppliers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Raw Material
              </label>
              <select
                value={material}
                onChange={(e) => {
                  setMaterial(e.target.value);
                  const selected = materials.find(
                    (m) => m.id === e.target.value
                  );
                  setRate(String(selected?.current_price || ""));
                }}
                className="w-full rounded-lg border p-3 text-sm"
              >
                <option value="">Select material</option>
                {materials.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Quantity
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                className="w-full rounded-lg border p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Unit
              </label>
              <input
                value={selectedMaterial?.unit || ""}
                readOnly
                placeholder="Select material first"
                className="w-full rounded-lg border bg-slate-50 p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Purchase Rate (₹ per unit)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="Enter purchase rate"
                className="w-full rounded-lg border p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full rounded-lg border p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2 rounded-xl bg-orange-50 p-4">
              <p className="text-sm text-slate-600">Total Purchase Amount</p>
              <h3 className="mt-1 text-2xl font-bold text-orange-700">
                {money(Number(quantity || 0) * Number(rate || 0))}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t bg-slate-50 px-6 py-4">
            <button
              onClick={addPurchase}
              disabled={saving}
              className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Purchase Order"}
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

      <div className="rounded-2xl border bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Purchase Orders
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Live records from your Supabase database.
            </p>
          </div>

          <button
            onClick={loadData}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            ↻ Refresh
          </button>
        </div>

        <div className="mb-5 flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search purchase, supplier or material..."
            className="min-w-[220px] flex-1 rounded-lg border p-3 text-sm"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border px-4 py-3 text-sm"
          >
            <option value="All">All Orders</option>
            <option value="Pending">Pending</option>
            <option value="Received">Received</option>
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading purchase records...
          </div>
        ) : filteredPurchases.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-semibold text-slate-700">
              No purchase orders found.
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Create a purchase order to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="p-4">Reference</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4">Material</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredPurchases.map((purchase) => (
                  <tr
                    key={purchase.id}
                    className="border-b last:border-0 hover:bg-orange-50/40"
                  >
                    <td className="p-4 font-semibold text-slate-800">
                      {purchase.purchase_number}
                    </td>

                    <td className="p-4 text-slate-700">
                      {purchase.supplierName}
                    </td>

                    <td className="p-4">
                      {purchase.items.map((item, index) => (
                        <div key={index} className="font-medium">
                          {item.name}
                        </div>
                      ))}
                    </td>

                    <td className="p-4">
                      {purchase.items.map((item, index) => (
                        <div key={index}>
                          {item.quantity}
                        </div>
                      ))}
                    </td>

                    <td className="p-4 font-semibold text-slate-800">
                      {money(Number(purchase.total_amount))}
                    </td>

                    <td className="p-4 text-slate-500">
                      {purchase.purchase_date}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          purchase.status?.toLowerCase() === "received"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {purchase.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {purchase.status?.toLowerCase() === "pending" ? (
                        <button
                          onClick={() => markReceived(purchase.id)}
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Mark Received
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-600">
                          ✓ Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-orange-100 bg-orange-50 p-5">
        <h3 className="font-bold text-slate-800">
          Procurement Information
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Purchase orders remain pending until materials are physically
          received. Inventory transactions are recorded only when the
          receipt function succeeds. This prevents repeated receipt
          operations from increasing stock twice.
        </p>
      </div>

    </div>
  );
}
