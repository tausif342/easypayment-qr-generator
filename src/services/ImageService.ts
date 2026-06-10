/**
 * @easypayment/qr-code-generator
 * Image processing service using Sharp - add logos, resize, composite
 */

import sharp from 'sharp';
import type { LogoOptions } from '../types';

export class ImageService {
  /**
   * Add a logo overlay to a QR code image
   */
  async addLogo(qrBuffer: Buffer, logoOptions: LogoOptions, qrSize: number = 300): Promise<Buffer> {
    const {
      source,
      sizeRatio = 0.25,
      padding = 10,
      backgroundColor = '#FFFFFF',
      borderRadius = 8,
    } = logoOptions;

    // Calculate logo dimensions
    const logoMaxSize = Math.floor(qrSize * sizeRatio);
    const containerSize = logoMaxSize + padding * 2;

    // Load and resize the logo
    const logoBuffer = typeof source === 'string'
      ? await sharp(source).resize(logoMaxSize, logoMaxSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
      : await sharp(source).resize(logoMaxSize, logoMaxSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();

    // Create rounded rectangle container for the logo
    const containerSvg = `
      <svg width="${containerSize}" height="${containerSize}">
        <rect x="0" y="0" width="${containerSize}" height="${containerSize}" rx="${borderRadius}" ry="${borderRadius}" fill="${backgroundColor}" />
      </svg>
    `;
    const containerBuffer = await sharp(Buffer.from(containerSvg)).png().toBuffer();

    // Composite logo onto container
    const logoWithBackground = await sharp(containerBuffer)
      .composite([{
        input: logoBuffer,
        left: padding,
        top: padding,
      }])
      .png()
      .toBuffer();

    // Calculate position to center the logo on the QR code
    const centerX = Math.floor((qrSize - containerSize) / 2);
    const centerY = Math.floor((qrSize - containerSize) / 2);

    // Composite logo onto QR code
    const result = await sharp(qrBuffer)
      .composite([{
        input: logoWithBackground,
        left: centerX,
        top: centerY,
      }])
      .png()
      .toBuffer();

    return result;
  }

  /**
   * Resize a QR code image
   */
  async resize(buffer: Buffer, width: number, height?: number): Promise<Buffer> {
    return sharp(buffer)
      .resize(width, height || width, { fit: 'contain' })
      .png()
      .toBuffer();
  }

  /**
   * Convert image buffer to different format
   */
  async convert(buffer: Buffer, format: 'png' | 'jpeg' | 'webp', quality: number = 90): Promise<Buffer> {
    const image = sharp(buffer);
    switch (format) {
      case 'jpeg':
        return image.jpeg({ quality }).toBuffer();
      case 'webp':
        return image.webp({ quality }).toBuffer();
      case 'png':
      default:
        return image.png().toBuffer();
    }
  }

  /**
   * Get image metadata
   */
  async getMetadata(buffer: Buffer): Promise<sharp.Metadata> {
    return sharp(buffer).metadata();
  }

  /**
   * Add a border around the QR code
   */
  async addBorder(
    buffer: Buffer,
    options: { width?: number; color?: string; padding?: number } = {}
  ): Promise<Buffer> {
    const { width: borderWidth = 4, color = '#16a34a', padding = 16 } = options;
    const metadata = await sharp(buffer).metadata();
    const imgWidth = metadata.width || 300;
    const imgHeight = metadata.height || 300;

    const totalWidth = imgWidth + (padding + borderWidth) * 2;
    const totalHeight = imgHeight + (padding + borderWidth) * 2;

    // Create border SVG
    const borderSvg = `
      <svg width="${totalWidth}" height="${totalHeight}">
        <rect x="0" y="0" width="${totalWidth}" height="${totalHeight}" rx="8" ry="8" fill="white" />
        <rect x="0" y="0" width="${totalWidth}" height="${totalHeight}" rx="8" ry="8" fill="none" stroke="${color}" stroke-width="${borderWidth * 2}" />
      </svg>
    `;

    return sharp(Buffer.from(borderSvg))
      .composite([{
        input: buffer,
        left: padding + borderWidth,
        top: padding + borderWidth,
      }])
      .png()
      .toBuffer();
  }
}
