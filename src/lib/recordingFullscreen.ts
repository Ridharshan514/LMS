type FullscreenVideo = HTMLVideoElement & {
    webkitEnterFullscreen?: () => void;
};

type FullscreenContainer = HTMLElement & {
    webkitRequestFullscreen?: () => void | Promise<void>;
};

type FullscreenDocument = Document & {
    webkitFullscreenElement?: Element | null;
    webkitExitFullscreen?: () => void | Promise<void>;
};

export const recordingFullscreenElement = (doc: FullscreenDocument) =>
    doc.fullscreenElement || doc.webkitFullscreenElement || null;

/** Unsupported or rejected native requests fall back without interrupting playback. */
export async function toggleRecordingFullscreen(
    container: FullscreenContainer,
    doc: FullscreenDocument,
): Promise<'native' | 'theater' | 'exited'> {
    if (recordingFullscreenElement(doc)) {
        try {
            if (typeof doc.exitFullscreen === 'function') await doc.exitFullscreen();
            else if (typeof doc.webkitExitFullscreen === 'function') await doc.webkitExitFullscreen();
            else return 'theater';
            return 'exited';
        } catch {
            return 'theater';
        }
    }

    try {
        if (doc.fullscreenEnabled !== false && typeof container.requestFullscreen === 'function') {
            await container.requestFullscreen();
            return 'native';
        }
        if (typeof container.webkitRequestFullscreen === 'function') {
            await container.webkitRequestFullscreen();
            return 'native';
        }
        const video = container.querySelector<FullscreenVideo>('video');
        if (typeof video?.webkitEnterFullscreen === 'function') {
            video.webkitEnterFullscreen();
            return 'native';
        }
    } catch {
        // Native fullscreen may be blocked by Safari or by the embedding page.
    }
    return 'theater';
}