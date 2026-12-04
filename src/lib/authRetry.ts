/** Bounded backoff also covers shared-network auth bursts; increasing DB size does not remove these limits. */
export function authRetryDelay(message: string, attempt: number, jitter = Math.random()) {
    const rateLimited = /request rate limit|too many requests|over_request_rate_limit/i.test(message);
    if (rateLimited) return attempt < 5 ? 2000 * 2 ** attempt + Math.floor(jitter * 1500) : null;
    const transient = /context deadline exceeded|request timed out|database error querying schema|unexpected_failure|server is busy|timeout/i.test(message);
    return transient && attempt < 1 ? 800 : null;
}

export async function retryPasswordSignIn<T extends { error: { message: string } | null }>(
    operation: () => Promise<T>,
    wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)),
) {
    for (let attempt = 0; ; attempt++) {
        const result = await operation();
        if (!result.error) return result;
        const delay = authRetryDelay(result.error.message, attempt);
        if (delay === null) return result;
        await wait(delay);
    }
}