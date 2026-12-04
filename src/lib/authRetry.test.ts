import { describe, expect, it } from 'vitest';
import { authRetryDelay, retryPasswordSignIn } from './authRetry';

describe('exam-time shared-network login resilience', () => {
    it('backs off rate-limited password sign-ins and recovers without changing credentials', async () => {
        let calls = 0;
        const waits: number[] = [];
        const result = await retryPasswordSignIn(async () => ({ error: ++calls < 4 ? { message: 'Request rate limit reached' } : null }), async ms => { waits.push(ms); });
        expect(result.error).toBeNull();
        expect(calls).toBe(4);
        expect(waits[0]).toBeGreaterThanOrEqual(2000);
        expect(waits[1]).toBeGreaterThanOrEqual(4000);
        expect(waits[2]).toBeGreaterThanOrEqual(8000);
    });
    it('does not retry incorrect credentials', () => {
        expect(authRetryDelay('Invalid login credentials', 0, 0)).toBeNull();
    });
    it('bounds rate-limit retries rather than spinning indefinitely', () => {
        expect(authRetryDelay('Request rate limit reached', 4, 0)).toBe(32000);
        expect(authRetryDelay('Request rate limit reached', 5, 0)).toBeNull();
    });
});