# VendorBridge ERP - Procurement & Vendor Management System

**VendorBridge** is a premium, full-stack Procurement & Vendor Management ERP built inside your Laravel workspace. It integrates a PHP/Laravel backend, SQLite database, and React.js frontend compiling via Vite and styled with TailwindCSS v4 and glassmorphism design.

## Features
- **Role-based Authentication**: Roles include Admin, Procurement, Manager, and Vendor.
- **Supplier Directory**: Full search, filtering, and registration workflows.
- **RFQ Lifecycle**: Creation, supplier invitation, and side-by-side bid comparison.
- **Quotation System**: Line-item pricing, delivery timelines, and notes.
- **Workflow Approvals**: Management review with PO generation.
- **PO & Invoices**: Status transitions (pending -> approved -> shipped -> delivered), PDF invoice generation, and in-memory email attachments.
- **Activity Logs**: Immutable database audit trail.
- **Reports & Analytics**: Spend trends, category pie distributions, and vendor performance scoring.

---

## Technical Stack
- **Backend API**: Laravel 12 (PHP)
- **Database**: SQLite (local serverless database)
- **Frontend SPA**: React 18, React Router v7, Axios
- **UI & Layout**: TailwindCSS v4 with custom glassmorphism styles
- **Graphics**: Recharts Area & Bar charts
- **PDF Engine**: Raw PDF binary stream generation (zero composer package dependencies)
- **Mailing**: Laravel Mail with Attachment (logs emails to `storage/logs/laravel.log`)

---

## Installation & Setup

1. **Clone & Open Workspace**:
   Make sure you are inside the folder:
   `C:\Users\Hp\OneDrive\Desktop\Laravel1\vendor`

2. **Configure Database & Mailer**:
   The `.env` file is already configured for SQLite:
   ```ini
   DB_CONNECTION=sqlite
   MAIL_MAILER=log
   ```

3. **Install Composer Packages**:
   Normally, run:
   ```bash
   composer install
   ```

4. **Install Node Modules**:
   If not already done, run:
   ```bash
   npm install
   ```

5. **Reset & Seed the Database**:
   Run the migration and database seeder script:
   ```bash
   php artisan migrate:fresh --seed
   ```

---

## Running the Application

You need to run **two terminal servers** in parallel (or use concurrently):

1. **Start the Laravel API Server**:
   ```bash
   php artisan serve
   ```
   *This starts the API backend on `http://127.0.0.1:8000`.*

2. **Start the Vite Frontend Compiler**:
   ```bash
   npm run dev
   ```
   *This watches and builds React files, integrating them into the Blade layout.*

3. **Open Browser**:
   Navigate to **`http://localhost:8000`** (or the address printed by `php artisan serve`).

---

## Demo Accounts (Password: `password`)

| Account Role | Demo Email | Capabilities / Notes |
| :--- | :--- | :--- |
| **System Admin** | `admin@vendorbridge.com` | Full access, viewing all logs/reports |
| **Procurement Officer** | `procurement@vendorbridge.com` | Creates RFQs, invites suppliers, manages POs |
| **Approving Manager** | `manager@vendorbridge.com` | Compares quotes side-by-side, triggers approvals |
| **Active Vendor** | `vendor@vendorbridge.com` | Submits line-item quotations, dispatches PO orders |

---

## Running Test Suites

We have written an end-to-end integration feature test representing the complete procurement workflow (signup -> RFQ -> Quote -> Approval -> PO -> Invoice -> PDF).

Run the tests using:
```bash
php artisan test --filter=ProcurementWorkflowTest
```
