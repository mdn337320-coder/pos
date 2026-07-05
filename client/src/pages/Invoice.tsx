import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Printer } from "lucide-react";
import { toast } from "sonner";

interface CartItem {
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  lineTotal: number;
}

export default function Invoice() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"percent" | "flat">("flat");
  const [taxRate, setTaxRate] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paid, setPaid] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [showProductSearch, setShowProductSearch] = useState(false);

  const productsQuery = trpc.products.list.useQuery();
  const createInvoiceMutation = trpc.invoices.create.useMutation();

  const filteredProducts = productsQuery.data?.filter(
    (p) =>
      p.name.toLowerCase().includes(searchInput.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchInput.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(searchInput.toLowerCase())
  ) || [];

  const subtotal = cart.reduce((sum, item) => sum + item.lineTotal, 0);
  const discountAmount = discountType === "percent" ? (subtotal * discount) / 100 : discount;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const total = taxableAmount + taxAmount;
  const change = paid - total;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const addToCart = (product: any) => {
    const existingItem = cart.find((item) => item.sku === product.sku);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.sku === product.sku
            ? {
                ...item,
                quantity: item.quantity + 1,
                lineTotal: (item.quantity + 1) * item.unitPrice,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          sku: product.sku,
          productName: product.name,
          quantity: 1,
          unitPrice: parseFloat(product.sellingPrice?.toString() || "0"),
          discount: 0,
          lineTotal: parseFloat(product.sellingPrice?.toString() || "0"),
        },
      ]);
    }

    setSearchInput("");
    setShowProductSearch(false);
    toast.success(`${product.name} added to cart`);
  };

  const removeFromCart = (sku: string) => {
    setCart(cart.filter((item) => item.sku !== sku));
  };

  const updateQuantity = (sku: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(sku);
      return;
    }

    setCart(
      cart.map((item) =>
        item.sku === sku
          ? {
              ...item,
              quantity,
              lineTotal: quantity * item.unitPrice - item.discount,
            }
          : item
      )
    );
  };

  const handleSaveInvoice = async () => {
    if (!customerName.trim()) {
      toast.error("Customer name is required");
      return;
    }

    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    try {
      await createInvoiceMutation.mutateAsync({
        customerName,
        customerPhone,
        customerAddress,
        subtotal,
        discount: discountAmount,
        discountType,
        tax: taxAmount,
        taxRate,
        total,
        paid,
        due: Math.max(0, total - paid),
        paymentMethod,
        items: cart,
      });

      toast.success("Invoice saved successfully");
      resetForm();
    } catch (error: any) {
      toast.error(error.message || "Failed to save invoice");
    }
  };

  const resetForm = () => {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setDiscount(0);
    setTaxRate(0);
    setPaid(0);
    setPaymentMethod("Cash");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Create Invoice</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Invoice Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Information */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill To</h3>
            <div className="grid grid-cols-2 gap-4">
              <Input
                placeholder="Customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <Input
                placeholder="Phone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
              <Input
                placeholder="Address"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="col-span-2"
              />
            </div>
          </Card>

          {/* Product Search */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Products</h3>
            <div className="relative">
              <Input
                placeholder="Search product by name, SKU, or barcode..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowProductSearch(true);
                }}
                onFocus={() => setShowProductSearch(true)}
              />

              {showProductSearch && searchInput && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => addToCart(product)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 border-b last:border-b-0"
                      >
                        <div className="font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-600">
                          SKU: {product.sku} • Stock: {product.stock} • Price:{" "}
                          {formatCurrency(parseFloat(product.sellingPrice?.toString() || "0"))}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-2 text-gray-500">No products found</div>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Cart Items */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cart</h3>
            {cart.length > 0 ? (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.productName}</p>
                      <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.sku, parseInt(e.target.value) || 1)}
                        className="w-16 px-2 py-1 border rounded text-center"
                      />
                      <span className="w-24 text-right font-semibold text-gray-900">
                        {formatCurrency(item.lineTotal)}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.sku)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Cart is empty</p>
            )}
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="p-6 sticky top-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>

            <div className="space-y-3 text-sm mb-4 pb-4 border-b">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Discount</span>
                <div className="flex gap-1">
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as "percent" | "flat")}
                    className="border rounded px-2 py-1 text-xs"
                  >
                    <option value="percent">%</option>
                    <option value="flat">৳</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    className="w-16 px-2 py-1 border rounded text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Discount Amount</span>
                <span className="font-semibold text-gray-900">{formatCurrency(discountAmount)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">VAT (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={taxRate}
                  onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                  className="w-16 px-2 py-1 border rounded text-xs"
                />
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">VAT Amount</span>
                <span className="font-semibold text-gray-900">{formatCurrency(taxAmount)}</span>
              </div>
            </div>

            <div className="flex justify-between font-bold text-lg mb-4 pb-4 border-b">
              <span>GRAND TOTAL</span>
              <span className="text-blue-600">{formatCurrency(total)}</span>
            </div>

            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs text-gray-600">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 mt-1 text-sm"
                >
                  <optgroup label="Mobile Payment">
                    <option>bKash</option>
                    <option>Nagad</option>
                    <option>Rocket</option>
                  </optgroup>
                  <optgroup label="Cash & Card">
                    <option>Cash</option>
                    <option>Card</option>
                  </optgroup>
                  <optgroup label="Top 10 Bangladeshi Banks">
                    <option>Dhaka Bank</option>
                    <option>Dutch-Bangla Bank</option>
                    <option>Eastern Bank Limited</option>
                    <option>Islami Bank Bangladesh</option>
                    <option>Jamuna Bank</option>
                    <option>Mercantile Bank</option>
                    <option>Mutual Trust Bank</option>
                    <option>Prime Bank</option>
                    <option>Southeast Bank</option>
                    <option>Standard Chartered Bank</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Received</label>
                <input
                  type="number"
                  min="0"
                  value={paid}
                  onChange={(e) => setPaid(parseFloat(e.target.value) || 0)}
                  className="w-full border rounded-lg px-3 py-2 mt-1 text-sm"
                />
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Change</span>
                <span className={`font-semibold ${change >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {formatCurrency(change)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                onClick={handleSaveInvoice}
                disabled={createInvoiceMutation.isPending || cart.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {createInvoiceMutation.isPending ? (
                  <>
                    <Spinner className="w-4 h-4 mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Save Invoice
                  </>
                )}
              </Button>

              <Button
                onClick={resetForm}
                variant="outline"
                className="w-full"
              >
                Reset
              </Button>

              <Button
                variant="outline"
                className="w-full"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print Invoice
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
