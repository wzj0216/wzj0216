import { getDataloom } from '@lark-apaas/client-toolkit/dataloom';
import { getDefaultBucketId } from '@lark-apaas/client-toolkit/tools/storage';

export interface StoredFile {
  name: string;
  mime: string;
  size: number;
  url: string;
  filePath: string;
  bucketId: string;
}

export async function uploadToStorage(file: File): Promise<StoredFile> {
  const dataloom = await getDataloom();
  const bucket = dataloom.storage.from(getDefaultBucketId());
  const { data, error } = await bucket.uploadFile(file);
  if (error) {
    const raw = 'error_msg' in error ? error.error_msg : 'message' in error ? error.message : '';
    throw new Error(typeof raw === 'string' && raw.trim() ? raw : '文件上传失败');
  }
  if (!data) throw new Error('文件上传失败：未返回数据');
  return {
    name: file.name,
    mime: file.type,
    size: file.size,
    url: data.download_url,
    filePath: data.file_path,
    bucketId: data.bucket_id,
  };
}
