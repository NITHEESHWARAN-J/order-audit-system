\# Order Audit System



An integrated business management and order auditing platform designed to streamline business operations, manage inventory, track purchases and sales, monitor production, and support financial reporting.



\## Overview



The Order Audit System is a web-based application built to bring essential business operations into one centralized platform. It provides dedicated modules for managing products, purchases, inventory, production, sales orders, invoices, finance, reports, and AI assistance.



The system uses Supabase for database services and authentication integration.



\## Key Modules



\- \*\*Dashboard\*\* – Centralized business overview.

\- \*\*Product Management\*\* – Manage product information.

\- \*\*Purchase Management\*\* – Track purchases and supplier-related operations.

\- \*\*Inventory Management\*\* – Monitor inventory and stock information.

\- \*\*Production Management\*\* – Manage production-related records.

\- \*\*Sales Orders\*\* – Manage customer sales orders.

\- \*\*Invoice Management\*\* – Handle invoice records.

\- \*\*Finance\*\* – Access financial information.

\- \*\*Reports \& Audit\*\* – Review business reports and audit information.

\- \*\*AI Assistant\*\* – AI-powered assistance for the application.



\## Technology Stack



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



\## Project Structure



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



\## Getting Started



\### Prerequisites



\- Node.js

\- npm

\- Supabase account



\### 1. Clone the Repository



```bash

git clone https://github.com/NITHEESHWARAN-J/order-audit-system.git

```



\### 2. Navigate to the Frontend



```bash

cd order-audit-system/frontend

```



\### 3. Install Dependencies



```bash

npm install

```



\### 4. Configure Environment Variables



Create a `.env.local` file inside the `frontend` directory.



Add your Supabase credentials:



```env

NEXT\_PUBLIC\_SUPABASE\_URL=your\_supabase\_project\_url

NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY=your\_supabase\_anon\_key

```



Add any other required API credentials locally as needed. Never commit secret keys to GitHub.



\### 5. Run the Development Server



```bash

npm run dev

```



**Live Demo:** [Order Audit System](https://order-audit-system-nine.vercel.app/)



\## Database



The project uses Supabase as its database platform.



The database schema is available at:



`database/schema.sql`



Database migrations can be maintained inside:



`database/migrations/`



\## Future Enhancements



\- Expanded backend service architecture.

\- Advanced analytics and reporting.

\- Enhanced AI-powered business insights.

\- Additional audit and monitoring capabilities.

\- Improved data visualization.



\## Author



\*\*J. Nitheeshwaran\*\*



GitHub: \[NITHEESHWARAN-J](https://github.com/NITHEESHWARAN-J)



\---



\*Order Audit System – Centralizing business operations with intelligent auditing and management.\*

