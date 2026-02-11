import { PaymentSlip } from "./db";

interface PDFGeneratorOptions {
  widthMM?: number;
  heightMM?: number;
  marginMM?: number;
}

function formatCurrency(amount: number, currency: "USD" | "NGN" = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
}

function amountInWords(amount: number, currency: "USD" | "NGN" = "USD"): string {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
  ];
  const teens = [
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const scales = ["", "Thousand", "Million", "Billion"];

  function convert(num: number): string {
    if (num === 0) return "";

    if (num < 10) return ones[num];
    if (num < 20) return teens[num - 10];
    if (num < 100)
      return tens[Math.floor(num / 10)] + (num % 10 ? " " + ones[num % 10] : "");

    if (num < 1000)
      return (
        ones[Math.floor(num / 100)] +
        " Hundred" +
        (num % 100 ? " " + convert(num % 100) : "")
      );

    for (let i = scales.length - 1; i > 0; i--) {
      const scale = Math.pow(10, i * 3);
      if (num >= scale) {
        return convert(Math.floor(num / scale)) + " " + scales[i] + " " + convert(num % scale);
      }
    }

    return "";
  }

  const wholePart = Math.floor(amount);
  const decimalPart = Math.round((amount - wholePart) * 100);

  let result = convert(wholePart);
  if (result === "") result = "Zero";

  const currencyName = currency === "USD" ? "Dollar" : "Naira";
  const subunitName = currency === "USD" ? "Cent" : "Kobo";
  result += ` ${currencyName}${wholePart !== 1 ? "s" : ""}`;

  if (decimalPart > 0) {
    result += " and " + convert(decimalPart) + ` ${subunitName}${decimalPart !== 1 ? "s" : ""}`;
  }

  return result;
}

