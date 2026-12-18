import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type { WorkDto } from '@shared/api.interface';

export async function generateComicStructure(body: {
  story: string;
  title?: string;
  projectId?: string | null;
}): Promise<WorkDto> {
  const response = await axiosForBackend.post('/api/prism/comic/structure', body);
  return response.data;
}

export async function generateShotImage(
  workId: string,
  shotIndex: number,
  extraPrompt?: string,
): Promise<WorkDto> {
  const response = await axiosForBackend.post(
    `/api/prism/comic/${workId}/shots/${shotIndex}/image`,
    { extraPrompt },
  );
  return response.data;
}
