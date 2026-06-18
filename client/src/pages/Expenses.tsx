import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function Expenses() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    description: "",
    amount: 0,
  });

  const expensesQuery = trpc.expenses.list.useQuery();
  const createExpenseMutation = trpc.expenses.create.useMutation();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const handleAddExpense = async () => {
    if (!formData.category.trim() || formData.amount <= 0) {
      toast.error("Category and amount are required");
      return;
    }

    try {
      await createExpenseMutation.mutateAsync({
        category: formData.category,
        description: formData.description || undefined,
        amount: formData.amount,
      });

      toast.success("Expense recorded successfully");
      setFormData({ category: "", description: "", amount: 0 });
      setShowAddForm(false);
      await expensesQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to record expense");
    }
  };

  const totalExpenses = expensesQuery.data?.reduce(
    (sum, exp) => sum + parseFloat(exp.amount?.toString() || "0"),
    0
  ) || 0;

  const expensesByCategory = expensesQuery.data?.reduce(
    (acc: Record<string, number>, exp) => {
      const cat = exp.category || "Other";
      acc[cat] = (acc[cat] || 0) + parseFloat(exp.amount?.toString() || "0");
      return acc;
    },
    {}
  ) || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Expense
        </Button>
      </div>

      {showAddForm && (
        <Card className="p-6 bg-blue-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Record New Expense</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
            />
            <Input
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="col-span-2"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              onClick={handleAddExpense}
              disabled={createExpenseMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {createExpenseMutation.isPending ? "Saving..." : "Save Expense"}
            </Button>
            <Button onClick={() => setShowAddForm(false)} variant="outline">
              Cancel
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <p className="text-sm text-gray-600 font-medium">Total Expenses</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totalExpenses)}</p>
        </Card>

        {Object.entries(expensesByCategory).map(([category, amount]) => (
          <Card key={category} className="p-6">
            <p className="text-sm text-gray-600 font-medium">{category}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {formatCurrency(amount as number)}
            </p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        {expensesQuery.isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : expensesQuery.data && expensesQuery.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Category</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Description</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Amount</th>
                </tr>
              </thead>
              <tbody>
                {expensesQuery.data.map((expense) => (
                  <tr key={expense.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(expense.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{expense.category}</td>
                    <td className="px-4 py-3 text-gray-600">{expense.description || "-"}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {formatCurrency(parseFloat(expense.amount?.toString() || "0"))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No expenses recorded</p>
        )}
      </Card>
    </div>
  );
}
