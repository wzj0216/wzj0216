interface ApiErrorPayload {
  response?: {
    data?: {
      error?: {
        message?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };
      message?: string;
    };
  };
  message?: string;
}

export function getErrorMessage(error: unknown, fallback = '操作失败，请稍后重试'): string {
  if (typeof error !== 'object' || error === null) return fallback;
  const payload = error as ApiErrorPayload;
  const apiError = payload.response?.data?.error;
  const message = apiError?.message ?? payload.response?.data?.message;
  if (message && message.trim()) return message;
  const fieldErrors = apiError?.fieldErrors;
  if (fieldErrors) {
    const first = Object.values(fieldErrors).find(
      (items): items is string[] => Array.isArray(items) && items.length > 0,
    );
    if (first) return first[0];
  }
  if (payload.message && payload.message.trim() && !payload.message.includes('status code')) {
    return payload.message;
  }
  return fallback;
}
