/**
 * @easypayment/qr-code-generator
 * QR Code generation service using the qrcode library
 */

import QRCode from 'qrcode';
import type { QRCodeOptions, QRCodeResult } from '../types';

export class QRService {
  /**
   * Generate a QR code with the given options
   */
  async generate(options: QRCodeOptions): Promise<QRCodeResult> {
    const format = options.format || 'png';
    const qrOptions: QRCode.QRCodeToStringOptions & QRCode.QRCodeToBufferOptions = {
      errorCorrectionLevel: options.errorCorrectionLevel || 'M',
      margin: options.margin ?? 4,
      width: options.width || 300,
      color: {
        dark: options.color?.dark || '#000000',
        light: options.color?.light || '#FFFFFF',
      },
      version: options.version,
    };

    try {
      switch (format) {
        case 'png':
        case 'buffer': {
          const buffer = await QRCode.toBuffer(options.data, {
            ...qrOptions,
            type: 'png',
          } as QRCode.QRCodeToBufferOptions);
          return { data: options.data, buffer, success: true };
        }

        case 'svg': {
          const svg = await QRCode.toString(options.data, {
            ...qrOptions,
            type: 'svg',
          } as QRCode.QRCodeToStringOptions);
          return { data: options.data, svg, success: true };
        }

        case 'dataurl': {
          const dataUrl = await QRCode.toDataURL(options.data, {
            ...qrOptions,
            type: 'image/png',
          } as QRCode.QRCodeToDataURLOptions);
          return { data: options.data, dataUrl, success: true };
        }

        default:
          return { data: options.data, success: false, error: `Unsupported format: ${format}` };
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { data: options.data, success: false, error: message };
    }
  }

  /**
   * Generate a QR code as a Buffer (PNG format)
   */
  async toBuffer(data: string, options?: Partial<QRCodeOptions>): Promise<Buffer> {
    const buffer = await QRCode.toBuffer(data, {
      errorCorrectionLevel: options?.errorCorrectionLevel || 'M',
      margin: options?.margin ?? 4,
      width: options?.width || 300,
      color: {
        dark: options?.color?.dark || '#000000',
        light: options?.color?.light || '#FFFFFF',
      },
      type: 'png',
    } as QRCode.QRCodeToBufferOptions);
    return buffer;
  }

  /**
   * Generate a QR code as an SVG string
   */
  async toSVG(data: string, options?: Partial<QRCodeOptions>): Promise<string> {
    const svg = await QRCode.toString(data, {
      errorCorrectionLevel: options?.errorCorrectionLevel || 'M',
      margin: options?.margin ?? 4,
      width: options?.width || 300,
      color: {
        dark: options?.color?.dark || '#000000',
        light: options?.color?.light || '#FFFFFF',
      },
      type: 'svg',
    } as QRCode.QRCodeToStringOptions);
    return svg;
  }

  /**
   * Generate a QR code as a data URL
   */
  async toDataURL(data: string, options?: Partial<QRCodeOptions>): Promise<string> {
    const dataUrl = await QRCode.toDataURL(data, {
      errorCorrectionLevel: options?.errorCorrectionLevel || 'M',
      margin: options?.margin ?? 4,
      width: options?.width || 300,
      color: {
        dark: options?.color?.dark || '#000000',
        light: options?.color?.light || '#FFFFFF',
      },
      type: 'image/png',
    } as QRCode.QRCodeToDataURLOptions);
    return dataUrl;
  }

  /**
   * Generate a payment URL for Easy Payment
   */
  generatePaymentURL(data: {
    merchantId: string;
    amount: number;
    currency: string;
    orderId: string;
    apiBaseUrl?: string;
  }): string {
    const baseUrl = data.apiBaseUrl || 'https://pay.easypayment.com';
    const params = new URLSearchParams({
      merchant: data.merchantId,
      amount: data.amount.toString(),
      currency: data.currency,
      order: data.orderId,
    });
    return `${baseUrl}/pay?${params.toString()}`;
  }
}
