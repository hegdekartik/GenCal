export interface CalendarMonth {
  index: number; // 0-11
  name: string;
  imageFile: File | null;
  previewUrl: string | null;
  generatedImageUrl: string | null;
  status: 'empty' | 'ready' | 'processing' | 'done' | 'error';
}

export interface ArtStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  thumbnailUrl: string;
}

export interface ProcessingState {
  isGenerating: boolean;
  currentMonthIndex: number;
  progress: number; // 0-100
  completedCount: number;
}
