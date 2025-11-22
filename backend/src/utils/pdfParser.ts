import pdfParse from 'pdf-parse';
import fs from 'fs/promises';

export async function parsePDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function parseTXT(filePath: string): Promise<string> {
  try {
    const text = await fs.readFile(filePath, 'utf-8');
    return text;
  } catch (error) {
    throw new Error(`Failed to parse TXT: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function parseDocument(filePath: string, originalName?: string): Promise<string> {
  // Try to get extension from original filename first, then from filePath
  let extension: string | undefined;
  
  if (originalName) {
    extension = originalName.split('.').pop()?.toLowerCase();
  }
  
  if (!extension) {
    extension = filePath.split('.').pop()?.toLowerCase();
  }
  
  // If still no extension, try to detect by file content
  if (!extension || (extension !== 'pdf' && extension !== 'txt')) {
    try {
      const buffer = await fs.readFile(filePath);
      // Check PDF magic number (%PDF)
      if (buffer.slice(0, 4).toString() === '%PDF') {
        return await parsePDF(filePath);
      }
      // Otherwise, try as text
      return await parseTXT(filePath);
    } catch (error) {
      throw new Error(`Unsupported file format. Expected PDF or TXT file.`);
    }
  }
  
  if (extension === 'pdf') {
    return await parsePDF(filePath);
  } else if (extension === 'txt') {
    return await parseTXT(filePath);
  } else {
    throw new Error(`Unsupported file format: ${extension}. Expected PDF or TXT.`);
  }
}

