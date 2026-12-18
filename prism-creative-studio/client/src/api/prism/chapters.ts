import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type { ChapterDto } from '@shared/api.interface';

export async function listChapters(workId: string): Promise<ChapterDto[]> {
  const response = await axiosForBackend.get(`/api/prism/works/${workId}/chapters`);
  return response.data.items;
}

export async function createChapter(
  workId: string,
  body: { title?: string; content?: string },
): Promise<ChapterDto> {
  const response = await axiosForBackend.post(`/api/prism/works/${workId}/chapters`, body);
  return response.data;
}

export async function updateChapter(
  id: string,
  body: { title?: string; content?: string; position?: number },
): Promise<ChapterDto> {
  const response = await axiosForBackend.patch(`/api/prism/chapters/${id}`, body);
  return response.data;
}

export async function deleteChapter(id: string): Promise<{ id: string }> {
  const response = await axiosForBackend.delete(`/api/prism/chapters/${id}`);
  return response.data;
}
