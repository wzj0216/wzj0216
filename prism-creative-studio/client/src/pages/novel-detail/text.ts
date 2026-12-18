/** 小说编辑器共用的小工具 */

export const countWords = (text: string): number => text.replace(/\s+/gu, '').length;

export function lastParagraph(text: string): string {
  const trimmed = text.replace(/\s+$/u, '');
  if (!trimmed) return '';
  const start = trimmed.lastIndexOf('\n');
  return (start >= 0 ? trimmed.slice(start + 1) : trimmed).trim();
}
