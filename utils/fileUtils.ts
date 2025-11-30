export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data-URL declaration (e.g., "data:audio/mp3;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const downloadLrcFile = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  // Ensure filename ends with .lrc
  const downloadName = filename.endsWith('.lrc') 
    ? filename 
    : `${filename.replace(/\.[^/.]+$/, "")}.lrc`;

  link.href = url;
  link.download = downloadName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// --- LRC Parsing Utilities ---

export interface LrcLine {
  id: string;
  timestamp: string; // [mm:ss.xx]
  text: string;
}

export const parseLrcContent = (content: string): LrcLine[] => {
  const lines = content.split('\n');
  const parsed: LrcLine[] = [];
  
  // Regex to match standard LRC timestamps: [mm:ss.xx] or [mm:ss.xxx]
  const timeRegex = /\[(\d{2}:\d{2}\.\d{2,3})\](.*)/;

  lines.forEach((line) => {
    const match = line.match(timeRegex);
    if (match) {
      parsed.push({
        id: crypto.randomUUID(),
        timestamp: match[1],
        text: match[2].trim()
      });
    } else if (line.trim() !== "") {
        // Keep non-timestamped lines (metadata) attached to a null timestamp or handled differently
        // For this editor, we'll try to preserve them or attach them to 00:00.00
        // But for simplicity of the visual editor, we usually focus on lyrics.
        // Let's create a line with empty timestamp if needed, or skip.
        // We will skip non-timestamped lines for the visual editor to prevent breaking the flow,
        // but users can edit them in Raw mode.
    }
  });

  return parsed;
};

export const stringifyLrcContent = (lines: LrcLine[]): string => {
  return lines
    .map(line => `[${line.timestamp}] ${line.text}`)
    .join('\n');
};