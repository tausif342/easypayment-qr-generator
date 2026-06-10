/**
 * Basic usage example for @easypayment/qr-code-generator
 */

import { QRCodeGenerator } from '../src';
import { writeFileSync } from 'fs';

async function main() {
  const generator = new QRCodeGenerator();

  // Generate a single QR code as PNG buffer
  const result = await generator.generate({
    data: 'https://pay.easypayment.com/invoice/EP_TXN_001',
    format: 'png',
    width: 400,
    errorCorrectionLevel: 'M',
    margin: 4,
    color: {
      dark: '#1a1a2e',
      light: '#FFFFFF',
    },
  });

  if (result.success && result.buffer) {
    writeFileSync('qrcode.png', result.buffer);
    console.log('✅ QR code saved as qrcode.png');
  }

  // Generate as SVG
  const svgResult = await generator.generate({
    data: 'https://pay.easypayment.com/invoice/EP_TXN_002',
    format: 'svg',
    width: 300,
  });

  if (svgResult.success && svgResult.svg) {
    writeFileSync('qrcode.svg', svgResult.svg);
    console.log('✅ QR code saved as qrcode.svg');
  }

  // Generate as data URL (for embedding in HTML)
  const dataUrlResult = await generator.generate({
    data: 'https://pay.easypayment.com/invoice/EP_TXN_003',
    format: 'dataurl',
    width: 200,
  });

  if (dataUrlResult.success && dataUrlResult.dataUrl) {
    console.log('✅ QR code as data URL (first 100 chars):', dataUrlResult.dataUrl.substring(0, 100));
  }

  // Generate a payment QR code for Easy Payment
  const paymentQR = await generator.generatePaymentQR({
    merchantId: 'MERCH_001',
    amount: 1500.00,
    currency: 'BDT',
    orderId: 'ORD-2024-001',
    description: 'Premium Subscription',
  });

  if (paymentQR.success && paymentQR.buffer) {
    writeFileSync('payment-qr.png', paymentQR.buffer);
    console.log('✅ Payment QR code saved as payment-qr.png');
  }
}

main().catch(console.error);
