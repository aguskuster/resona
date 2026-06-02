import { supabase } from './supabase';

/** Read MP3/M4A/WAV duration in seconds via Web Audio API. */
export async function readDuration(file: File): Promise<number> {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return 0;
  const ctx = new Ctx();
  try {
    const buf = await file.arrayBuffer();
    const audio = await ctx.decodeAudioData(buf);
    return Math.round(audio.duration);
  } finally {
    ctx.close();
  }
}

/**
 * Upload an audio file to the user's private folder in the 'audio' bucket.
 * Returns the storage path (e.g. "<uid>/<uuid>.mp3") and the file's duration in seconds.
 */
export async function uploadAudio(
  file: File,
  userId: string,
): Promise<{ path: string; durSecs: number }> {
  const durSecs = await readDuration(file).catch(() => 0);
  const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('audio').upload(path, file, {
    contentType: file.type || 'audio/mpeg',
    upsert: false,
  });
  if (error) throw error;
  return { path, durSecs };
}
