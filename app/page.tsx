"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaymentSlipForm } from "@/components/payment-slip-form";
import { SlipHistory } from "@/components/slip-history";
import { PaymentSlip } from "@/lib/db";

export default function Page() {
  const [selectedSlip, setSelectedSlip] = useState<PaymentSlip | undefined>();
  const [activeTab, setActiveTab] = useState("create");

  const handleSlipSaved = () => {
    setActiveTab("history");
    setSelectedSlip(undefined);
  };

  const handleEdit = (slip: PaymentSlip) => {
    setSelectedSlip(slip);
    setActiveTab("create");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Payment Slip Generator</h1>
          <p className="text-gray-600">
            Create, manage, and export professional payment slips with ease
          </p>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="create">
              {selectedSlip ? "Edit Slip" : "Create New Slip"}
            </TabsTrigger>
            <TabsTrigger value="history">Slip History</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="mt-8">
            <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
              <PaymentSlipForm onSlipSaved={handleSlipSaved} initialData={selectedSlip} />
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-8">
            <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
              <SlipHistory onEdit={handleEdit} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
