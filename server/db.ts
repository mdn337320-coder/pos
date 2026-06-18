import { eq, desc, and, gte, lte, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  products,
  customers,
  invoices,
  invoiceItems,
  purchases,
  expenses,
  stockMovements,
  settings,
  workers,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ========== PRODUCTS ==========
export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(eq(products.status, "active"));
}

export async function getProductBySku(sku: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(products)
    .where(eq(products.sku, sku))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getProductByBarcode(barcode: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(products)
    .where(eq(products.barcode, barcode))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createProduct(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProductStock(productId: number, newStock: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(products)
    .set({ stock: newStock })
    .where(eq(products.id, productId));
}

// ========== INVOICES ==========
export async function getNextInvoiceNumber() {
  const db = await getDb();
  if (!db) return "1001";
  const result = await db
    .select()
    .from(settings)
    .where(eq(settings.key, "nextInvoiceNumber"))
    .limit(1);
  return result.length > 0 ? result[0].value : "1001";
}

export async function updateNextInvoiceNumber(nextNum: string) {
  const db = await getDb();
  if (!db) return;
  const existing = await db
    .select()
    .from(settings)
    .where(eq(settings.key, "nextInvoiceNumber"))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(settings)
      .set({ value: nextNum })
      .where(eq(settings.key, "nextInvoiceNumber"));
  } else {
    await db
      .insert(settings)
      .values({ key: "nextInvoiceNumber", value: nextNum });
  }
}

export async function createInvoice(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(invoices).values(data);
  return result;
}

export async function createInvoiceItem(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(invoiceItems).values(data);
}

export async function getInvoices() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
}

export async function getInvoiceById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(invoices)
    .where(eq(invoices.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getInvoiceItems(invoiceId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(invoiceItems)
    .where(eq(invoiceItems.invoiceId, invoiceId));
}

// ========== CUSTOMERS ==========
export async function getCustomers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customers).orderBy(desc(customers.createdAt));
}

export async function getCustomerByPhone(phone: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(customers)
    .where(eq(customers.phone, phone))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createCustomer(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(customers).values(data);
  return result;
}

export async function updateCustomer(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customers).set(data).where(eq(customers.id, id));
}

// ========== PURCHASES ==========
export async function getPurchases() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(purchases)
    .orderBy(desc(purchases.createdAt));
}

export async function createPurchase(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(purchases).values(data);
  return result;
}

// ========== EXPENSES ==========
export async function getExpenses() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(expenses)
    .orderBy(desc(expenses.createdAt));
}

export async function createExpense(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(expenses).values(data);
  return result;
}

// ========== STOCK MOVEMENTS ==========
export async function getStockMovements() {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(stockMovements)
    .orderBy(desc(stockMovements.createdAt));
}

export async function createStockMovement(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(stockMovements).values(data);
}

// ========== SETTINGS ==========
export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);
  return result.length > 0 ? result[0].value : null;
}

export async function getAllSettings() {
  const db = await getDb();
  if (!db) return {};
  const rows = await db.select().from(settings);
  const result: Record<string, string | null> = {};
  rows.forEach((row) => {
    result[row.key] = row.value;
  });
  return result;
}

export async function updateSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db
    .select()
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(settings)
      .set({ value })
      .where(eq(settings.key, key));
  } else {
    await db.insert(settings).values({ key, value });
  }
}

// ========== WORKERS ==========
export async function getWorkers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(workers).orderBy(desc(workers.createdAt));
}

export async function createWorker(name: string, email: string, role: "admin" | "manager" | "cashier" | "stock_manager") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(workers).values({ name, email, role, isActive: true });
}

// ========== DASHBOARD STATS ==========
export async function getDashboardStats(startOfDay: Date, endOfDay: Date) {
  const db = await getDb();
  if (!db) return null;

  // Today's sales
  const todaySalesResult = await db
    .select()
    .from(invoices)
    .where(
      and(
        gte(invoices.createdAt, startOfDay),
        lte(invoices.createdAt, endOfDay)
      )
    );

  const todaySales = todaySalesResult.reduce(
    (sum, inv) => sum + parseFloat(inv.total?.toString() || "0"),
    0
  );

  // Total stock value
  const allProducts = await db.select().from(products);
  const totalStockValue = allProducts.reduce(
    (sum, p) =>
      sum +
      (p.stock || 0) * parseFloat(p.purchasePrice?.toString() || "0"),
    0
  );

  // Low stock count
  const lowStockProducts = allProducts.filter(
    (p) => (p.stock || 0) <= (p.minStock || 0)
  );
  const lowStockCount = lowStockProducts.length;

  // Total due
  const totalDueResult = await db.select().from(invoices);
  const totalDue = totalDueResult.reduce(
    (sum, inv) => sum + parseFloat(inv.due?.toString() || "0"),
    0
  );

  return {
    todaySales,
    totalStockValue,
    lowStockCount,
    totalDue,
  };
}

export async function getMonthlyStats(year: number, month: number) {
  const db = await getDb();
  if (!db) return null;

  const startOfMonth = new Date(year, month, 1);
  const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59);

  // Monthly revenue
  const monthlyInvoices = await db
    .select()
    .from(invoices)
    .where(
      and(
        gte(invoices.createdAt, startOfMonth),
        lte(invoices.createdAt, endOfMonth)
      )
    );

  const monthlyRevenue = monthlyInvoices.reduce(
    (sum, inv) => sum + parseFloat(inv.total?.toString() || "0"),
    0
  );

  // Monthly expenses
  const monthlyExpenses = await db
    .select()
    .from(expenses)
    .where(
      and(
        gte(expenses.createdAt, startOfMonth),
        lte(expenses.createdAt, endOfMonth)
      )
    );

  const totalExpenses = monthlyExpenses.reduce(
    (sum, exp) => sum + parseFloat(exp.amount?.toString() || "0"),
    0
  );

  return {
    monthlyRevenue,
    totalExpenses,
  };
}

export async function getPLReport(fromDate: Date, toDate: Date) {
  const db = await getDb();
  if (!db) return null;

  // Revenue
  const invoiceData = await db
    .select()
    .from(invoices)
    .where(
      and(gte(invoices.createdAt, fromDate), lte(invoices.createdAt, toDate))
    );

  const revenue = invoiceData.reduce(
    (sum, inv) => sum + parseFloat(inv.total?.toString() || "0"),
    0
  );

  const totalDue = invoiceData.reduce(
    (sum, inv) => sum + parseFloat(inv.due?.toString() || "0"),
    0
  );

  // COGS
  const purchaseData = await db
    .select()
    .from(purchases)
    .where(
      and(
        gte(purchases.createdAt, fromDate),
        lte(purchases.createdAt, toDate)
      )
    );

  const cogs = purchaseData.reduce(
    (sum, p) => sum + parseFloat(p.totalCost?.toString() || "0"),
    0
  );

  // Expenses
  const expenseData = await db
    .select()
    .from(expenses)
    .where(
      and(gte(expenses.createdAt, fromDate), lte(expenses.createdAt, toDate))
    );

  const totalExpenses = expenseData.reduce(
    (sum, exp) => sum + parseFloat(exp.amount?.toString() || "0"),
    0
  );

  const expenseByCategory: Record<string, number> = {};
  expenseData.forEach((exp) => {
    const cat = exp.category || "Other";
    expenseByCategory[cat] =
      (expenseByCategory[cat] || 0) + parseFloat(exp.amount?.toString() || "0");
  });

  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - totalExpenses;

  return {
    revenue,
    cogs,
    grossProfit,
    totalExpenses,
    netProfit,
    totalDue,
    expenseByCategory,
  };
}
