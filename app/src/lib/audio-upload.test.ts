import { describe, it, expect, vi, beforeEach } from 'vitest';
import { uploadAudio } from './audio-upload';

const mockUpload = vi.fn();
vi.mock('./supabase', () => ({
  supabase: { storage: { from: vi.fn(() => ({ upload: mockUpload })) } },
}));

// Stub Web Audio so readDuration resolves to 0 in jsdom
beforeEach(() => {
  vi.clearAllMocks();
  mockUpload.mockResolvedValue({ error: null });
  (window as any).AudioContext = class {
    decodeAudioData() { return Promise.resolve({ duration: 123.4 }); }
    close() {}
  };
});

describe('uploadAudio', () => {
  it('uploads to <uid>/<uuid>.<ext> path', async () => {
    const file = new File(['x'], 'meeting.mp3', { type: 'audio/mpeg' });
    const { path } = await uploadAudio(file, 'uid-1');
    expect(path).toMatch(/^uid-1\/[0-9a-f-]{36}\.mp3$/);
    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  it('returns the duration read from the file', async () => {
    const file = new File(['x'], 'meeting.mp3', { type: 'audio/mpeg' });
    const { durSecs } = await uploadAudio(file, 'uid-1');
    expect(durSecs).toBe(123); // rounded from 123.4
  });

  it('throws when upload errors', async () => {
    mockUpload.mockResolvedValue({ error: { message: 'quota exceeded' } });
    const file = new File(['x'], 'meeting.mp3', { type: 'audio/mpeg' });
    await expect(uploadAudio(file, 'uid-1')).rejects.toThrow();
  });
});
