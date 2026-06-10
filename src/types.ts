/**
 * @easypayment/qr-code-generator
 * TypeScript interfaces for the QR Code Generator package
 */

export interface QRCodeOptions {
  /** Data to encode in the QR code (URL, text, etc.) */
  data: string;
  /** Output format: 'png' | 'svg' | 'dataurl' | 'buffer' (default: 'png') */
  format?: 'png' | 'svg' | 'dataurl' | 'buffer';
  /** QR code width in pixels (default: 300) */
  width?: number;
  /** Error correction level: 'L' | 'M' | 'Q' | 'H' (default: 'M') */
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  /** Margin around the QR code in modules (default: 4) */
  margin?: number;
  /** Foreground color (default: '#000000') */
  color?: {
    dark?: string;
    light?: string;
  };
  /** QR code version (1-40, auto-detect if not specified) */
  version?: number;
}

export interface LogoOptions {
  /** Path or Buffer to the logo image */
  source: string | Buffer;
  /** Logo size as percentage of QR code size (default: 0.25 = 25%) */
  sizeRatio?: number;
  /** Border/padding around logo in pixels (default: 10) */
  padding?: number;
  /** Background color for logo area (default: '#FFFFFF') */
  backgroundColor?: string;
  /** Border radius for logo container (default: 8) */
  borderRadius?: number;
}

export interface BatchOptions {
  /** Array of QR code data strings or options */
  items: (string | QRCodeOptions)[];
  /** Default options applied to all items */
  defaults?: Omit<QRCodeOptions, 'data'>;
  /** Whether to include logos on all QR codes */
  logo?: LogoOptions;
  /** Output format for all items (default: 'png') */
  format?: QRCodeOptions['format'];
  /** Concurrent processing limit (default: 5) */
  concurrency?: number;
}

export interface BatchResult {
  /** Array of generated QR code results */
  results: QRCodeResult[];
  /** Number of successfully generated QR codes */
  successCount: number;
  /** Number of failed QR codes */
  failureCount: number;
  /** Total processing time in ms */
  totalTime: number;
}

export interface QRCodeResult {
  /** The data that was encoded */
  data: string;
  /** QR code as Buffer (for png/buffer format) */
  buffer?: Buffer;
  /** QR code as SVG string */
  svg?: string;
  /** QR code as data URL */
  dataUrl?: string;
  /** Output file path if saved */
  filePath?: string;
  /** Whether generation was successful */
  success: boolean;
  /** Error message if failed */
  error?: string;
}

export interface PDFLayout {
  /** Page size: 'A4' | 'Letter' | 'Legal' (default: 'A4') */
  pageSize?: 'A4' | 'Letter' | 'Legal';
  /** Page orientation: 'portrait' | 'landscape' (default: 'portrait') */
  orientation?: 'portrait' | 'landscape';
  /** QR codes per page (default: 6) */
  codesPerPage?: number;
  /** Margin around each QR code in points (default: 20) */
  margin?: number;
  /** Title on each page */
  title?: string;
  /** Subtitle below the title */
  subtitle?: string;
  /** Whether to show labels below QR codes (default: true) */
  showLabels?: boolean;
  /** Font size for labels (default: 10) */
  labelFontSize?: number;
  /** Header font size (default: 18) */
  headerFontSize?: number;
  /** Background color for header (default: '#16a34a') */
  headerColor?: string;
  /** Whether to add page numbers (default: true) */
  pageNumbers?: boolean;
  /** Custom footer text */
  footerText?: string;
}

export interface PDFOptions {
  /** QR code data items */
  items: (string | QRCodeOptions)[];
  /** PDF layout configuration */
  layout?: PDFLayout;
  /** Logo to overlay on QR codes */
  logo?: LogoOptions;
  /** Output file path */
  outputPath: string;
  /** Default QR code options */
  defaults?: Omit<QRCodeOptions, 'data'>;
}

export interface PaymentQRData {
  /** Easy Payment merchant ID */
  merchantId: string;
  /** Payment amount */
  amount: number;
  /** Currency code */
  currency: string;
  /** Order/reference ID */
  orderId: string;
  /** Payment description */
  description?: string;
  /** Easy Payment API base URL */
  apiBaseUrl?: string;
}
