import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function Purchases() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    supplier: "",
    invoiceRef: "",
    sku: "",
    productName: "",
    quantity: 0,
    costPrice: 0,
    paid: 0,
  });

  const purchasesQuery = trpc.purchases.list.useQuery();
  const createPurchaseMutation = trpc.purchases.create.useMutation();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const handleAddPurchase = async () => {
    if (!formData.supplier.trim() || !formData.sku.trim()) {
      toast.error("Supplier and SKU are required");
      return;
    }

    try {
      await createPurchaseMutation.mutateAsync({
        supplier: formData.supplier,
        invoiceRef: formData.invoiceRef || undefined,
        sku: formData.sku,
        productName: formData.productName,
        quantity: formData.quantity,
        costPrice: formData.costPrice,
        paid: formData.paid,
      });

      toast.success("Purchase recorded successfully");
      setFormData({ supplier: "", invoiceRef: "", sku: "", productName: "", quantity: 0, costPrice: 0, paid: 0 });
      setShowAddForm(false);
      await purchasesQuery.refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to record purchase");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Purchases</h1>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Record Purchase
        </Button>
      </div>

      {showAddForm && (
        <Card className="p-6 bg-blue-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Record New Purchase</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Supplier"
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            />
            <Input
              placeholder="Invoice Reference"
              value={formData.invoiceRef}
              onChange={(e) => setFormData({ ...formData, invoiceRef: e.target.value })}
            />
            <Input
              placeholder="SKU"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            />
            <Input
              placeholder="Product Name"
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Quantity"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
            />
            <Input
              type="number"
              placeholder="Cost Price"
              value={formData.costPrice}
              onChange={(e) => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })}
            />
            <Input
              type="number"
              placeholder="Amount Paid"
              value={formData.paid}
              onChange={(e) => setFormData({ ...formData, paid: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              onClick={handleAddPurchase}
              disabled={createPurchaseMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {createPurchaseMutation.isPending ? "Saving..." : "Save Purchase"}
            </Button>
            <Button onClick={() => setShowAddForm(false)} variant="outline">
              Cancel
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-6">
        {purchasesQuery.isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : purchasesQuery.data && purchasesQuery.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Supplier</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Product</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Qty</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Cost Price</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Total</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Paid</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Due</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody>
                {purchasesQuery.data.map((purchase) => (
                  <tr key={purchase.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{purchase.supplier}</td>
                    <td className="px-4 py-3 text-gray-600">{purchase.productName}</td>
                    <td className="px-4 py-3 text-gray-600">{purchase.quantity}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatCurrency(parseFloat(purchase.costPrice?.toString() || "0"))}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {formatCurrency(parseFloat(purchase.totalCost?.toString() || "0"))}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatCurrency(parseFloat(purchase.paid?.toString() || "0"))}
                    </td>
                    <td className="px-4 py-3 text-red-600 font-semibold">
                      {formatCurrency(parseFloat(purchase.due?.toString() || "0"))}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        purchase.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : purchase.status === "partial"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No purchases recorded</p>
        )}
      </Card>
    </div>
  );
}
