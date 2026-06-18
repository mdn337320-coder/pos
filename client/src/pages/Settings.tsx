import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Settings() {
  const [settings, setSettings] = useState({
    shopName: "",
    shopAddress: "",
    shopPhone: "",
    vatRegistration: "",
    defaultTaxRate: "0",
    currencySymbol: "৳",
    invoiceNumberPrefix: "INV",
    thankYouMessage: "Thank you for your business!",
  });

  const [isLoading, setIsLoading] = useState(true);
  const settingsQuery = trpc.settings.getAll.useQuery();
  const updateSettingsMutation = trpc.settings.update.useMutation();

  useEffect(() => {
    if (settingsQuery.data) {
      setSettings({
        shopName: settingsQuery.data.shopName || "",
        shopAddress: settingsQuery.data.shopAddress || "",
        shopPhone: settingsQuery.data.shopPhone || "",
        vatRegistration: settingsQuery.data.vatRegistration || "",
        defaultTaxRate: settingsQuery.data.defaultTaxRate || "0",
        currencySymbol: settingsQuery.data.currencySymbol || "৳",
        invoiceNumberPrefix: settingsQuery.data.invoiceNumberPrefix || "INV",
        thankYouMessage: settingsQuery.data.thankYouMessage || "Thank you for your business!",
      });
      setIsLoading(false);
    }
  }, [settingsQuery.data]);

  const handleSave = async () => {
    try {
      await updateSettingsMutation.mutateAsync(settings);
      toast.success("Settings saved successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to save settings");
    }
  };

  if (isLoading || settingsQuery.isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Shop Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Shop Information */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Shop Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shop Name</label>
              <Input
                value={settings.shopName}
                onChange={(e) => setSettings({ ...settings, shopName: e.target.value })}
                placeholder="Your Shop Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <Input
                value={settings.shopAddress}
                onChange={(e) => setSettings({ ...settings, shopAddress: e.target.value })}
                placeholder="Shop Address"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <Input
                value={settings.shopPhone}
                onChange={(e) => setSettings({ ...settings, shopPhone: e.target.value })}
                placeholder="Phone Number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">VAT Registration</label>
              <Input
                value={settings.vatRegistration}
                onChange={(e) => setSettings({ ...settings, vatRegistration: e.target.value })}
                placeholder="VAT Registration Number"
              />
            </div>
          </div>
        </Card>

        {/* Invoice & Tax Settings */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Invoice & Tax Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Tax Rate (%)</label>
              <Input
                type="number"
                min="0"
                max="100"
                value={settings.defaultTaxRate}
                onChange={(e) => setSettings({ ...settings, defaultTaxRate: e.target.value })}
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency Symbol</label>
              <Input
                value={settings.currencySymbol}
                onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
                placeholder="৳"
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number Prefix</label>
              <Input
                value={settings.invoiceNumberPrefix}
                onChange={(e) => setSettings({ ...settings, invoiceNumberPrefix: e.target.value })}
                placeholder="INV"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Thank You Message */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Thank-You Message</h3>
        <p className="text-sm text-gray-600 mb-2">This message will appear on printed invoices</p>
        <textarea
          value={settings.thankYouMessage}
          onChange={(e) => setSettings({ ...settings, thankYouMessage: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
          placeholder="Thank you for your business!"
        />
      </Card>

      {/* Save Button */}
      <div className="flex gap-2">
        <Button
          onClick={handleSave}
          disabled={updateSettingsMutation.isPending}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
