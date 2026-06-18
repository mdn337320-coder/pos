import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export default function Reports() {
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split("T")[0]);
  const [toDate, setToDate] = useState(new Date().toISOString().split("T")[0]);

  const reportQuery = trpc.reports.plReport.useQuery({
    fromDate,
    toDate,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const report = reportQuery.data;
  const expenseCategoryData = report
    ? Object.entries(report.expenseByCategory || {}).map(([name, value]) => ({
        name,
        value: value as number,
      }))
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Profit & Loss Report</h1>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date Range</h3>
        <div className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">Generate Report</Button>
        </div>
      </Card>

      {reportQuery.isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : report ? (
        <>
          {/* P&L Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <p className="text-sm text-gray-600 font-medium">Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(report.revenue || 0)}
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
              <p className="text-sm text-gray-600 font-medium">COGS</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(report.cogs || 0)}
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <p className="text-sm text-gray-600 font-medium">Gross Profit</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(report.grossProfit || 0)}
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
              <p className="text-sm text-gray-600 font-medium">Expenses</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {formatCurrency(report.totalExpenses || 0)}
              </p>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <p className="text-sm text-gray-600 font-medium">Net Profit</p>
              <p className={`text-2xl font-bold mt-2 ${
                (report.netProfit || 0) >= 0 ? "text-green-600" : "text-red-600"
              }`}>
                {formatCurrency(report.netProfit || 0)}
              </p>
            </Card>
          </div>

          {/* Detailed P&L Table */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Profit & Loss Statement</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b">
                <span className="font-semibold text-gray-900">Revenue</span>
                <span className="font-semibold text-gray-900">{formatCurrency(report.revenue || 0)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Cost of Goods Sold</span>
                <span className="text-gray-600">{formatCurrency(report.cogs || 0)}</span>
              </div>
              <div className="flex justify-between py-2 border-b font-semibold">
                <span className="text-gray-900">Gross Profit</span>
                <span className="text-gray-900">{formatCurrency(report.grossProfit || 0)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Operating Expenses</span>
                <span className="text-gray-600">{formatCurrency(report.totalExpenses || 0)}</span>
              </div>
              <div className="flex justify-between py-2 border-t-2 border-b-2 font-bold text-lg">
                <span className="text-gray-900">Net Profit</span>
                <span className={`${
                  (report.netProfit || 0) >= 0 ? "text-green-600" : "text-red-600"
                }`}>
                  {formatCurrency(report.netProfit || 0)}
                </span>
              </div>
            </div>
          </Card>

          {/* Expense Breakdown */}
          {expenseCategoryData.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Expense Breakdown by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expenseCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Outstanding Dues */}
          <Card className="p-6 bg-amber-50 border-amber-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Outstanding Dues</h3>
            <p className="text-2xl font-bold text-amber-600">
              {formatCurrency(report.totalDue || 0)}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Amount pending from customers for invoices issued during this period
            </p>
          </Card>
        </>
      ) : null}
    </div>
  );
}
