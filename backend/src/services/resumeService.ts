import { createResume, findResumesByUser } from '../repositories/resumeRepository';
import { findUserById } from '../repositories/userRepository';
import { extractTextFromPdf } from '../utils/pdfParser';

export class ResumeService {
  async uploadResume(userId: string, filename: string, filePath: string) {
    const user = await findUserById(userId);
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    let extractedText: string | undefined;
    try {
      extractedText = await extractTextFromPdf(filePath);
    } catch (error) {
      console.error('Failed to parse uploaded resume PDF:', error);
      extractedText = undefined;
    }

    return createResume({
      filename,
      filePath,
      status: 'uploaded',
      textSummary: extractedText,
      user,
    });
  }

  async listUserResumes(userId: string) {
    return findResumesByUser(userId);
  }
}
