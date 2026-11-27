
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type StockItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minimum: number;
  price: number;
};

export default function InventoryPage() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [unit, setUnit] = useState("kg");
  const [price, setPrice] = useState(0);
  const [minimum, setMinimum] = useState(10);

  async function loadInventory() {
    setLoading(true);
    setError("");

    const { data: materials, error: materialError } =
      await supabase
        .from("raw_materials")
        .select("*")
        .order("name");

    if (materialError) {
      setError(materialError.message);
      setLoading(false);
      return;
    }

    const { data: transactions, error: transactionError } =
      await supabase
        .from("inventory_transactions")
        .select("item_id, transaction_type, quantity")
        .eq("item_type", "raw_material");

    if (transactionError) {
      setError(transactionError.message);
      setLoading(false);
      return;
    }

    const stockItems: StockItem[] = (materials || []).map((material) => {
      const movements = (transactions || []).filter(
        (transaction) => transaction.item_id === material.id
      );

      const stock = movements.reduce((total, transaction) => {
        const type = transaction.transaction_type.toLowerCase();
        const amount = Number(transaction.quantity || 0);

        const negativeTypes = [
          "consumption",
          "production_usage",
          "dispatch",
          "issue",
          "damage",
          "wastage",
        ];

        const sign = negativeTypes.includes(type) ? -1 : 1;

        return total + amount * sign;
      }, 0);

      return {
        id: material.id,
        name: material.name,
        category: "Raw Material",
        quantity: stock,
        unit: material.unit,
        minimum: Number(material.minimum_stock || 0),
        price: Number(material.current_price || 0),
      };
    });

    setItems(stockItems);
    setLoading(false);
  }

  useEffect(() => {
    loadInventory();
  }, []);

  async function addItem() {
    if (!name.trim() || quantity <= 0 || price < 0) {
      alert("Enter valid inventory details.");
      return;
    }

    setSaving(true);
    setError("");

    const { data: material, error: insertError } =
      await supabase
        .from("raw_materials")
        .insert({
          name: name.trim(),
          unit,
          current_price: price,
          minimum_stock: minimum,
        })
        .select()
        .single();

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    const { error: stockError } = await supabase
      .from("inventory_transactions")
      .insert({
        item_type: "raw_material",
        item_id: material.id,
        raw_material_id: material.id,
        transaction_type: "opening",
        quantity,
        unit_cost: price,
        reference: "Manual opening inventory",
        notes: "Added through Inventory Management",
      });

    if (stockError) {
      setError(
        "Material created, but opening stock failed: " +
          stockError.message
      );
      setSaving(false);
      await loadInventory();
      return;
    }

    setName("");
    setQuantity(0);
    setPrice(0);
    setShowForm(false);
    setSaving(false);

    await loadInventory();
  }

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.name.toLowerCase().includes(search.toLowerCase()) &&
          (category === "All" || item.category === category)
      ),
    [items, search, category]
  );

  const lowStock = items.filter(
    (item) => item.quantity <= item.minimum
  ).length;

  const inventoryValue = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  function stockStatus(item: StockItem) {
    if (item.quantity <= item.minimum) return "Low Stock";
    if (item.quantity <= item.minimum * 1.5) return "Reorder Soon";
    return "Healthy";
  }

  return (
    <div className="space-y-7">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
            Warehouse Management
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Inventory Control
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Live stock information from Supabase.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
        >
          + Add Inventory Item
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-5 text-white">
          <p className="text-sm text-slate-300">Total Stock Items</p>
          <h2 className="mt-3 text-3xl font-bold">
            {items.length}
          </h2>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Low Stock Alerts</p>
          <h2 className="mt-3 text-3xl font-bold text-red-600">
            {lowStock}
          </h2>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Inventory Valuation</p>
          <h2 className="mt-3 text-3xl font-bold text-emerald-600">
            ₹{inventoryValue.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
          </h2>
        </div>
      </div>

      {showForm && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            Add Raw Material
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              className="rounded-lg border p-3"
              placeholder="Material name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              className="rounded-lg border p-3"
              type="number"
              placeholder="Opening quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />

            <select
              className="rounded-lg border p-3"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              <option value="kg">Kilograms</option>
              <option value="L">Litres</option>
              <option value="pcs">Pieces</option>
            </select>

            <input
              className="rounded-lg border p-3"
              type="number"
              placeholder="Price per unit"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />

            <input
              className="rounded-lg border p-3"
              type="number"
              placeholder="Minimum stock"
              value={minimum}
              onChange={(e) => setMinimum(Number(e.target.value))}
            />
          </div>

          <div className="mt-5 flex gap-3">
            <button
              onClick={addItem}
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Inventory"}
            </button>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border px-5 py-3"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <input
          className="min-w-0 flex-1 rounded-xl border bg-white p-3"
          placeholder="Search materials..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="rounded-xl border bg-white px-4 py-3"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All</option>
          <option>Raw Material</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b p-5">
          <h2 className="font-bold text-gray-900">
            Inventory Stock Register
          </h2>

          <button
            onClick={loadInventory}
            className="text-sm font-semibold text-blue-600"
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-gray-500">
            Loading inventory from Supabase...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="p-4">Material</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Available Stock</th>
                  <th className="p-4">Unit Price</th>
                  <th className="p-4">Stock Value</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-4 font-semibold text-gray-900">
                      {item.name}
                    </td>

                    <td className="p-4 text-gray-500">
                      {item.category}
                    </td>

                    <td className="p-4 font-semibold">
                      {item.quantity} {item.unit}
                    </td>

                    <td className="p-4">
                      ₹{item.price.toFixed(2)}
                    </td>

                    <td className="p-4 font-semibold">
                      ₹{(item.quantity * item.price).toFixed(2)}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          stockStatus(item) === "Low Stock"
                            ? "bg-red-100 text-red-700"
                            : stockStatus(item) === "Reorder Soon"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {stockStatus(item)}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredItems.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-gray-500"
                    >
                      No inventory records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400">
        Inventory quantities are calculated from recorded stock transactions.
      </p>
    </div>
  );
}
