/**
 * Batch generation example for @easypayment/qr-code-generator
 */

import { QRCodeGenerator } from '../src';
import { writeFileSync } from 'fs';

async function main() {
  const generator = new QRCodeGenerator();

  // Batch generate QR codes for multiple payments
  const paymentIds = [
    'EP_TXN_001',
    'EP_TXN_002',
    'EP_TXN_003',
    'EP_TXN_004',
    'EP_TXN_005',
    'EP_TXN_006',
    'EP_TXN_007',
    'EP_TXN_008',
    'EP_TXN_009',
    'EP_TXN_010',
  ];

  const batchResult = await generator.batchGenerate({
    items: paymentIds.map((id) => ({
      data: `https://pay.easypayment.com/invoice/${id}`,
      format: 'buffer',
      width: 300,
    })),
    defaults: {
      errorCorrectionLevel: 'M',
      margin: 4,
      color: {
        dark: '#1a1a2e',
        light: '#FFFFFF',
      },
    },
    concurrency: 5,
  });

  console.log(`📊 Batch Results:`);
  console.log(`   ✅ Success: ${batchResult.successCount}`);
  console.log(`   ❌ Failed: ${batchResult.failureCount}`);
  console.log(`   ⏱️  Time: ${batchResult.totalTime}ms`);

  // Save each QR code
  batchResult.results.forEach((result, index) => {
    if (result.success && result.buffer) {
      writeFileSync(`qr-batch-${index + 1}.png`, result.buffer);
    }
  });
  console.log('✅ All QR codes saved');

  // Generate PDF with all QR codes
  const pdfPath = await generator.generatePDF({
    items: paymentIds.map((id) => ({
      data: `https://pay.easypayment.com/invoice/${id}`,
    })),
    defaults: {
      width: 300,
      errorCorrectionLevel: 'M',
    },
    layout: {
      pageSize: 'A4',
      orientation: 'portrait',
      codesPerPage: 6,
      title: 'Payment QR Codes',
      subtitle: `Batch #${Date.now()}`,
      showLabels: true,
      pageNumbers: true,
      footerText: 'Easy Payment Gateway - QR Code Batch',
    },
    outputPath: 'qrcodes.pdf',
  });

  console.log(`✅ PDF saved: ${pdfPath}`);
}

main().catch(console.error);
