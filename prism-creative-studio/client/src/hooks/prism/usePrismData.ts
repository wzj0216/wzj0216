import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateWorkRequest,
  TextAssistResponse,
  UpdateWorkRequest,
  UploadDto,
  WorkDto,
  WorkListQuery,
} from '@shared/api.interface';
import * as worksApi from '@client/src/api/prism/works';
import * as projectsApi from '@client/src/api/prism/projects';
import * as uploadsApi from '@client/src/api/prism/uploads';
import * as generationApi from '@client/src/api/prism/generation';
import * as comicApi from '@client/src/api/prism/comic';
import * as chaptersApi from '@client/src/api/prism/chapters';
import { uploadToStorage } from '@client/src/lib/storage';

export const prismKeys = {
  all: ['prism'] as const,
  overview: ['prism', 'overview'] as const,
  works: (query: WorkListQuery) => ['prism', 'works', query] as const,
  work: (id: string) => ['prism', 'work', id] as const,
  projects: ['prism', 'projects'] as const,
  uploads: ['prism', 'uploads'] as const,
  chapters: (workId: string) => ['prism', 'chapters', workId] as const,
};

export function useOverview() {
  return useQuery({ queryKey: prismKeys.overview, queryFn: worksApi.fetchOverview });
}

export function useWorks(query: WorkListQuery = {}) {
  return useQuery({ queryKey: prismKeys.works(query), queryFn: () => worksApi.listWorks(query) });
}

export function useWork(id: string | null) {
  return useQuery({
    queryKey: prismKeys.work(id ?? ''),
    queryFn: () => worksApi.fetchWork(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useProjects() {
  return useQuery({ queryKey: prismKeys.projects, queryFn: projectsApi.listProjects });
}

export function useUploads() {
  return useQuery({ queryKey: prismKeys.uploads, queryFn: uploadsApi.listUploads });
}

export function useChapters(workId: string | null) {
  return useQuery({
    queryKey: prismKeys.chapters(workId ?? ''),
    queryFn: () => chaptersApi.listChapters(workId ?? ''),
    enabled: Boolean(workId),
  });
}

function useInvalidatePrism() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: prismKeys.all });
}

export function useCreateWork() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (body: CreateWorkRequest) => worksApi.createWork(body),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useUpdateWork() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (input: { id: string; body: UpdateWorkRequest }) =>
      worksApi.updateWork(input.id, input.body),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useDeleteWork() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (id: string) => worksApi.deleteWork(id),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useCreateProject() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: projectsApi.createProject,
    retry: false,
    onSuccess: invalidate,
  });
}

export function useUpdateProject() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (input: {
      id: string;
      body: {
        name?: string;
        description?: string | null;
        kind?: string;
        status?: string;
        coverUrl?: string | null;
      };
    }) => projectsApi.updateProject(input.id, input.body),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useDeleteProject() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (id: string) => projectsApi.deleteProject(id),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useUploadAssets() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: async (files: File[]): Promise<UploadDto[]> => {
      const created: UploadDto[] = [];
      for (let index = 0; index < files.length; index += 1) {
        if (index > 0) {
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        const stored = await uploadToStorage(files[index]);
        const record = await uploadsApi.createUpload({
          name: stored.name,
          mime: stored.mime,
          size: stored.size,
          url: stored.url,
          filePath: stored.filePath,
          bucketId: stored.bucketId,
        });
        created.push(record);
      }
      return created;
    },
    retry: false,
    onSuccess: invalidate,
  });
}

export function useDeleteUpload() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (id: string) => uploadsApi.deleteUpload(id),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useGenerateImage() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (body: generationApi.GenerateImageBody) => generationApi.generateImage(body),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useGenerateFrame() {
  return useMutation({
    mutationFn: (body: {
      prompt: string;
      ratio: string;
      style?: string;
      referenceUploadIds?: string[];
    }) => generationApi.generateFrame(body),
    retry: false,
  });
}

export function useGenerateVoice() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (body: {
      text: string;
      voiceType: string;
      speedRatio: string;
      title: string;
      projectId?: string | null;
    }) => generationApi.generateVoice(body),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useTextAssist() {
  return useMutation({
    mutationFn: (body: { prompt: string }): Promise<TextAssistResponse> =>
      generationApi.assistText(body),
    retry: false,
  });
}

export function useGenerateComic() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (body: { story: string; title?: string; projectId?: string | null }) =>
      comicApi.generateComicStructure(body),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useGenerateShotImage() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (input: { workId: string; shotIndex: number; extraPrompt?: string }): Promise<WorkDto> =>
      comicApi.generateShotImage(input.workId, input.shotIndex, input.extraPrompt),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useCreateChapter() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (input: { workId: string; title?: string; content?: string }) =>
      chaptersApi.createChapter(input.workId, { title: input.title, content: input.content }),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useUpdateChapter() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (input: { id: string; title?: string; content?: string; position?: number }) =>
      chaptersApi.updateChapter(input.id, {
        title: input.title,
        content: input.content,
        position: input.position,
      }),
    retry: false,
    onSuccess: invalidate,
  });
}

export function useDeleteChapter() {
  const invalidate = useInvalidatePrism();
  return useMutation({
    mutationFn: (id: string) => chaptersApi.deleteChapter(id),
    retry: false,
    onSuccess: invalidate,
  });
}