export async function generatePaymentSlipPDF(
  slip: PaymentSlip,
  options: PDFGeneratorOptions = {}
): Promise<void> {
  const { widthMM = 210, heightMM = 297, marginMM = 10 } = options;

  // Create canvas element
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  // Set DPI and canvas size
  const dpi = 300;
  const scale = dpi / 96;
  canvas.width = (widthMM / 25.4) * dpi;
  canvas.height = (heightMM / 25.4) * dpi;

  ctx.scale(scale, scale);

  // Colors and styles
  const accentColor = "#0066cc";
  const textDark = "#1a1a1a";
  const textLight = "#666666";
  const borderColor = "#e5e5e5";
  const backgroundColor = "#ffffff";

  // Helper functions
  const mmToPx = (mm: number) => (mm / 25.4) * dpi;
  const pxToMM = (px: number) => (px * 25.4) / dpi;

  let y = marginMM;

  // Background
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header section
  ctx.fillStyle = accentColor;
  ctx.fillRect(
    marginMM,
    y,
    widthMM - marginMM * 2,
    15
  );

  // Logo and company info
  let logoX = marginMM + 2;
  if (slip.companyLogo) {
    const logoImg = new Image();
    logoImg.crossOrigin = "anonymous";
    logoImg.src = slip.companyLogo;
    await new Promise((resolve) => {
      logoImg.onload = resolve;
      logoImg.onerror = resolve;
    });

    ctx.drawImage(logoImg, logoX, y + 1, 10, 10);
    logoX += 12;
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.round(12 * scale)}px Arial`;
  ctx.fillText(slip.companyName, logoX, y + 7);

  y += 18;

  // Company details
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(`${slip.companyAddress} | ${slip.companyPhone} | ${slip.companyEmail}`, marginMM + 2, y);

  y += 6;

  // Title
  ctx.fillStyle = accentColor;
  ctx.font = `bold ${Math.round(16 * scale)}px Arial`;
  ctx.fillText("PAYMENT SLIP", marginMM + 2, y + 8);

  y += 18;

  // Employee information section
  const sectionWidth = (widthMM - marginMM * 2) / 2;

  // Left column
  let col1X = marginMM;
  ctx.fillStyle = accentColor;
  ctx.font = `bold ${Math.round(10 * scale)}px Arial`;
  ctx.fillText("EMPLOYEE INFORMATION", col1X + 2, y);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(col1X, y - 4, sectionWidth - 1, 28);

  y += 6;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;

  ctx.fillText("Name:", col1X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(slip.employeeName, col1X + 25, y);

  y += 5;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("Employee ID:", col1X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(slip.employeeId, col1X + 25, y);

  y += 5;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("Job Title:", col1X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(slip.jobTitle, col1X + 25, y);

  y += 5;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("Department:", col1X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(slip.department, col1X + 25, y);

  // Right column
  let col2X = marginMM + sectionWidth;
  y = marginMM + 46; // Reset y for right column

  ctx.fillStyle = accentColor;
  ctx.font = `bold ${Math.round(10 * scale)}px Arial`;
  ctx.fillText("PAY PERIOD", col2X + 2, y);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(col2X, y - 4, sectionWidth - 1, 28);

  y += 6;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("From:", col2X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(new Date(slip.payPeriodStart).toLocaleDateString(), col2X + 25, y);

  y += 5;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("To:", col2X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(new Date(slip.payPeriodEnd).toLocaleDateString(), col2X + 25, y);

  y += 5;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("Pay Date:", col2X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(new Date(slip.paymentDate).toLocaleDateString(), col2X + 25, y);

  y += 5;
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("Method:", col2X + 2, y);
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  ctx.fillText(slip.paymentMethod, col2X + 25, y);

  y = marginMM + 80;

  // Earnings section
  ctx.fillStyle = accentColor;
  ctx.font = `bold ${Math.round(10 * scale)}px Arial`;
  ctx.fillText("EARNINGS", marginMM + 2, y);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(marginMM, y - 4, widthMM - marginMM * 2, 42);

  y += 6;

  const earningsItems = [
    { label: "Basic Salary", value: slip.basicSalary },
    { label: "Housing Allowance", value: slip.housingAllowance },
    { label: "Transport Allowance", value: slip.transportAllowance },
    { label: "Other Allowance", value: slip.otherAllowance },
    { label: "Overtime", value: slip.overtime },
  ];

  earningsItems.forEach((item) => {
    ctx.fillStyle = textDark;
    ctx.font = `${Math.round(9 * scale)}px Arial`;
    ctx.fillText(item.label, marginMM + 4, y);
    ctx.fillStyle = textLight;
    ctx.textAlign = "right";
    ctx.fillText(formatCurrency(item.value), widthMM - marginMM - 2, y);
    ctx.textAlign = "left";
    y += 5;
  });

  // Gross pay highlight
  y += 1;
  ctx.fillStyle = accentColor;
  ctx.fillRect(marginMM + 1, y - 3, widthMM - marginMM * 2 - 2, 5);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("GROSS PAY", marginMM + 4, y + 1);
  ctx.textAlign = "right";
  ctx.fillText(formatCurrency(slip.grossPay), widthMM - marginMM - 2, y + 1);
  ctx.textAlign = "left";

  y += 12;

  // Deductions section
  ctx.fillStyle = accentColor;
  ctx.font = `bold ${Math.round(10 * scale)}px Arial`;
  ctx.fillText("DEDUCTIONS", marginMM + 2, y);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(marginMM, y - 4, widthMM - marginMM * 2, 26);

  y += 6;

  const deductionItems = [
    { label: "Tax", value: slip.tax },
    { label: "Pension", value: slip.pension },
    { label: "Insurance", value: slip.insurance },
    { label: "Other Deductions", value: slip.otherDeductions },
  ];

  deductionItems.forEach((item) => {
    ctx.fillStyle = textDark;
    ctx.font = `${Math.round(9 * scale)}px Arial`;
    ctx.fillText(item.label, marginMM + 4, y);
    ctx.fillStyle = textLight;
    ctx.textAlign = "right";
    ctx.fillText(formatCurrency(item.value), widthMM - marginMM - 2, y);
    ctx.textAlign = "left";
    y += 5;
  });

  y += 4;

  // Net pay section
  ctx.fillStyle = accentColor;
  ctx.fillRect(
    marginMM,
    y - 3,
    widthMM - marginMM * 2,
    10
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.round(12 * scale)}px Arial`;
  ctx.fillText("NET PAY", marginMM + 4, y + 4);
  ctx.textAlign = "right";
  ctx.fillText(formatCurrency(slip.netPay), widthMM - marginMM - 2, y + 4);
  ctx.textAlign = "left";

  y += 16;

  // Amount in words
  ctx.fillStyle = textDark;
  ctx.font = `bold ${Math.round(9 * scale)}px Arial`;
  ctx.fillText("Amount in Words:", marginMM + 2, y);

  y += 5;
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(9 * scale)}px Arial`;
  const amountWords = amountInWords(slip.netPay);
  ctx.fillText(amountWords, marginMM + 2, y);

  y += 12;

  // Footer
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  ctx.moveTo(marginMM, y);
  ctx.lineTo(widthMM - marginMM, y);
  ctx.stroke();
  ctx.setLineDash([]);

  y += 6;
  ctx.fillStyle = textLight;
  ctx.font = `${Math.round(8 * scale)}px Arial`;
  ctx.fillText(
    "This is a system-generated payment slip. Please retain for your records.",
    marginMM + 2,
    y
  );

  // Generate PDF using canvas
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `payment-slip-${slip.employeeId}-${new Date().getTime()}.png`;
  link.click();

  // Alternative: Use a library like html2pdf for actual PDF
  // For now, we'll export as PNG which can be opened and printed as PDF
}

export async function generatePaymentSlipPDFWithLibrary(
  slip: PaymentSlip
): Promise<void> {
  const amountWords = amountInWords(slip.netPay, slip.currency);
  const currencySymbol = slip.currency === "USD" ? "$" : "₦";

  // Create HTML content
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
      <div style="display: flex; align-items: center; gap: 20px; border-bottom: 3px solid #0066cc; padding-bottom: 20px; margin-bottom: 20px;">
        ${slip.companyLogo ? `<img src="${slip.companyLogo}" style="width: 60px; height: 60px; object-fit: contain;" alt="Company Logo">` : ''}
        <div style="flex: 1;">
          <div style="font-size: 24px; font-weight: bold; color: #0066cc;">${slip.companyName}</div>
          <div style="font-size: 12px; color: #666;">${slip.companyAddress}</div>
          <div style="font-size: 12px; color: #666;">${slip.companyPhone} | ${slip.companyEmail}</div>
        </div>
      </div>

      <div style="text-align: center; font-size: 20px; font-weight: bold; color: #0066cc; margin: 20px 0;">PAYMENT SLIP</div>

      <div style="display: flex; gap: 20px; margin-bottom: 20px;">
        <div style="flex: 1;">
          <div style="background: #0066cc; color: white; padding: 8px 12px; font-weight: bold; margin-bottom: 10px;">EMPLOYEE INFORMATION</div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Name:</span> <span>${slip.employeeName}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Employee ID:</span> <span>${slip.employeeId}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Job Title:</span> <span>${slip.jobTitle}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Department:</span> <span>${slip.department}</span></div>
        </div>
        <div style="flex: 1;">
          <div style="background: #0066cc; color: white; padding: 8px 12px; font-weight: bold; margin-bottom: 10px;">PAY PERIOD</div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">From:</span> <span>${new Date(slip.payPeriodStart).toLocaleDateString()}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">To:</span> <span>${new Date(slip.payPeriodEnd).toLocaleDateString()}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Pay Date:</span> <span>${new Date(slip.paymentDate).toLocaleDateString()}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Method:</span> <span>${slip.paymentMethod}</span></div>
        </div>
      </div>

      <div style="margin: 20px 0;">
        <div style="background: #0066cc; color: white; padding: 8px 12px; font-weight: bold; margin-bottom: 10px;">EARNINGS</div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Basic Salary</span> <span style="text-align: right;">${currencySymbol}${slip.basicSalary.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Housing Allowance</span> <span style="text-align: right;">${currencySymbol}${slip.housingAllowance.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Transport Allowance</span> <span style="text-align: right;">${currencySymbol}${slip.transportAllowance.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Other Allowance</span> <span style="text-align: right;">${currencySymbol}${slip.otherAllowance.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Overtime</span> <span style="text-align: right;">${currencySymbol}${slip.overtime.toFixed(2)}</span></div>
        <div style="background: #0066cc; color: white; padding: 10px 12px; font-weight: bold; font-size: 14px; margin-top: 10px; display: flex; justify-content: space-between;">
          <span>GROSS PAY</span>
          <span>${currencySymbol}${slip.grossPay.toFixed(2)}</span>
        </div>
      </div>

      <div style="margin: 20px 0;">
        <div style="background: #0066cc; color: white; padding: 8px 12px; font-weight: bold; margin-bottom: 10px;">DEDUCTIONS</div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Tax</span> <span style="text-align: right;">${currencySymbol}${slip.tax.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Pension</span> <span style="text-align: right;">${currencySymbol}${slip.pension.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Insurance</span> <span style="text-align: right;">${currencySymbol}${slip.insurance.toFixed(2)}</span></div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee;"><span style="font-weight: bold;">Other Deductions</span> <span style="text-align: right;">${currencySymbol}${slip.otherDeductions.toFixed(2)}</span></div>
        <div style="background: #0066cc; color: white; padding: 12px; font-weight: bold; font-size: 16px; margin-top: 10px; display: flex; justify-content: space-between;">
          <span>NET PAY</span>
          <span>${currencySymbol}${slip.netPay.toFixed(2)}</span>
        </div>
      </div>

      <div style="margin: 20px 0;">
        <div style="font-weight: bold; margin-bottom: 5px;">Amount in Words:</div>
        <div style="padding: 8px 0; color: #666; font-size: 14px;">${amountWords}</div>
      </div>

      <div style="text-align: center; color: #666; font-size: 11px; margin-top: 30px; padding-top: 20px; border-top: 1px dashed #ccc;">
        This is a system-generated payment slip. Please retain for your records.
      </div>
    </div>
  `;

  // Use the browser's print functionality for PDF export
  const printWindow = window.open("", "", "width=900,height=1000");
  if (printWindow) {
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Payment Slip - ${slip.employeeId}</title>
        <style>
          body { margin: 0; padding: 10px; font-family: Arial, sans-serif; }
          @media print {
            body { margin: 0; padding: 0; }
          }
        </style>
      </head>
      <body>
        ${htmlContent}
        <script>
          window.addEventListener('load', () => {
            window.print();
            setTimeout(() => window.close(), 500);
          });
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }
}
