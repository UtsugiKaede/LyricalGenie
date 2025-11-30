export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface LrcData {
  content: string;
  filename: string;
}

export interface AudioMetadata {
  name: string;
  type: string;
  size: number;
  duration?: number;
}