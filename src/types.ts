export interface PDFTool {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  icon: string; // Lucide icon name
  category: ToolCategory;
  popular: boolean;
  color: string; // Tailwind accent colors
}

export type ToolCategory =
  | 'frequent'
  | 'compress'
  | 'merge'
  | 'split'
  | 'convert'
  | 'images'
  | 'ocr'
  | 'security'
  | 'editing';

export interface FileHistoryItem {
  id: string;
  fileName: string;
  toolName: string;
  timestamp: number;
  fileSize: number;
  status: 'completed' | 'failed' | 'processing';
  downloadUrl?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description: string;
}

export interface CompressSettings {
  targetSizeMb: number;
  isCustom: boolean;
  quality: number; // 0.1 to 1.0
  dpi: number; // 72 to 300
}

export interface WatermarkSettings {
  type: 'text' | 'image';
  text: string;
  imageFile: File | null;
  opacity: number; // 0 to 1
  rotation: number; // 0 to 360
  fontSize: number;
  color: string;
  position: 'top-left' | 'top-center' | 'top-right' | 'center-left' | 'center' | 'center-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

export interface ImageToPdfSettings {
  pageSize: 'a4' | 'letter' | 'legal' | 'custom';
  customWidth: number;
  customHeight: number;
  margin: 'none' | 'small' | 'normal';
  orientation: 'portrait' | 'landscape';
  quality: number;
}
