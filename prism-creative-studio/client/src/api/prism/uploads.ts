import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type { UploadDto } from '@shared/api.interface';

export interface CreateUploadBody {
  name: string;
  mime?: string;
  size?: number;
  url: string;
  filePath?: string;
  bucketId?: string;
}

export async function listUploads(): Promise<UploadDto[]> {
  const response = await axiosForBackend.get('/api/prism/uploads');
  return response.data.items;
}

export async function createUpload(body: CreateUploadBody): Promise<UploadDto> {
  const response = await axiosForBackend.post('/api/prism/uploads', body);
  return response.data;
}

export async function deleteUpload(id: string): Promise<{ id: string }> {
  const response = await axiosForBackend.delete(`/api/prism/uploads/${id}`);
  return response.data;
}
