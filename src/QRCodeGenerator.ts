/**
 * @easypayment/qr-code-generator
 * Main QRCodeGenerator class
 */

import { QRService } from './services/QRService';
import { ImageService } from './services/ImageService';
import { PDFService } from './services/PDFService';
import type {
  QRCodeOptions,
  QRCodeResult,
  BatchOptions,
  BatchResult,
  PDFOptions,
  LogoOptions,
  PaymentQRData,
} from './types';

export class QRCodeGenerator {
  private qrService: QRService;
  private imageService: ImageService;
  private pdfService: PDFService;

  constructor() {
    this.qrService = new QRService();
    this.imageService = new ImageService();
    this.pdfService = new PDFService();
  }

  /**
   * Generate a single QR code
   */
  async generate(options: QRCodeOptions): Promise<QRCodeResult> {
    const result = await this.qrService.generate(options);

    // Save file path if needed
    if (result.success && options.format === 'buffer') {
      result.buffer = result.buffer;
    }

    return result;
  }

  /**
   * Generate a QR code with a logo overlay
   */
  async generateWithLogo(options: QRCodeOptions, logo: LogoOptions): Promise<QRCodeResult> {
    // Force buffer format for logo compositing
    const qrOptions: QRCodeOptions = {
      ...options,
      format: 'buffer',
      // Use high error correction for logo overlay
      errorCorrectionLevel: options.errorCorrectionLevel || 'H',
    };

    const result = await this.qrService.generate(qrOptions);

    if (!result.success || !result.buffer) {
      return result;
    }

    try {
      // Add logo overlay
      const qrSize = options.width || 300;
      const bufferWithLogo = await this.imageService.addLogo(result.buffer, logo, qrSize);

      // Convert to requested output format
      const format = options.format || 'png';

      switch (format) {
        case 'dataurl': {
          const dataUrl = await this.qrService.toDataURL(options.data, options);
          // Re-generate with logo using data URL conversion
          const sharp = await import('sharp');
          const logoBuffer = await sharp.default(bufferWithLogo).png().toBuffer();
          const base64 = logoBuffer.toString('base64');
          return {
            data: options.data,
            dataUrl: `data:image/png;base64,${base64}`,
            buffer: bufferWithLogo,
            success: true,
          };
        }

        case 'svg':
          // SVG with logo is not directly supported; return as buffer with note
          return {
            data: options.data,
            buffer: bufferWithLogo,
            success: true,
            error: 'SVG format with logo is converted to PNG buffer',
          };

        case 'png':
        case 'buffer':
        default:
          return {
            data: options.data,
            buffer: bufferWithLogo,
            success: true,
          };
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        data: options.data,
        success: false,
        error: `Logo overlay failed: ${message}`,
      };
    }
  }

  /**
   * Batch generate multiple QR codes
   */
  async batchGenerate(options: BatchOptions): Promise<BatchResult> {
    const startTime = Date.now();
    const concurrency = options.concurrency || 5;
    const results: QRCodeResult[] = [];
    const items = options.items;

    // Process items in batches with concurrency control
    for (let i = 0; i < items.length; i += concurrency) {
      const batch = items.slice(i, i + concurrency);
      const batchPromises = batch.map(async (item) => {
        const qrOptions: QRCodeOptions = typeof item === 'string'
          ? { data: item, format: options.format, ...options.defaults }
          : { ...options.defaults, ...item, format: options.format || item.format };

        // Generate QR code
        let result = await this.qrService.generate(qrOptions);

        // Add logo if specified
        if (result.success && result.buffer && options.logo) {
          try {
            const qrSize = qrOptions.width || 300;
            const bufferWithLogo = await this.imageService.addLogo(
              result.buffer,
              options.logo,
              qrSize
            );
            result = { ...result, buffer: bufferWithLogo };
          } catch (error) {
            // Logo overlay failed, keep original QR code
            const message = error instanceof Error ? error.message : String(error);
            result = { ...result, error: `Logo overlay failed: ${message}` };
          }
        }

        return result;
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }

    const totalTime = Date.now() - startTime;
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.filter((r) => !r.success).length;

    return { results, successCount, failureCount, totalTime };
  }

  /**
   * Generate a PDF document with QR codes
   */
  async generatePDF(options: PDFOptions): Promise<string> {
    // Generate all QR codes first
    const qrResults: QRCodeResult[] = [];

    for (const item of options.items) {
      const qrOptions: QRCodeOptions = typeof item === 'string'
        ? { data: item, format: 'buffer', ...options.defaults }
        : { ...options.defaults, ...item, format: 'buffer' };

      let result = await this.qrService.generate(qrOptions);

      // Add logo if specified
      if (result.success && result.buffer && options.logo) {
        try {
          const qrSize = qrOptions.width || 300;
          const bufferWithLogo = await this.imageService.addLogo(
            result.buffer,
            options.logo,
            qrSize
          );
          result = { ...result, buffer: bufferWithLogo };
        } catch {
          // Keep original QR code without logo
        }
      }

      qrResults.push(result);
    }

    // Generate PDF
    return this.pdfService.generatePDF(qrResults, options.outputPath, options.layout);
  }

  /**
   * Generate a payment QR code for Easy Payment
   */
  async generatePaymentQR(data: PaymentQRData, options?: Partial<QRCodeOptions>): Promise<QRCodeResult> {
    const paymentUrl = this.qrService.generatePaymentURL(data);

    return this.generate({
      data: paymentUrl,
      format: 'png',
      width: 300,
      errorCorrectionLevel: 'M',
      ...options,
    });
  }

  /**
   * Get the underlying services for advanced usage
   */
  getQRService(): QRService {
    return this.qrService;
  }

  getImageService(): ImageService {
    return this.imageService;
  }

  getPDFService(): PDFService {
    return this.pdfService;
  }
}
