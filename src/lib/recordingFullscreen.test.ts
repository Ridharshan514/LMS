import { describe, expect, it, vi } from 'vitest';
import { toggleRecordingFullscreen } from './recordingFullscreen';

const container = (extra = {}) => ({ querySelector: () => null, ...extra }) as unknown as HTMLElement;
const doc = (extra = {}) => ({ fullscreenElement: null, ...extra }) as unknown as Document;

describe('recording fullscreen compatibility', () => {
    it('uses standard fullscreen when available', async () => {
        const requestFullscreen = vi.fn().mockResolvedValue(undefined);
        expect(await toggleRecordingFullscreen(container({ requestFullscreen }), doc())).toBe('native');
        expect(requestFullscreen).toHaveBeenCalledOnce();
    });

    it('uses the Safari element API without the standard API', async () => {
        const webkitRequestFullscreen = vi.fn();
        expect(await toggleRecordingFullscreen(container({ webkitRequestFullscreen }), doc())).toBe('native');
        expect(webkitRequestFullscreen).toHaveBeenCalledOnce();
    });

    it('uses native iPhone video fullscreen when element fullscreen is unavailable', async () => {
        const webkitEnterFullscreen = vi.fn();
        const el = container({ querySelector: () => ({ webkitEnterFullscreen }) });
        expect(await toggleRecordingFullscreen(el, doc({ fullscreenEnabled: false }))).toBe('native');
        expect(webkitEnterFullscreen).toHaveBeenCalledOnce();
    });

    it('falls back to theater for an iframe on an unsupported browser', async () => {
        expect(await toggleRecordingFullscreen(container(), doc({ fullscreenEnabled: false }))).toBe('theater');
    });

    it('handles synchronous Safari errors without throwing', async () => {
        expect(await toggleRecordingFullscreen(container({ requestFullscreen: () => { throw new TypeError('Unavailable'); } }), doc())).toBe('theater');
    });

    it('handles rejected fullscreen requests', async () => {
        expect(await toggleRecordingFullscreen(container({ requestFullscreen: vi.fn().mockRejectedValue(new Error('Denied')) }), doc())).toBe('theater');
    });

    it('exits prefixed Safari fullscreen safely', async () => {
        const webkitExitFullscreen = vi.fn();
        expect(await toggleRecordingFullscreen(container(), doc({ webkitFullscreenElement: {}, webkitExitFullscreen }))).toBe('exited');
        expect(webkitExitFullscreen).toHaveBeenCalledOnce();
    });
});