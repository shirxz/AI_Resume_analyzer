import fs from 'fs';
import path from 'path';
const pdfParse = require('pdf-parse');

export async function extractTextFromPdf(filePath: string): Promise<string> {
  const absolutePath = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
  const fileBuffer = await fs.promises.readFile(absolutePath);
  const result = await pdfParse(fileBuffer);
  return result.text?.trim() || '';
}
