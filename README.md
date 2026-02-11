# Payment Slip Generator

A modern, professional payment slip generator with local storage persistence and PDF export capabilities.

## Features

✨ **Modern UI** - Clean, professional design with intuitive tabbed interface
💾 **Local Storage** - Uses IndexedDB to persist payment slip data locally
📄 **PDF Export** - Generate professional PDF payment slips with company logos
📋 **Form Validation** - Automatic calculations for gross pay and net pay
🎨 **Professional Layout** - Print-ready design suitable for email delivery
📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## Getting Started

### Installation

1. Clone the project or download the code
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## How to Use

### Creating a Payment Slip

1. **Company Information Tab**
   - Enter your company name, address, phone, and email
   - Optionally upload a company logo (this will appear on the PDF)
   - The logo field accepts any image format (JPG, PNG, etc.)

2. **Employee Information Tab**
   - Fill in employee details (Name, ID, Job Title, Department)
   - Set the pay period dates (From and To)
   - Specify the payment date and method

3. **Earnings Tab**
   - Enter basic salary and any allowances
   - Add overtime payments
   - Gross pay is automatically calculated

4. **Deductions Tab**
   - Enter tax, pension, insurance, and other deductions
   - Net pay is automatically calculated
   - Amount in words is displayed on the PDF

### Saving & Exporting

- **Save to Local Storage**: Click "Save to Local Storage" to save your slip locally using IndexedDB
- **Export as PDF**: Click "Export as PDF" to generate and print/save as PDF

### Managing Saved Slips

Visit the **Slip History** tab to:
- View all previously created payment slips
- Edit existing slips
- Export saved slips as PDF
- Delete slips you no longer need

## Field Explanations

### Earnings
- **Basic Salary**: Fixed monthly salary amount
- **Housing Allowance**: Housing or accommodation allowance
- **Transport Allowance**: Travel or commute allowance
- **Other Allowance**: Additional allowances (meals, medical, etc.)
- **Overtime**: Extra pay for overtime hours

### Deductions
- **Tax**: Income tax or withholding tax
- **Pension**: Pension or retirement plan contribution
- **Insurance**: Health insurance or benefits deduction
- **Other Deductions**: Other deductions (loans, advances, etc.)

## Technical Details

### Technologies Used
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality UI components
- **IndexedDB** - Client-side data persistence
- **Lucide Icons** - Beautiful icon library

### Data Storage
All payment slips are stored locally in your browser's IndexedDB. No data is sent to any server.

### PDF Generation
The PDF is generated using the browser's native print functionality, allowing you to:
- Save as PDF through your browser's print dialog
- Print directly to a physical printer
- Customize margins and sizing before saving

## Browser Support
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Internet Explorer: Not supported

## Tips for Best Results

1. **Logo Dimensions**: Use square or landscape logos (1:1 or 16:9 aspect ratio) for best appearance
2. **PDF Naming**: Save PDFs with employee ID and date (e.g., EMP001_2024_01.pdf)
3. **Printing**: Use A4 or Letter paper size for best results
4. **Data Backup**: Regularly export and save PDF copies as IndexedDB data can be cleared by browser cache clearing

## Privacy & Security
- All data is stored locally in your browser
- No information is transmitted to external servers
- Company logos are stored as base64 in local storage
- You have complete control over when data is deleted

## Troubleshooting

**Problem**: Payment slip won't save
- **Solution**: Clear browser cache and cookies, then try again

**Problem**: Company logo not showing in PDF
- **Solution**: Ensure the image is in a supported format (JPG, PNG, GIF)

**Problem**: PDF export opens print dialog instead of saving
- **Solution**: Use your browser's "Save as PDF" option in the print dialog

## License
MIT License - Feel free to use and modify for your needs

## Support
For issues or feature requests, please refer to the project documentation or contact support.
