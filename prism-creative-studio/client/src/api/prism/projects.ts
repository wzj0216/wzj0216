import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import type { ProjectDto } from '@shared/api.interface';

export async function listProjects(): Promise<ProjectDto[]> {
  const response = await axiosForBackend.get('/api/prism/projects');
  return response.data;
}

export async function createProject(body: {
  name: string;
  description?: string;
  kind?: string;
  status?: string;
  coverUrl?: string;
}): Promise<ProjectDto> {
  const response = await axiosForBackend.post('/api/prism/projects', body);
  return response.data;
}

export async function updateProject(
  id: string,
  body: {
    name?: string;
    description?: string | null;
    kind?: string;
    status?: string;
    coverUrl?: string | null;
  },
): Promise<ProjectDto> {
  const response = await axiosForBackend.patch(`/api/prism/projects/${id}`, body);
  return response.data;
}

export async function deleteProject(id: string): Promise<{ id: string }> {
  const response = await axiosForBackend.delete(`/api/prism/projects/${id}`);
  return response.data;
}
