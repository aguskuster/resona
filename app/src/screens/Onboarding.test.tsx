import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { vi, beforeEach, describe, it, expect } from 'vitest';
import { Onboarding } from './Onboarding';
import { RESONA_I18N } from '../i18n';

// Hoist mock state so we can manipulate it per-test
const mockUpsert = vi.fn().mockResolvedValue({ error: null });
const mockFromBuilder = { upsert: mockUpsert };

// Mock the supabase module
vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'uid-1' } }, error: null }),
      updateUser: vi.fn(),
    },
    from: vi.fn(() => mockFromBuilder),
  },
}));

import { supabase } from '../lib/supabase';

const t = RESONA_I18N.es;

const mockUser = {
  name: 'Jane',
  email: 'j@x.co',
  profile: { role: '', about: '' },
};

function renderOnboarding(onDone = vi.fn()) {
  return render(
    <Onboarding
      t={t}
      lang="es"
      setLang={vi.fn()}
      user={mockUser}
      onDone={onDone}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  // Reset default mocks after clearAllMocks
  vi.mocked(supabase.auth.getUser).mockResolvedValue({
    data: { user: { id: 'uid-1' } },
    error: null,
  } as any);
  mockUpsert.mockResolvedValue({ error: null });
});

describe('Onboarding', () => {
  it('clicking_listo_upserts_profile_and_calls_onDone', async () => {
    const onDone = vi.fn();
    renderOnboarding(onDone);

    // Fill in role
    fireEvent.change(screen.getByPlaceholderText(t.obRolePh), {
      target: { value: 'Developer' },
    });

    // Fill in about
    fireEvent.change(screen.getByPlaceholderText(t.obAboutPh), {
      target: { value: 'I build apps' },
    });

    // Click the Listo button
    fireEvent.click(screen.getByRole('button', { name: new RegExp(t.obFinish) }));

    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('profiles');
      expect(mockUpsert).toHaveBeenCalledWith({
        id: 'uid-1',
        name: 'Jane',
        role: 'Developer',
        about: 'I build apps',
        lang: 'es',
      });
    });

    await waitFor(() => {
      expect(onDone).toHaveBeenCalledWith({
        role: 'Developer',
        about: 'I build apps',
      });
    });
  });

  it('shows_localized_error_when_upsert_fails', async () => {
    const onDone = vi.fn();

    // Override upsert to return an error
    mockUpsert.mockResolvedValue({
      error: { code: 'foo', message: 'Server error' },
    });

    renderOnboarding(onDone);

    // Fill in role
    fireEvent.change(screen.getByPlaceholderText(t.obRolePh), {
      target: { value: 'Developer' },
    });

    // Fill in about
    fireEvent.change(screen.getByPlaceholderText(t.obAboutPh), {
      target: { value: 'I build apps' },
    });

    // Click the Listo button
    fireEvent.click(screen.getByRole('button', { name: new RegExp(t.obFinish) }));

    await waitFor(() => {
      expect(screen.getByText(t.errAuthGeneric)).toBeInTheDocument();
    });

    expect(onDone).not.toHaveBeenCalled();
  });
});
