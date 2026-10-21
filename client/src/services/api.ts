export class RequestError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`/api${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok)
      throw new RequestError(
        result.message || 'Something went wrong. Please try again.',
        result.code || 'REQUEST_ERROR',
        response.status,
      );
    return result as T;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(
      'We could not connect. Keep this page open and try again. Your answers are still here.',
      'NETWORK_ERROR',
      0,
    );
  } finally {
    clearTimeout(timeout);
  }
}
