import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type {
  CreateWorkRequest,
  OverviewDto,
  UpdateWorkRequest,
  WorkDto,
  WorkListQuery,
} from '@shared/api.interface';

export async function fetchOverview(): Promise<OverviewDto> {
  const response = await axiosForBackend.get('/api/prism/overview');
  return response.data;
}

export async function listWorks(query: WorkListQuery = {}): Promise<WorkDto[]> {
  const response = await axiosForBackend.get('/api/prism/works', { params: query });
  return response.data.items;
}

export async function fetchWork(id: string): Promise<WorkDto> {
  const response = await axiosForBackend.get(`/api/prism/works/${id}`);
  return response.data;
}

export async function createWork(body: CreateWorkRequest): Promise<WorkDto> {
  const response = await axiosForBackend.post('/api/prism/works', body);
  return response.data;
}

export async function updateWork(id: string, body: UpdateWorkRequest): Promise<WorkDto> {
  const response = await axiosForBackend.patch(`/api/prism/works/${id}`, body);
  return response.data;
}

export async function deleteWork(id: string): Promise<{ id: string }> {
  const response = await axiosForBackend.delete(`/api/prism/works/${id}`);
  return response.data;
}
