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
- [ ] Implement add/edit product forms with image upload
- [x] Build product table with search and filtering
- [ ] Implement barcode scanner integration
- [ ] Add stock level management

## POS / Invoice
- [x] Build invoice creation screen with cart interface
- [ ] Implement barcode scanner for POS
- [ ] Add customer selection and creation
- [x] Implement VAT and discount calculations
- [x] Add payment method selection
- [ ] Implement invoice printing functionality
- [ ] Add Mushak 6.3 printing (Bangladesh tax form)

## Customers
- [ ] Build customer management page
- [ ] Implement customer list with search
- [ ] Add customer detail view with purchase history
- [ ] Implement due tracking and collection
- [ ] Add customer creation/edit forms

## Purchases
- [ ] Build purchase management page
- [ ] Implement purchase order creation
- [ ] Add supplier tracking
- [ ] Auto-update stock on purchase entry
- [ ] Track purchase cost and payment status

## Expenses
- [ ] Build expense tracking page
- [ ] Implement expense entry form with categories
- [ ] Add expense list with filtering by date and category
- [ ] Implement expense reporting

## Stock Movements
- [ ] Build stock movement log page
- [ ] Display all IN/OUT movements with reasons
- [ ] Show user who performed each movement
- [ ] Add filtering and search capabilities

## Reports
- [ ] Build P&L report page with date range selection
- [ ] Implement revenue calculation
- [ ] Implement COGS calculation
- [ ] Implement expense breakdown by category
- [ ] Add daily revenue chart
- [ ] Display gross profit and net profit

## Settings
- [ ] Build shop settings page
- [ ] Implement configurable fields (shop name, address, phone, VAT registration, currency, tax rate)
- [ ] Add invoice numbering configuration
- [ ] Add thank-you message customization
- [ ] Implement imgbb API key configuration

## User & Worker Management
- [ ] Build user management page (admin only)
- [ ] Implement add/deactivate user functionality
- [ ] Add role assignment (admin, manager, cashier, stock_manager)
- [ ] Build worker list management
- [ ] Implement worker add/remove functionality

## UI & Polish
- [ ] Design and implement consistent styling
- [ ] Add responsive design for mobile
- [ ] Implement loading states and error handling
- [ ] Add toast notifications
- [ ] Implement modal dialogs for forms
- [ ] Add keyboard shortcuts and accessibility features

## Testing & Deployment
- [ ] Write vitest unit tests for critical procedures
- [ ] Test all role-based access controls
- [ ] Test POS workflow end-to-end
- [ ] Test invoice printing
- [ ] Create checkpoint and prepare for deployment
