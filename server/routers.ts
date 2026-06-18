import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";

// Role-based access control
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

const managerProcedure = protectedProcedure.use(({ ctx, next }) => {
  const allowedRoles = ["admin", "manager"];
  if (!allowedRoles.includes(ctx.user.role)) {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

const cashierProcedure = protectedProcedure.use(({ ctx, next }) => {
  const allowedRoles = ["admin", "manager", "cashier"];
  if (!allowedRoles.includes(ctx.user.role)) {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

const stockManagerProcedure = protectedProcedure.use(({ ctx, next }) => {
  const allowedRoles = ["admin", "manager", "stock_manager"];
  if (!allowedRoles.includes(ctx.user.role)) {
    throw new TRPCError({ code: "FORBIDDEN" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ========== PRODUCTS ==========
  products: router({
    list: protectedProcedure.query(async () => {
      return await db.getProducts();
    }),

    getByBarcode: protectedProcedure
      .input(z.object({ barcode: z.string() }))
      .query(async ({ input }) => {
        const product = await db.getProductByBarcode(input.barcode);
        if (!product) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Product not found",
          });
        }
        return product;
      }),

    getBySku: protectedProcedure
      .input(z.object({ sku: z.string() }))
      .query(async ({ input }) => {
        const product = await db.getProductBySku(input.sku);
        if (!product) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Product not found",
          });
        }
        return product;
      }),

    create: managerProcedure
      .input(
        z.object({
          sku: z.string(),
          name: z.string(),
          barcode: z.string().optional(),
          category: z.string().optional(),
          subcategory: z.string().optional(),
          brand: z.string().optional(),
          purchasePrice: z.number(),
          sellingPrice: z.number(),
          wholesalePrice: z.number().optional(),
          stock: z.number().default(0),
          minStock: z.number().default(5),
          supplier: z.string().optional(),
          imageUrl: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createProduct(input);
        return { success: true };
      }),

    updateStock: stockManagerProcedure
      .input(
        z.object({
          productId: z.number(),
          newStock: z.number(),
          reason: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.updateProductStock(input.productId, input.newStock);
        await db.createStockMovement({
          productId: input.productId,
          sku: "", // Will be filled from product
          type: input.newStock > 0 ? "IN" : "OUT",
          quantity: Math.abs(input.newStock),
          reason: input.reason,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
  }),

  // ========== INVOICES ==========
  invoices: router({
    list: protectedProcedure.query(async () => {
      return await db.getInvoices();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const invoice = await db.getInvoiceById(input.id);
        if (!invoice) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Invoice not found",
          });
        }
        const items = await db.getInvoiceItems(input.id);
        return { ...invoice, items };
      }),

    getItems: protectedProcedure
      .input(z.object({ invoiceId: z.number() }))
      .query(async ({ input }) => {
        return await db.getInvoiceItems(input.invoiceId);
      }),

    create: cashierProcedure
      .input(
        z.object({
          customerName: z.string(),
          customerPhone: z.string().optional(),
          customerAddress: z.string().optional(),
          subtotal: z.number(),
          discount: z.number().default(0),
          discountType: z.enum(["percent", "flat"]).default("flat"),
          tax: z.number().default(0),
          taxRate: z.number().default(0),
          total: z.number(),
          paid: z.number().default(0),
          due: z.number(),
          paymentMethod: z.string(),
          vatNo: z.string().optional(),
          items: z.array(
            z.object({
              sku: z.string(),
              productName: z.string(),
              quantity: z.number(),
              unitPrice: z.number(),
              discount: z.number().default(0),
              lineTotal: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const invoiceNo = (await db.getNextInvoiceNumber()) || "1001";
        const nextNum = (parseInt(invoiceNo) + 1).toString();
        await db.updateNextInvoiceNumber(nextNum);

        const invoiceData = {
          invoiceNo,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerAddress: input.customerAddress,
          subtotal: input.subtotal,
          discount: input.discount,
          discountType: input.discountType,
          tax: input.tax,
          taxRate: input.taxRate,
          total: input.total,
          paid: input.paid,
          due: input.due,
          paymentMethod: input.paymentMethod,
          status:
            input.paid >= input.total
              ? "paid"
              : input.paid > 0
                ? "partial"
                : "due",
          vatNo: input.vatNo,
          createdBy: ctx.user.id,
        };

        const result = await db.createInvoice(invoiceData);
        const invoiceId = (result as any).insertId || 0;

        for (const item of input.items) {
          await db.createInvoiceItem({
            invoiceId,
            sku: item.sku,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            lineTotal: item.lineTotal,
          });

          // Update stock
          const product = await db.getProductBySku(item.sku);
          if (product) {
            const newStock = (product.stock || 0) - item.quantity;
            await db.updateProductStock(product.id, newStock);
            await db.createStockMovement({
              productId: product.id,
              sku: item.sku,
              type: "OUT",
              quantity: item.quantity,
              reason: `Sale ${invoiceNo}` || "",
              createdBy: ctx.user.id,
            });
          }
        }

        return { invoiceNo, invoiceId };
      }),
  }),

  // ========== CUSTOMERS ==========
  customers: router({
    list: protectedProcedure.query(async () => {
      return await db.getCustomers();
    }),

    getByPhone: protectedProcedure
      .input(z.object({ phone: z.string() }))
      .query(async ({ input }) => {
        return await db.getCustomerByPhone(input.phone);
      }),

    create: protectedProcedure
      .input(
        z.object({
          phone: z.string().optional(),
          name: z.string(),
          email: z.string().optional(),
          address: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createCustomer(input);
        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          phone: z.string().optional(),
          name: z.string().optional(),
          email: z.string().optional(),
          address: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCustomer(id, data);
        return { success: true };
      }),
  }),

  // ========== PURCHASES ==========
  purchases: router({
    list: protectedProcedure.query(async () => {
      return await db.getPurchases();
    }),

    create: stockManagerProcedure
      .input(
        z.object({
          supplier: z.string(),
          invoiceRef: z.string().optional(),
          sku: z.string(),
          productName: z.string(),
          quantity: z.number(),
          costPrice: z.number(),
          paid: z.number().default(0),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const totalCost = input.quantity * input.costPrice;
        const due = totalCost - input.paid;

        const purchaseData = {
          supplier: input.supplier,
          invoiceRef: input.invoiceRef || "",
          sku: input.sku,
          productName: input.productName,
          quantity: input.quantity,
          costPrice: input.costPrice,
          totalCost,
          paid: input.paid,
          due,
          status:
            input.paid >= totalCost
              ? "paid"
              : input.paid > 0
                ? "partial"
                : "due",
          createdBy: ctx.user.id,
        };

        await db.createPurchase(purchaseData);

        // Update product stock
        const product = await db.getProductBySku(input.sku);
        if (product) {
          const newStock = (product.stock || 0) + input.quantity;
          await db.updateProductStock(product.id, newStock);
          await db.createStockMovement({
            productId: product.id,
            sku: input.sku,
            type: "IN",
            quantity: input.quantity,
            reason: `Purchase from ${input.supplier}` || "",
            createdBy: ctx.user.id,
          });
        }

        return { success: true };
      }),
  }),

  // ========== EXPENSES ==========
  expenses: router({
    list: protectedProcedure.query(async () => {
      return await db.getExpenses();
    }),

    create: managerProcedure
      .input(
        z.object({
          category: z.string(),
          description: z.string().optional(),
          amount: z.number(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.createExpense({
          category: input.category,
          description: input.description,
          amount: input.amount,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
  }),

  // ========== STOCK MOVEMENTS ==========
  stockMovements: router({
    list: protectedProcedure.query(async () => {
      return await db.getStockMovements();
    }),
  }),

  // ========== SETTINGS ==========
  settings: router({
    getAll: protectedProcedure.query(async () => {
      return await db.getAllSettings();
    }),

    update: adminProcedure
      .input(z.record(z.string(), z.string()))
      .mutation(async ({ input }) => {
        for (const [key, value] of Object.entries(input)) {
          await db.updateSetting(key, value);
        }
        return { success: true };
      }),
  }),

  // ========== WORKERS ==========
  workers: router({
    list: protectedProcedure.query(async () => {
      return await db.getWorkers();
    }),

    create: adminProcedure
      .input(z.object({ name: z.string(), email: z.string().email(), role: z.enum(["admin", "manager", "cashier", "stock_manager"]) }))
      .mutation(async ({ input }) => {
        await db.createWorker(input.name, input.email, input.role);
        return { success: true };
      }),
  }),

  // ========== DASHBOARD ==========
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        23,
        59,
        59
      );

      const dayStats = await db.getDashboardStats(startOfDay, endOfDay);
      const monthStats = await db.getMonthlyStats(now.getFullYear(), now.getMonth());

      return {
        todaySales: dayStats?.todaySales || 0,
        totalStockValue: dayStats?.totalStockValue || 0,
        lowStockCount: dayStats?.lowStockCount || 0,
        totalDue: dayStats?.totalDue || 0,
        monthlyRevenue: monthStats?.monthlyRevenue || 0,
        totalExpenses: monthStats?.totalExpenses || 0,
      };
    }),

    lowStock: protectedProcedure.query(async () => {
      const products = await db.getProducts();
      return products
        .filter((p) => (p.stock || 0) <= (p.minStock || 0))
        .slice(0, 10);
    }),

    recentInvoices: protectedProcedure.query(async () => {
      const invoices = await db.getInvoices();
      return invoices.slice(0, 10);
    }),
  }),

  // ========== REPORTS ==========
  reports: router({
    plReport: protectedProcedure
      .input(
        z.object({
          fromDate: z.string(),
          toDate: z.string(),
        })
      )
      .query(async ({ input }) => {
        const fromDate = new Date(input.fromDate);
        const toDate = new Date(input.toDate);
        return await db.getPLReport(fromDate, toDate);
      }),
  }),
});

export type AppRouter = typeof appRouter;
