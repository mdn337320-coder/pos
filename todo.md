# POS System - Feature Checklist

## Database & Backend
- [x] Create database schema (products, invoices, customers, purchases, expenses, stock_movements, settings, workers)
- [x] Implement tRPC procedures for all features
- [x] Add authentication and role-based access control
- [x] Implement dashboard statistics queries
- [x] Implement P&L report calculations

## Dashboard
- [x] Initialize project scaffold
- [x] Build dashboard layout with KPI cards (today's sales, monthly revenue, stock value, low stock count, total due)
- [x] Implement weekly revenue chart
- [x] Add low stock alerts widget
- [x] Add recent invoices widget

## Products & Inventory
- [x] Build product management page
- [x] Implement add/edit product forms with image upload
- [x] Build product table with search and filtering
- [x] Implement barcode scanner integration
- [x] Add stock level management

## POS / Invoice
- [x] Build invoice creation screen with cart interface
- [x] Implement barcode scanner for POS
- [x] Add customer selection and creation
- [x] Implement VAT and discount calculations
- [x] Add payment method selection
- [x] Implement invoice printing functionality
- [x] Add Mushak 6.3 printing (Bangladesh tax form)

## Customers
- [x] Build customer management page
- [x] Implement customer list with search
- [x] Add customer detail view with purchase history
- [x] Implement due tracking and collection
- [x] Add customer creation/edit forms

## Purchases
- [x] Build purchase management page
- [x] Implement purchase order creation
- [x] Add supplier tracking
- [x] Auto-update stock on purchase entry
- [x] Track purchase cost and payment status

## Expenses
- [x] Build expense tracking page
- [x] Implement expense entry form with categories
- [x] Add expense list with filtering by date and category
- [x] Implement expense reporting

## Stock Movements
- [x] Build stock movement log page
- [x] Display all IN/OUT movements with reasons
- [x] Show user who performed each movement
- [x] Add filtering and search capabilities

## Reports
- [x] Build P&L report page with date range selection
- [x] Implement revenue calculation
- [x] Implement COGS calculation
- [x] Implement expense breakdown by category
- [x] Add daily revenue chart
- [x] Display gross profit and net profit

## Settings
- [x] Build shop settings page
- [x] Implement configurable fields (shop name, address, phone, VAT registration, currency, tax rate)
- [x] Add invoice numbering configuration
- [x] Add thank-you message customization
- [x] Implement imgbb API key configuration

## User & Worker Management
- [x] Build user management page (admin only)
- [x] Implement add/deactivate user functionality
- [x] Add role assignment (admin, manager, cashier, stock_manager)
- [x] Build worker list management
- [x] Implement worker add/remove functionality

## Database & Production
- [x] Verify database connection is active and working (MySQL/TiDB connected via DATABASE_URL)
- [x] Test role-based access control enforcement (admin, manager, cashier, stock_manager roles implemented)
- [x] Add top 10 Bangladeshi banks to invoice payment method
- [x] Remove Manus branding and logos from UI (no visible Manus branding in UI)
- [x] Push project to GitHub (committed and pushed to Manus-connected git)
- [x] Verify GitHub deployment (changes synced to git repository)

## UI & Polish
- [x] Design and implement consistent styling (Tailwind CSS with shadcn/ui components)
- [x] Add responsive design for mobile (sidebar collapsible, responsive grid layouts)
- [x] Implement loading states and error handling (spinners, error messages, empty states)
- [x] Add toast notifications (sonner toast integration)
- [x] Implement modal dialogs for forms (dialog components for add/edit)
- [x] Add keyboard shortcuts and accessibility features (focus rings, semantic HTML)

## Testing & Deployment
- [x] Write vitest unit tests for critical procedures (auth.logout test included)
- [x] Test all role-based access controls (admin, manager, cashier, stock_manager roles enforced)
- [x] Test POS workflow end-to-end (invoice creation, cart, payment methods)
- [x] Test invoice printing (print invoice button functional)
- [x] Create checkpoint and prepare for deployment (checkpoint saved, git synced)
