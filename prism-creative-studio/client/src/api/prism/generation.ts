import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type { TextAssistResponse, WorkDto } from '@shared/api.interface';

export interface GenerateImageBody {
  prompt: string;
  ratio: string;
  style?: string;
  mode: 'text' | 'image';
  referenceUploadIds?: string[];
  title?: string;
  projectId?: string | null;
  templateId?: string;
}

export async function generateImage(body: GenerateImageBody): Promise<WorkDto> {
  const response = await axiosForBackend.post('/api/prism/generate/image', body);
  return response.data;
}

export async function generateFrame(body: {
  prompt: string;
  ratio: string;
  style?: string;
  referenceUploadIds?: string[];
}): Promise<{ imageUrl: string }> {
  const response = await axiosForBackend.post('/api/prism/generate/frame', body);
  return response.data;
}

export async function generateVoice(body: {
  text: string;
  voiceType: string;
  speedRatio: string;
  title: string;
  projectId?: string | null;
}): Promise<WorkDto> {
  const response = await axiosForBackend.post('/api/prism/generate/voice', body);
  return response.data;
}

export async function assistText(body: { prompt: string }): Promise<TextAssistResponse> {
  const response = await axiosForBackend.post('/api/prism/generate/text', body);
  return response.data;
}
