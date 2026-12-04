type FetchResult = { id: string; ok: boolean; data?: string };

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchResource(
  id: string,
  delayMs: number,
  shouldFail = false,
): Promise<FetchResult> {
  await wait(delayMs);

  if (shouldFail) {
    throw new Error(`Request failed for ${id}`);
  }

  return { id, ok: true, data: `payload-${id}` };
}

export async function runSequential(): Promise<FetchResult[]> {
  const a = await fetchResource("A", 100);
  const b = await fetchResource("B", 120);
  return [a, b];
}

export async function runConcurrent(): Promise<FetchResult[]> {
  return Promise.all([fetchResource("A", 100), fetchResource("B", 120)]);
}

export async function runSettled(): Promise<
  Array<PromiseSettledResult<FetchResult>>
> {
  return Promise.allSettled([
    fetchResource("A", 100),
    fetchResource("B", 40, true),
  ]);
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  initialBackoffMs = 50,
): Promise<T> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt < retries) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      attempt += 1;
      if (attempt < retries) {
        await wait(initialBackoffMs * 2 ** (attempt - 1));
      }
    }
  }

  throw lastError;
}
