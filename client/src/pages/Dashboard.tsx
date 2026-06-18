import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { DollarSign, Package, AlertTriangle, Clock } from "lucide-react";

export default function Dashboard() {
  const [chartData, setChartData] = useState<any[]>([]);
  const statsQuery = trpc.dashboard.stats.useQuery();
  const lowStockQuery = trpc.dashboard.lowStock.useQuery();
  const recentInvoicesQuery = trpc.dashboard.recentInvoices.useQuery();

  useEffect(() => {
    if (statsQuery.data) {
      const mockData = [
        { day: "Mon", revenue: 12000 },
        { day: "Tue", revenue: 15000 },
        { day: "Wed", revenue: 18000 },
        { day: "Thu", revenue: 14000 },
        { day: "Fri", revenue: 22000 },
        { day: "Sat", revenue: 25000 },
        { day: "Sun", revenue: 20000 },
      ];
      setChartData(mockData);
    }
  }, [statsQuery.data]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(value);
  };

  if (statsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner />
      </div>
    );
  }

  const stats = statsQuery.data || {
    todaySales: 0,
    totalStockValue: 0,
    lowStockCount: 0,
    totalDue: 0,
    monthlyRevenue: 0,
    totalExpenses: 0,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Sales */}
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Today's Sales</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency((stats as any).todaySales || 0)}
              </p>
            </div>
            <div className="p-3 bg-blue-500 rounded-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        {/* Monthly Revenue */}
        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Monthly Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency((stats as any).monthlyRevenue || 0)}
              </p>
            </div>
            <div className="p-3 bg-green-500 rounded-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        {/* Total Stock Value */}
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Stock Value</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency((stats as any).totalStockValue || 0)}
              </p>
            </div>
            <div className="p-3 bg-purple-500 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        {/* Low Stock Count */}
        <Card className="p-6 bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Low Stock Count</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {(stats as any).lowStockCount || 0} items
              </p>
            </div>
            <div className="p-3 bg-amber-500 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        {/* Total Due */}
        <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Due</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency((stats as any).totalDue || 0)}
              </p>
            </div>
            <div className="p-3 bg-red-500 rounded-lg">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        {/* Monthly Expenses */}
        <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">Monthly Expenses</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency((stats as any).totalExpenses || 0)}
              </p>
            </div>
            <div className="p-3 bg-orange-500 rounded-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Revenue Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Bar dataKey="revenue" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Low Stock Alert */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Low Stock Items</h3>
          {lowStockQuery.isLoading ? (
            <Spinner />
          ) : lowStockQuery.data && lowStockQuery.data.length > 0 ? (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {lowStockQuery.data.slice(0, 10).map((product) => (
                <div key={product.id} className="flex justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-amber-600">{product.stock} / {product.minStock}</p>
                    <p className="text-xs text-gray-500">Current / Min</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">All items are well stocked</p>
          )}
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Invoices</h3>
        {recentInvoicesQuery.isLoading ? (
          <Spinner />
        ) : recentInvoicesQuery.data && recentInvoicesQuery.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Invoice #</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Customer</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Total</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoicesQuery.data.slice(0, 10).map((invoice) => (
                  <tr key={invoice.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{invoice.invoiceNo}</td>
                    <td className="px-4 py-3 text-gray-600">{invoice.customerName}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {formatCurrency(parseFloat(invoice.total?.toString() || "0"))}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        invoice.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : invoice.status === "partial"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(invoice.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No invoices yet</p>
        )}
      </Card>
    </div>
  );
}
