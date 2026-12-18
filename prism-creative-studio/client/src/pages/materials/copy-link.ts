import { toast } from 'sonner';

export async function copyLink(url: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(url);
    toast.success('链接已复制', { description: '可直接粘贴到提示词或外部工具中' });
  } catch {
    toast.error('复制失败，请在大图预览中手动复制');
  }
}
