"use client";

import React from "react"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HelpCircle, Upload } from "lucide-react";
import { PaymentSlip, savePaymentSlip } from "@/lib/db";
import { generatePaymentSlipPDFWithLibrary } from "@/lib/pdf-export";

interface PaymentSlipFormProps {
  onSlipSaved?: (slip: PaymentSlip) => void;
  initialData?: PaymentSlip;
}

export function PaymentSlipForm({ onSlipSaved, initialData }: PaymentSlipFormProps) {
  const [formData, setFormData] = useState<Partial<PaymentSlip>>(
    initialData || {
      companyName: "",
      companyAddress: "",
      companyPhone: "",
      companyEmail: "",
      employeeName: "",
      employeeId: "",
      jobTitle: "",
      department: "",
      payPeriodStart: "",
      payPeriodEnd: "",
      basicSalary: 0,
      housingAllowance: 0,
      transportAllowance: 0,
      otherAllowance: 0,
      overtime: 0,
      tax: 0,
      pension: 0,
      insurance: 0,
      otherDeductions: 0,
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: "Bank Transfer",
      currency: "USD",
      companyLogo: undefined,
    }
  );

  const [logoPreview, setLogoPreview] = useState<string | undefined>(initialData?.companyLogo);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Auto-calculate gross pay
    const grossPay =
      (formData.basicSalary || 0) +
      (formData.housingAllowance || 0) +
      (formData.transportAllowance || 0) +
      (formData.otherAllowance || 0) +
      (formData.overtime || 0);

    // Auto-calculate net pay
    const netPay =
      grossPay -
      (formData.tax || 0) -
      (formData.pension || 0) -
      (formData.insurance || 0) -
      (formData.otherDeductions || 0);

    setFormData((prev) => ({
      ...prev,
      grossPay,
      netPay,
    }));
  }, [
    formData.basicSalary,
    formData.housingAllowance,
    formData.transportAllowance,
    formData.otherAllowance,
    formData.overtime,
    formData.tax,
    formData.pension,
    formData.insurance,
    formData.otherDeductions,
  ]);

  const handleInputChange = (field: keyof PaymentSlip, value: any) => {
    const numericFields = [
      "basicSalary",
      "housingAllowance",
      "transportAllowance",
      "otherAllowance",
      "overtime",
      "tax",
      "pension",
      "insurance",
      "otherDeductions",
    ];

    setFormData((prev) => ({
      ...prev,
      [field]: numericFields.includes(field) ? parseFloat(value) || 0 : value,
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setLogoPreview(base64);
        setFormData((prev) => ({
          ...prev,
          companyLogo: base64,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const slipToSave: PaymentSlip = {
        id: initialData?.id || `slip-${Date.now()}`,
        companyName: formData.companyName || "",
        companyAddress: formData.companyAddress || "",
        companyPhone: formData.companyPhone || "",
        companyEmail: formData.companyEmail || "",
        companyLogo: formData.companyLogo,
        employeeName: formData.employeeName || "",
        employeeId: formData.employeeId || "",
        jobTitle: formData.jobTitle || "",
        department: formData.department || "",
        payPeriodStart: formData.payPeriodStart || "",
        payPeriodEnd: formData.payPeriodEnd || "",
        basicSalary: formData.basicSalary || 0,
        housingAllowance: formData.housingAllowance || 0,
        transportAllowance: formData.transportAllowance || 0,
        otherAllowance: formData.otherAllowance || 0,
        overtime: formData.overtime || 0,
        grossPay: formData.grossPay || 0,
        tax: formData.tax || 0,
        pension: formData.pension || 0,
        insurance: formData.insurance || 0,
        otherDeductions: formData.otherDeductions || 0,
        netPay: formData.netPay || 0,
        paymentDate: formData.paymentDate || new Date().toISOString().split("T")[0],
        paymentMethod: formData.paymentMethod || "Bank Transfer",
        currency: (formData.currency as "USD" | "NGN") || "USD",
        createdAt: initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await savePaymentSlip(slipToSave);
      onSlipSaved?.(slipToSave);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async () => {
    if (!formData.employeeId || !formData.employeeName) {
      alert("Please fill in Employee Name and Employee ID before exporting.");
      return;
    }

    const slipToExport: PaymentSlip = {
      id: initialData?.id || `slip-${Date.now()}`,
      companyName: formData.companyName || "",
      companyAddress: formData.companyAddress || "",
      companyPhone: formData.companyPhone || "",
      companyEmail: formData.companyEmail || "",
      companyLogo: formData.companyLogo,
      employeeName: formData.employeeName || "",
      employeeId: formData.employeeId || "",
      jobTitle: formData.jobTitle || "",
      department: formData.department || "",
      payPeriodStart: formData.payPeriodStart || "",
      payPeriodEnd: formData.payPeriodEnd || "",
      basicSalary: formData.basicSalary || 0,
      housingAllowance: formData.housingAllowance || 0,
      transportAllowance: formData.transportAllowance || 0,
      otherAllowance: formData.otherAllowance || 0,
      overtime: formData.overtime || 0,
      grossPay: formData.grossPay || 0,
      tax: formData.tax || 0,
      pension: formData.pension || 0,
      insurance: formData.insurance || 0,
      otherDeductions: formData.otherDeductions || 0,
      netPay: formData.netPay || 0,
      paymentDate: formData.paymentDate || new Date().toISOString().split("T")[0],
      paymentMethod: formData.paymentMethod || "Bank Transfer",
      currency: (formData.currency as "USD" | "NGN") || "USD",
      createdAt: initialData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await generatePaymentSlipPDFWithLibrary(slipToExport);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Tabs defaultValue="company" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="employee">Employee</TabsTrigger>
          <TabsTrigger value="earnings">Earnings</TabsTrigger>
          <TabsTrigger value="deductions">Deductions</TabsTrigger>
        </TabsList>

        {/* Company Information */}
        <TabsContent value="company" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Company Information
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-gray-500" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Enter company details that will appear on the payment slip</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">
                  Company Name
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Your company or organization name</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="companyName"
                  value={formData.companyName || ""}
                  onChange={(e) => handleInputChange("companyName", e.target.value)}
                  placeholder="Enter company name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyAddress">
                  Address
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Company street address and location</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="companyAddress"
                  value={formData.companyAddress || ""}
                  onChange={(e) => handleInputChange("companyAddress", e.target.value)}
                  placeholder="Enter company address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyPhone">
                    Phone
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Contact phone number</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="companyPhone"
                    value={formData.companyPhone || ""}
                    onChange={(e) => handleInputChange("companyPhone", e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyEmail">
                    Email
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Contact email address</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="companyEmail"
                    value={formData.companyEmail || ""}
                    onChange={(e) => handleInputChange("companyEmail", e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyLogo">
                  Company Logo
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Upload company logo (optional)</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <div className="flex gap-4">
                  <label className="flex items-center justify-center w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400">
                    <div className="text-center">
                      <Upload className="w-6 h-6 mx-auto mb-2 text-gray-400" />
                      <span className="text-sm text-gray-500">Upload Logo</span>
                    </div>
                    <input
                      id="companyLogo"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {logoPreview && (
                    <div className="w-32 h-32 border rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                      <img
                        src={logoPreview || "/placeholder.svg"}
                        alt="Company Logo"
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employee Information */}
        <TabsContent value="employee" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Employee Information
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-gray-500" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Enter employee details and pay period information</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeName">
                    Employee Name
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Full name of the employee</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="employeeName"
                    value={formData.employeeName || ""}
                    onChange={(e) => handleInputChange("employeeName", e.target.value)}
                    placeholder="Enter employee name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="employeeId">
                    Employee ID
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Unique employee identifier</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="employeeId"
                    value={formData.employeeId || ""}
                    onChange={(e) => handleInputChange("employeeId", e.target.value)}
                    placeholder="Enter employee ID"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="jobTitle">
                    Job Title
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Job position or role</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="jobTitle"
                    value={formData.jobTitle || ""}
                    onChange={(e) => handleInputChange("jobTitle", e.target.value)}
                    placeholder="Enter job title"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">
                    Department
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Department or team name</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="department"
                    value={formData.department || ""}
                    onChange={(e) => handleInputChange("department", e.target.value)}
                    placeholder="Enter department"
                  />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  Pay Period
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 text-gray-500" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Dates covered by this payment slip</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </h3>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="payPeriodStart">From Date</Label>
                    <Input
                      id="payPeriodStart"
                      type="date"
                      value={formData.payPeriodStart || ""}
                      onChange={(e) => handleInputChange("payPeriodStart", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="payPeriodEnd">To Date</Label>
                    <Input
                      id="payPeriodEnd"
                      type="date"
                      value={formData.payPeriodEnd || ""}
                      onChange={(e) => handleInputChange("payPeriodEnd", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentDate">Payment Date</Label>
                    <Input
                      id="paymentDate"
                      type="date"
                      value={formData.paymentDate || ""}
                      onChange={(e) => handleInputChange("paymentDate", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">
                    Payment Method
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>How payment is delivered</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="paymentMethod"
                    value={formData.paymentMethod || ""}
                    onChange={(e) => handleInputChange("paymentMethod", e.target.value)}
                    placeholder="e.g., Bank Transfer, Check, Cash"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">
                    Currency
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>Payment currency for this slip</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <select
                    id="currency"
                    value={formData.currency || "USD"}
                    onChange={(e) => handleInputChange("currency", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="USD">US Dollar ($)</option>
                    <option value="NGN">Nigerian Naira (₦)</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Earnings */}
        <TabsContent value="earnings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Earnings
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-gray-500" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>All compensation and allowances</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="basicSalary">
                  Basic Salary
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Fixed monthly salary amount</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="basicSalary"
                  type="number"
                  step="0.01"
                  value={formData.basicSalary || 0}
                  onChange={(e) => handleInputChange("basicSalary", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="housingAllowance">
                  Housing Allowance
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Housing or accommodation allowance</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="housingAllowance"
                  type="number"
                  step="0.01"
                  value={formData.housingAllowance || 0}
                  onChange={(e) => handleInputChange("housingAllowance", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="transportAllowance">
                  Transport Allowance
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Travel or commute allowance</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="transportAllowance"
                  type="number"
                  step="0.01"
                  value={formData.transportAllowance || 0}
                  onChange={(e) => handleInputChange("transportAllowance", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="otherAllowance">
                  Other Allowance
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Additional allowances (meals, medical, etc.)</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="otherAllowance"
                  type="number"
                  step="0.01"
                  value={formData.otherAllowance || 0}
                  onChange={(e) => handleInputChange("otherAllowance", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="overtime">
                  Overtime
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Extra pay for overtime hours</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="overtime"
                  type="number"
                  step="0.01"
                  value={formData.overtime || 0}
                  onChange={(e) => handleInputChange("overtime", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <p className="text-sm font-semibold text-blue-900">
                  Gross Pay: ${(formData.grossPay || 0).toFixed(2)}
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Automatically calculated as sum of all earnings
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Deductions */}
        <TabsContent value="deductions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Deductions
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-gray-500" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>All deductions from gross pay</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tax">
                  Tax
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Income tax or withholding tax</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="tax"
                  type="number"
                  step="0.01"
                  value={formData.tax || 0}
                  onChange={(e) => handleInputChange("tax", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pension">
                  Pension
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Pension or retirement plan contribution</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="pension"
                  type="number"
                  step="0.01"
                  value={formData.pension || 0}
                  onChange={(e) => handleInputChange("pension", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="insurance">
                  Insurance
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Health insurance or benefits deduction</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="insurance"
                  type="number"
                  step="0.01"
                  value={formData.insurance || 0}
                  onChange={(e) => handleInputChange("insurance", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="otherDeductions">
                  Other Deductions
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 inline ml-1 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>Other deductions (loans, advances, etc.)</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Input
                  id="otherDeductions"
                  type="number"
                  step="0.01"
                  value={formData.otherDeductions || 0}
                  onChange={(e) => handleInputChange("otherDeductions", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-6">
                <p className="text-sm font-semibold text-amber-900">
                  Net Pay: ${(formData.netPay || 0).toFixed(2)}
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  Gross Pay minus all deductions
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4 mt-8">
        <Button onClick={handleSave} disabled={isSaving} className="flex-1">
          {isSaving ? "Saving..." : "Save to Local Storage"}
        </Button>
        <Button onClick={handleExport} variant="outline" className="flex-1 bg-transparent">
          Export as PDF
        </Button>
      </div>
    </div>
  );
}
