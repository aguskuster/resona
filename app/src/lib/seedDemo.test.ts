import { describe, it, expect, vi, beforeEach } from 'vitest';
import { seedDemoMeetings } from './seedDemo';
import { RESONA_SEED } from '../seed';

// mock supabase
const mockInsert = vi.fn();
vi.mock('./supabase', () => ({
  supabase: { from: vi.fn(() => ({ insert: mockInsert })) },
}));

describe('seedDemoMeetings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInsert.mockResolvedValue({ error: null });
  });

  it('inserts one row per seed meeting', async () => {
    await seedDemoMeetings('uid-1');
    expect(mockInsert).toHaveBeenCalledTimes(1);
    const rows = mockInsert.mock.calls[0][0];
    expect(rows).toHaveLength(RESONA_SEED.length); // 4
  });

  it('strips client-side id so postgres generates UUIDs', async () => {
    await seedDemoMeetings('uid-1');
    const rows = mockInsert.mock.calls[0][0];
    for (const row of rows) {
      expect(row).not.toHaveProperty('id');
    }
  });

  it('sets owner on every row', async () => {
    await seedDemoMeetings('uid-42');
    const rows = mockInsert.mock.calls[0][0];
    for (const row of rows) {
      expect(row.owner).toBe('uid-42');
    }
  });

  it('does not throw when insert fails', async () => {
    mockInsert.mockResolvedValue({ error: { message: 'fail' } });
    await expect(seedDemoMeetings('uid-1')).resolves.toBeUndefined();
  });
});
