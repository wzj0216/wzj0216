import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { toast } from 'sonner';
import type { ProjectDto } from '@shared/api.interface';
import {
  PROJECT_KINDS,
  PROJECT_KIND_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  isProjectKind,
  isProjectStatus,
} from '@shared/api.interface';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@client/src/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@client/src/components/ui/form';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import { Button } from '@client/src/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { useCreateProject, useUpdateProject } from '@client/src/hooks/prism/usePrismData';
import { getErrorMessage } from '@client/src/lib/errors';

const projectFormSchema = z.object({
  name: z.string().trim().min(1, '请输入项目名称').max(160, '项目名称不能超过 160 个字符'),
  description: z.string().max(2000, '项目描述不能超过 2000 个字符'),
  kind: z.enum(PROJECT_KINDS),
  status: z.enum(PROJECT_STATUSES),
});

type ProjectFormInput = z.input<typeof projectFormSchema>;
type ProjectFormOutput = z.output<typeof projectFormSchema>;

const EMPTY_VALUES: ProjectFormInput = {
  name: '',
  description: '',
  kind: 'mixed',
  status: 'draft',
};

export interface ProjectFormDialogProps {
  open: boolean;
  project: ProjectDto | null;
  onClose: () => void;
}

const ProjectFormDialog = ({ open, project, onClose }: ProjectFormDialogProps) => {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const form = useForm<ProjectFormInput, unknown, ProjectFormOutput>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      project
        ? {
            name: project.name,
            description: project.description ?? '',
            kind: project.kind,
            status: project.status,
          }
        : EMPTY_VALUES,
    );
  }, [open, project, form]);

  const isPending = createProject.isPending || updateProject.isPending;

  const onSubmit: SubmitHandler<ProjectFormOutput> = async (data) => {
    const description = data.description.trim();
    try {
      if (project) {
        await updateProject.mutateAsync({
          id: project.id,
          body: {
            name: data.name,
            description: description ? description : null,
            kind: data.kind,
            status: data.status,
          },
        });
        toast.success('项目已更新');
      } else {
        await createProject.mutateAsync({
          name: data.name,
          description: description ? description : undefined,
          kind: data.kind,
          status: data.status,
        });
        toast.success('项目已创建');
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, project ? '更新项目失败' : '创建项目失败'));
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent className="border-border/70 bg-card/95 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-[18px]">
            {project ? '编辑项目' : '新建项目'}
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            {project
              ? '调整项目名称、描述、类型与阶段状态。'
              : '给一批创作资产一个归属，之后可在资产库按项目检索。'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    项目名称 <span aria-hidden="true" className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="例如：城市夜景短片" className="h-9" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>项目描述</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="一句话说明这个项目要做什么（可选）"
                      className="min-h-20 resize-none text-[13px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-wrap gap-3">
              <FormField
                control={form.control}
                name="kind"
                render={({ field }) => (
                  <FormItem className="min-w-0 flex-1">
                    <FormLabel>项目类型</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) =>
                        field.onChange(isProjectKind(value) ? value : 'mixed')
                      }
                    >
                      <FormControl>
                        <SelectTrigger className="h-9 w-full" aria-label="项目类型">
                          <SelectValue placeholder="选择类型" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PROJECT_KINDS.map((kind) => (
                          <SelectItem key={kind} value={kind}>
                            {PROJECT_KIND_LABELS[kind]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="min-w-0 flex-1">
                    <FormLabel>项目状态</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) =>
                        field.onChange(isProjectStatus(value) ? value : 'draft')
                      }
                    >
                      <FormControl>
                        <SelectTrigger className="h-9 w-full" aria-label="项目状态">
                          <SelectValue placeholder="选择状态" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PROJECT_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {PROJECT_STATUS_LABELS[status]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
                取消
              </Button>
              <Button type="submit" disabled={isPending}>
                {project ? '保存修改' : '创建项目'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectFormDialog;
