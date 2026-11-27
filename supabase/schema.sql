
-- ==========================================
-- ORDER-TO-AUDIT SYSTEM
-- SUPABASE DATABASE SCHEMA
-- ==========================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USER PROFILES
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'salesman'
        CHECK (role IN (
            'owner', 'admin', 'salesman',
            'production_supervisor', 'accountant'
        )),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    category TEXT,
    packet_size TEXT,
    unit TEXT DEFAULT 'packet',
    selling_price NUMERIC(12,2) NOT NULL DEFAULT 0,
    gst_percentage NUMERIC(5,2) DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    business_name TEXT,
    phone TEXT,
    email TEXT,
    gstin TEXT,
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    address TEXT,
    customer_type TEXT DEFAULT 'retailer',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SUPPLIERS
CREATE TABLE IF NOT EXISTS suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    gstin TEXT,
    address TEXT,
    state TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. RAW MATERIALS
CREATE TABLE IF NOT EXISTS raw_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    unit TEXT NOT NULL,
    minimum_stock NUMERIC(12,3) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. INVENTORY TRANSACTIONS
CREATE TABLE IF NOT EXISTS inventory_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type TEXT NOT NULL
        CHECK (item_type IN ('raw_material', 'finished_product')),
    raw_material_id UUID REFERENCES raw_materials(id),
    product_id UUID REFERENCES products(id),
    transaction_type TEXT NOT NULL
        CHECK (transaction_type IN (
            'opening', 'purchase', 'production_consumption',
            'production_output', 'dispatch', 'adjustment',
            'production_wastage'
        )),
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    unit_cost NUMERIC(12,2) DEFAULT 0,
    reference_id UUID,
    notes TEXT,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (
        (item_type = 'raw_material'
            AND raw_material_id IS NOT NULL AND product_id IS NULL)
        OR
        (item_type = 'finished_product'
            AND product_id IS NOT NULL AND raw_material_id IS NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_inventory_material
ON inventory_transactions(raw_material_id);

CREATE INDEX IF NOT EXISTS idx_inventory_product
ON inventory_transactions(product_id);

-- 7. SALES ORDERS
CREATE TABLE IF NOT EXISTS sales_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    customer_id UUID REFERENCES customers(id),
    salesman_id UUID REFERENCES profiles(id),
    order_date DATE DEFAULT CURRENT_DATE,
    status TEXT DEFAULT 'pending'
        CHECK (status IN (
            'pending', 'approved', 'rejected',
            'invoiced', 'dispatched', 'completed'
        )),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. SALES ORDER ITEMS
CREATE TABLE IF NOT EXISTS sales_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. INVOICES
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number TEXT UNIQUE NOT NULL,
    order_id UUID REFERENCES sales_orders(id),
    customer_id UUID REFERENCES customers(id),
    invoice_date DATE DEFAULT CURRENT_DATE,
    taxable_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    cgst NUMERIC(14,2) DEFAULT 0,
    sgst NUMERIC(14,2) DEFAULT 0,
    igst NUMERIC(14,2) DEFAULT 0,
    total_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    payment_status TEXT DEFAULT 'unpaid'
        CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. INVOICE ITEMS
CREATE TABLE IF NOT EXISTS invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    description TEXT,
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(12,2) NOT NULL,
    gst_percentage NUMERIC(5,2) DEFAULT 5,
    taxable_amount NUMERIC(14,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID REFERENCES invoices(id),
    customer_id UUID REFERENCES customers(id),
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    payment_method TEXT DEFAULT 'cash',
    reference_number TEXT,
    payment_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. PURCHASE ORDERS
CREATE TABLE IF NOT EXISTS purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_number TEXT UNIQUE NOT NULL,
    supplier_id UUID REFERENCES suppliers(id),
    purchase_date DATE DEFAULT CURRENT_DATE,
    total_amount NUMERIC(14,2) DEFAULT 0,
    status TEXT DEFAULT 'received'
        CHECK (status IN ('draft', 'ordered', 'received', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. PURCHASE ORDER ITEMS
CREATE TABLE IF NOT EXISTS purchase_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_id UUID REFERENCES purchase_orders(id) ON DELETE CASCADE,
    raw_material_id UUID REFERENCES raw_materials(id),
    quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL,
    total_price NUMERIC(14,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. PRODUCTION BATCHES
CREATE TABLE IF NOT EXISTS production_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_number TEXT UNIQUE NOT NULL,
    product_id UUID REFERENCES products(id),
    planned_output INTEGER NOT NULL,
    good_output INTEGER DEFAULT 0,
    damaged_output INTEGER DEFAULT 0,
    labour_cost NUMERIC(12,2) DEFAULT 0,
    power_cost NUMERIC(12,2) DEFAULT 0,
    status TEXT DEFAULT 'planned'
        CHECK (status IN ('planned', 'in_progress', 'completed')),
    production_date DATE DEFAULT CURRENT_DATE,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. BILL OF MATERIALS
CREATE TABLE IF NOT EXISTS bom_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    raw_material_id UUID REFERENCES raw_materials(id),
    standard_quantity NUMERIC(14,3) NOT NULL,
    unit TEXT NOT NULL,
    UNIQUE(product_id, raw_material_id)
);

-- 16. PRODUCTION MATERIAL USAGE
CREATE TABLE IF NOT EXISTS production_material_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES production_batches(id),
    raw_material_id UUID REFERENCES raw_materials(id),
    planned_quantity NUMERIC(14,3) NOT NULL,
    actual_quantity NUMERIC(14,3) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. PRODUCTION OUTPUTS
CREATE TABLE IF NOT EXISTS production_outputs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES production_batches(id),
    good_packets INTEGER DEFAULT 0,
    damaged_packets INTEGER DEFAULT 0,
    cartons_used INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE bom_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_material_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users read own profile"
ON profiles FOR SELECT
TO authenticated
USING (id = auth.uid());

-- Business tables: authenticated users only.
-- Fine-grained role permissions will be added
-- through protected backend operations.

DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'products', 'customers', 'suppliers',
        'raw_materials', 'inventory_transactions',
        'sales_orders', 'sales_order_items',
        'invoices', 'invoice_items', 'payments',
        'purchase_orders', 'purchase_order_items',
        'production_batches', 'bom_items',
        'production_material_usage',
        'production_outputs', 'audit_logs'
    ]
    LOOP
        EXECUTE format(
            'CREATE POLICY "Authenticated access" ON %I
             FOR ALL TO authenticated
             USING (true) WITH CHECK (true)',
            t
        );
    END LOOP;
END $$;

-- ==========================================
-- END OF INITIAL DATABASE SCHEMA
-- ==========================================
