# Order Audit System

An integrated business management and order auditing platform designed to streamline business operations, manage inventory, track purchases and sales, monitor production, and support financial reporting.

## Overview

The Order Audit System is a web-based application built to bring essential business operations into one centralized platform. It provides dedicated modules for managing products, purchases, inventory, production, sales orders, invoices, finance, reports, and AI assistance.

The system uses Supabase for database services and authentication integration.

## Key Modules

- **Dashboard** – Centralized business overview.
- **Product Management** – Manage product information.
- **Purchase Management** – Track purchases and supplier-related operations.
- **Inventory Management** – Monitor inventory and stock information.
- **Production Management** – Manage production-related records.
- **Sales Orders** – Manage customer sales orders.
- **Invoice Management** – Handle invoice records.
- **Finance** – Access financial information.
- **Reports & Audit** – Review business reports and audit information.
- **AI Assistant** – AI-powered assistance for the application.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | CSS |
| Database | Supabase |
| Backend Services | Supabase and Next.js API routes |
| Charts | Recharts |
| PDF Generation | jsPDF |
| Spreadsheet Processing | XLSX |
| AI Integration | Google Gemini API |
| Version Control | Git and GitHub |

## Project Structure

```text
order-audit-system/
│
├── frontend/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── products/
│   │   ├── purchases/
│   │   ├── inventory/
│   │   ├── production/
│   │   ├── sales-orders/
│   │   ├── invoices/
│   │   ├── finance/
│   │   ├── reports/
│   │   └── ai-assistant/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── actions/
│   ├── services/
│   ├── validations/
│   ├── api/
│   └── README.md
│
├── database/
│   ├── migrations/
│   ├── schema.sql
│   └── README.md
│
├── docs/
├── .gitignore
└── README.md
```

## Getting Started

### Pr