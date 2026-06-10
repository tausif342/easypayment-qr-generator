# @easypayment/qr-code-generator

> 🔲 QR Code generator package for [Easy Payment Gateway](https://easypayment.com) — Generate payment QR codes with logo overlay, batch processing, and PDF export.

[![npm version](https://img.shields.io/npm/v/@easypayment/qr-code-generator.svg)](https://www.npmjs.com/package/@easypayment/qr-code-generator)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- 🔲 **QR Code Generation** — Generate QR codes in PNG, SVG, and Data URL formats
- 🎨 **Logo Overlay** — Add custom logos to QR codes with automatic error correction
- 📄 **PDF Export** — Generate professional PDF documents with multiple QR codes
- ⚡ **Batch Processing** — Generate hundreds of QR codes concurrently
- 🎯 **Payment QR** — Built-in Easy Payment URL generation
- 🖼️ **Image Processing** — Resize, convert, and add borders with Sharp
- 🔒 **TypeScript** — Full type safety with comprehensive interfaces
- 🌈 **Customization** — Colors, sizes, error correction, margins, and more

## Installation

```bash
npm install @easypayment/qr-code-generator
# or
yarn add @easypayment/qr-code-generator
# or
bun add @easypayment/qr-code-generator
```

## Quick Start

```typescript
import { QRCodeGenerator } from '@easypayment/qr-code-generator';
import { writeFileSync } from 'fs';

const generator = new QRCodeGenerator();

// Generate a single QR code
const result = await generator.generate({
  data: 'https://pay.easypayment.com/invoice/EP_TXN_001',
  format: 'png',
  width: 400,
});

if (result.success && result.buffer) {
  writeFileSync('qrcode.png', result.buffer);
}
```

## API Reference

### `QRCodeGenerator`

Main class for QR code generation.

#### `generate(options: QRCodeOptions): Promise<QRCodeResult>`

Generate a single QR code.

```typescript
const result = await generator.generate({
  data: 'https://example.com/payment/123',
  format: 'png',          // 'png' | 'svg' | 'dataurl' | 'buffer'
  width: 400,             // pixels
  errorCorrectionLevel: 'M', // 'L' | 'M' | 'Q' | 'H'
  margin: 4,              // modules
  color: {
    dark: '#1a1a2e',      // foreground
    light: '#FFFFFF',     // background
  },
});
```

**Output Formats:**

| Format | Returns | Use Case |
|--------|---------|----------|
| `png` | `Buffer` | Save as PNG file |
| `buffer` | `Buffer` | Same as PNG, for processing |
| `svg` | `string` | Scalable vector graphics |
| `dataurl` | `string` | Embed in HTML `<img>` tag |

**Error Correction Levels:**

| Level | Recovery | Use Case |
|-------|----------|----------|
| `L` | ~7% | Clean environments |
| `M` | ~15% | General use (default) |
| `Q` | ~25% | Moderate damage |
| `H` | ~30% | Logo overlay, harsh environments |

#### `generateWithLogo(options: QRCodeOptions, logo: LogoOptions): Promise<QRCodeResult>`

Generate a QR code with a logo overlay. **Use error correction level `H`** for best results with logos.

```typescript
import { readFileSync } from 'fs';

const result = await generator.generateWithLogo(
  {
    data: 'https://pay.easypayment.com/invoice/EP_TXN_001',
    format: 'png',
    width: 400,
    errorCorrectionLevel: 'H', // Required for logo overlay
  },
  {
    source: readFileSync('./logo.png'), // File path or Buffer
    sizeRatio: 0.2,     // Logo is 20% of QR size
    padding: 8,          // Pixels around logo
    backgroundColor: '#FFFFFF',
    borderRadius: 6,     // Rounded corners
  }
);
```

#### `batchGenerate(options: BatchOptions): Promise<BatchResult>`

Generate multiple QR codes concurrently.

```typescript
const batchResult = await generator.batchGenerate({
  items: [
    'https://pay.easypayment.com/invoice/001',
    'https://pay.easypayment.com/invoice/002',
    'https://pay.easypayment.com/invoice/003',
    // ... up to thousands
  ],
  defaults: {
    format: 'buffer',
    width: 300,
    errorCorrectionLevel: 'M',
    color: { dark: '#1a1a2e', light: '#FFFFFF' },
  },
  concurrency: 5,  // Process 5 at a time
  logo: {           // Optional: add logo to all
    source: './logo.png',
    sizeRatio: 0.2,
  },
});

console.log(`✅ ${batchResult.successCount} generated in ${batchResult.totalTime}ms`);
```

#### `generatePDF(options: PDFOptions): Promise<string>`

Generate a PDF document containing multiple QR codes.

```typescript
const pdfPath = await generator.generatePDF({
  items: [
    'https://pay.easypayment.com/invoice/001',
    'https://pay.easypayment.com/invoice/002',
    'https://pay.easypayment.com/invoice/003',
  ],
  layout: {
    pageSize: 'A4',           // 'A4' | 'Letter' | 'Legal'
    orientation: 'portrait',  // 'portrait' | 'landscape'
    codesPerPage: 6,          // QR codes per page
    title: 'Payment QR Codes',
    subtitle: 'Batch #2024-001',
    showLabels: true,         // Show data below QR codes
    pageNumbers: true,
    footerText: 'Easy Payment Gateway',
    headerColor: '#16a34a',
  },
  outputPath: './qrcodes.pdf',
});
```

#### `generatePaymentQR(data: PaymentQRData, options?): Promise<QRCodeResult>`

Generate a QR code specifically for Easy Payment transactions.

```typescript
const result = await generator.generatePaymentQR({
  merchantId: 'MERCH_001',
  amount: 1500.00,
  currency: 'BDT',
  orderId: 'ORD-2024-001',
  description: 'Premium Subscription',
  apiBaseUrl: 'https://pay.easypayment.com', // optional
});
```

## Customization Options

### QR Code Options

```typescript
interface QRCodeOptions {
  data: string;                        // Required: data to encode
  format?: 'png' | 'svg' | 'dataurl' | 'buffer';
  width?: number;                      // Default: 300
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'; // Default: 'M'
  margin?: number;                     // Default: 4
  color?: {
    dark?: string;                     // Default: '#000000'
    light?: string;                    // Default: '#FFFFFF'
  };
  version?: number;                    // Auto-detect if omitted
}
```

### Logo Options

```typescript
interface LogoOptions {
  source: string | Buffer;            // File path or Buffer
  sizeRatio?: number;                 // Default: 0.25 (25%)
  padding?: number;                   // Default: 10
  backgroundColor?: string;           // Default: '#FFFFFF'
  borderRadius?: number;              // Default: 8
}
```

### PDF Layout

```typescript
interface PDFLayout {
  pageSize?: 'A4' | 'Letter' | 'Legal';
  orientation?: 'portrait' | 'landscape';
  codesPerPage?: number;              // Default: 6
  margin?: number;                    // Default: 20
  title?: string;
  subtitle?: string;
  showLabels?: boolean;               // Default: true
  labelFontSize?: number;             // Default: 10
  headerFontSize?: number;            // Default: 18
  headerColor?: string;               // Default: '#16a34a'
  pageNumbers?: boolean;              // Default: true
  footerText?: string;
}
```

## Advanced Usage

### Image Processing

```typescript
const imageService = generator.getImageService();

// Add a decorative border
const borderedQR = await imageService.addBorder(qrBuffer, {
  width: 4,
  color: '#16a34a',
  padding: 16,
});

// Resize QR code
const resizedQR = await imageService.resize(qrBuffer, 200);

// Convert format
const jpegQR = await imageService.convert(qrBuffer, 'jpeg', 90);
```

### Direct QR Service Access

```typescript
const qrService = generator.getQRService();

// Quick generation methods
const buffer = await qrService.toBuffer('https://example.com');
const svg = await qrService.toSVG('https://example.com');
const dataUrl = await qrService.toDataURL('https://example.com');

// Generate Easy Payment URL
const paymentUrl = qrService.generatePaymentURL({
  merchantId: 'MERCH_001',
  amount: 2500,
  currency: 'BDT',
  orderId: 'ORD-001',
});
```

## Easy Payment Integration

### With Payment Creation API

```typescript
import { QRCodeGenerator } from '@easypayment/qr-code-generator';

const generator = new QRCodeGenerator();

// Step 1: Create payment via Easy Payment API
const response = await fetch('https://api.easypayment.com/api/pay/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY',
  },
  body: JSON.stringify({
    amount: 1500,
    currency: 'BDT',
    customer_email: 'customer@example.com',
    order_id: 'ORD-001',
  }),
});

const { trxId, payment_url } = await response.json();

// Step 2: Generate QR code from payment URL
const qrResult = await generator.generate({
  data: payment_url,
  format: 'png',
  width: 400,
  errorCorrectionLevel: 'H',
});

// Step 3: Verify payment
const verifyResponse = await fetch(
  `https://api.easypayment.com/api/pay/verify/${trxId}`
);
const verification = await verifyResponse.json();
```

## TypeScript Interfaces

```typescript
interface QRCodeResult {
  data: string;
  buffer?: Buffer;
  svg?: string;
  dataUrl?: string;
  filePath?: string;
  success: boolean;
  error?: string;
}

interface BatchResult {
  results: QRCodeResult[];
  successCount: number;
  failureCount: number;
  totalTime: number;
}

interface PaymentQRData {
  merchantId: string;
  amount: number;
  currency: string;
  orderId: string;
  description?: string;
  apiBaseUrl?: string;
}
```

## License

MIT © [Easy Payment](https://easypayment.com)
