import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { ArrowUp, ArrowDown } from "lucide-react";

export default function StockMovements() {
  const stockMovementsQuery = trpc.stockMovements.list.useQuery();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Stock Movement Log</h1>

      <Card className="p-6">
        {stockMovementsQuery.isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : stockMovementsQuery.data && stockMovementsQuery.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">SKU</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Quantity</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Reason</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900">Created By</th>
                </tr>
              </thead>
              <tbody>
                {stockMovementsQuery.data.map((movement) => (
                  <tr key={movement.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(movement.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                        movement.type === "IN"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {movement.type === "IN" ? (
                          <ArrowUp className="w-3 h-3" />
                        ) : (
                          <ArrowDown className="w-3 h-3" />
                        )}
                        {movement.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{movement.sku}</td>
                    <td className="px-4 py-3 text-gray-600">{movement.quantity}</td>
                    <td className="px-4 py-3 text-gray-600">{movement.reason}</td>
                    <td className="px-4 py-3 text-gray-600">{movement.createdBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No stock movements recorded</p>
        )}
      </Card>
    </div>
  );
}
