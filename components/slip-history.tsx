"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Edit2, Download } from "lucide-react";
import { PaymentSlip, getAllPaymentSlips, deletePaymentSlip } from "@/lib/db";
import { generatePaymentSlipPDFWithLibrary } from "@/lib/pdf-export";

interface SlipHistoryProps {
  onEdit?: (slip: PaymentSlip) => void;
}

export function SlipHistory({ onEdit }: SlipHistoryProps) {
  const [slips, setSlips] = useState<PaymentSlip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSlips();
  }, []);

  const loadSlips = async () => {
    setIsLoading(true);
    try {
      const allSlips = await getAllPaymentSlips();
      setSlips(allSlips);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this payment slip?")) {
      await deletePaymentSlip(id);
      await loadSlips();
    }
  };

  const handleExport = async (slip: PaymentSlip) => {
    await generatePaymentSlipPDFWithLibrary(slip);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Loading payment slips...</p>
      </div>
    );
  }

  if (slips.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <p className="text-gray-500 mb-4">No payment slips created yet</p>
            <p className="text-sm text-gray-400">Create your first payment slip to get started</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Payment Slip History</h2>
      <div className="grid gap-4">
        {slips.map((slip) => (
          <Card key={slip.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{slip.employeeName}</CardTitle>
                  <p className="text-sm text-gray-500">ID: {slip.employeeId}</p>
                </div>
                <Badge variant="outline" className="ml-2">
                  {new Date(slip.createdAt).toLocaleDateString()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500">Position</p>
                  <p className="font-medium">{slip.jobTitle}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Department</p>
                  <p className="font-medium">{slip.department}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Period</p>
                  <p className="font-medium text-sm">
                    {new Date(slip.payPeriodStart).toLocaleDateString()} -{" "}
                    {new Date(slip.payPeriodEnd).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Gross Pay</p>
                  <p className="font-medium text-blue-600">
                    {slip.currency === "USD" ? "$" : "₦"}
                    {slip.grossPay.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500">Net Pay</p>
                    <p className="text-2xl font-bold text-green-600">
                      {slip.currency === "USD" ? "$" : "₦"}
                      {slip.netPay.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Last Updated</p>
                    <p className="text-sm font-medium">
                      {new Date(slip.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit?.(slip)}
                  className="flex-1"
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExport(slip)}
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(slip.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
