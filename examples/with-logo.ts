/**
 * QR code with logo overlay example for @easypayment/qr-code-generator
 */

import { QRCodeGenerator } from '../src';
import { writeFileSync, readFileSync } from 'fs';

async function main() {
  const generator = new QRCodeGenerator();

  // Generate a QR code with a custom logo overlay
  // Note: You need a logo file at ./logo.png for this example to work

  const logoBuffer = readFileSync('./logo.png');

  const result = await generator.generateWithLogo(
    {
      data: 'https://pay.easypayment.com/invoice/EP_TXN_001',
      format: 'png',
      width: 400,
      // High error correction is recommended when using logos
      errorCorrectionLevel: 'H',
      margin: 4,
      color: {
        dark: '#1a1a2e',
        light: '#FFFFFF',
      },
    },
    {
      source: logoBuffer,
      sizeRatio: 0.2, // Logo takes 20% of QR code size
      padding: 8,
      backgroundColor: '#FFFFFF',
      borderRadius: 6,
    }
  );

  if (result.success && result.buffer) {
    writeFileSync('qrcode-with-logo.png', result.buffer);
    console.log('✅ QR code with logo saved as qrcode-with-logo.png');
  } else {
    console.error('❌ Failed:', result.error);
  }

  // Batch generate QR codes with the same logo
  const batchResult = await generator.batchGenerate({
    items: [
      'https://pay.easypayment.com/invoice/EP_TXN_001',
      'https://pay.easypayment.com/invoice/EP_TXN_002',
      'https://pay.easypayment.com/invoice/EP_TXN_003',
    ],
    defaults: {
      format: 'buffer',
      width: 400,
      errorCorrectionLevel: 'H',
    },
    logo: {
      source: logoBuffer,
      sizeRatio: 0.2,
      padding: 8,
    },
  });

  console.log(`📊 Batch with logo: ${batchResult.successCount} success, ${batchResult.failureCount} failed`);

  batchResult.results.forEach((result, index) => {
    if (result.success && result.buffer) {
      writeFileSync(`qr-logo-${index + 1}.png`, result.buffer);
    }
  });
}

main().catch(console.error);
