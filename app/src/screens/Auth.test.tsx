import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach, describe, it, expect } from 'vitest';
import { AuthScreen } from './Auth';
import { RESONA_I18N } from '../i18n';
import { RESONA_SEED } from '../seed';

// Mock the supabase module
vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      signInWithOAuth: vi.fn(),
    },
    from: vi.fn(),
  },
}));

// Import after mock so we get the mocked version
import { supabase } from '../lib/supabase';

const t = RESONA_I18N.es;

const mockOnAuthed = vi.fn();

function renderAuthScreen({ onAuthed = mockOnAuthed }: { onAuthed?: (p: { name: string; email: string; isNew: boolean }) => void } = {}) {
  return render(
    <AuthScreen
      t={t}
      lang="es"
      setLang={vi.fn()}
      onAuthed={onAuthed}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  // Provide a default no-op for supabase.from so existing tests don't crash
  // when the register flow calls seedDemoMeetings after a successful signUp.
  vi.mocked(supabase.from).mockReturnValue({ insert: vi.fn().mockResolvedValue({ error: null }) } as any);
});

describe('AuthScreen – login', () => {
  it('login_calls_signInWithPassword_and_onAuthed_on_success', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '123', user_metadata: { name: 'Test User' }, email: 'test@example.com' };
    (supabase.auth.signInWithPassword as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { user: mockUser, session: {} },
      error: null,
    });

    renderAuthScreen();

    await user.type(screen.getByPlaceholderText(t.emailPh), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'password123');
    await user.click(screen.getByRole('button', { name: t.signIn }));

    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(mockOnAuthed).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        isNew: false,
      });
    });
  });

  it('login_shows_error_on_supabase_error', async () => {
    const user = userEvent.setup();
    (supabase.auth.signInWithPassword as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'invalid_credentials', message: 'Invalid login credentials' },
    });

    renderAuthScreen();

    await user.type(screen.getByPlaceholderText(t.emailPh), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'password123');
    await user.click(screen.getByRole('button', { name: t.signIn }));

    await waitFor(() => {
      expect(screen.getByText(t.errAuthInvalidCredentials)).toBeInTheDocument();
    });

    expect(mockOnAuthed).not.toHaveBeenCalled();
  });
});

describe('AuthScreen – register', () => {
  it('register_calls_signUp_with_name_in_metadata', async () => {
    const user = userEvent.setup();
    const mockUser = { id: '456', user_metadata: { name: 'Jane Doe' }, email: 'jane@example.com' };
    (supabase.auth.signUp as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { user: mockUser, session: {} },
      error: null,
    });

    renderAuthScreen();

    // Switch to register mode
    await user.click(screen.getByText(t.signUp));

    await user.type(screen.getByPlaceholderText(t.namePh), 'Jane Doe');
    await user.type(screen.getByPlaceholderText(t.emailPh), 'jane@example.com');
    await user.type(screen.getByPlaceholderText(t.passwordPh), 'Password1!');
    await user.type(screen.getByPlaceholderText(t.confirmPwPh), 'Password1!');
    await user.click(screen.getByRole('button', { name: t.signUp }));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'jane@example.com',
        password: 'Password1!',
        options: { data: { name: 'Jane Doe' } },
      });
      expect(mockOnAuthed).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@example.com',
        isNew: true,
      });
    });
  });

  it('register_shows_localized_error_when_user_already_exists', async () => {
    vi.mocked(supabase.auth.signUp).mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'user_already_exists', message: 'User already registered', status: 422, name: 'AuthApiError' },
    } as any);

    const onAuthed = vi.fn();
    renderAuthScreen({ onAuthed });
    // switch to register
    fireEvent.click(screen.getByText(t.signUp));
    // fill and submit
    fireEvent.change(screen.getByPlaceholderText(t.namePh), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText(t.emailPh), { target: { value: 'jane@example.com' } });
    // password fields — both required
    fireEvent.change(screen.getByPlaceholderText(t.passwordPh), { target: { value: 'Password1!' } });
    fireEvent.change(screen.getByPlaceholderText(t.confirmPwPh), { target: { value: 'Password1!' } });
    fireEvent.click(screen.getByRole('button', { name: t.signUp }));

    // assert localized error is on the email field, not the raw English message
    await waitFor(() => {
      expect(screen.getByText(t.errAuthUserExists)).toBeInTheDocument();
    });
    expect(onAuthed).not.toHaveBeenCalled();
  });

  it('register_calls_seedDemoMeetings_with_new_user_id_before_onAuthed', async () => {
    // Mock signUp to return a user
    vi.mocked(supabase.auth.signUp).mockResolvedValue({
      data: { user: { id: 'new-user-uid', email: 'new@example.com' } as any, session: null },
      error: null,
    });

    // Mock the from().insert() chain that seedDemoMeetings uses
    const insertSpy = vi.fn().mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ insert: insertSpy } as any);

    const onAuthed = vi.fn();
    renderAuthScreen({ onAuthed });

    // Switch to register mode
    fireEvent.click(screen.getByText(t.signUp));

    // Fill form fields
    fireEvent.change(screen.getByPlaceholderText(t.namePh), { target: { value: 'New User' } });
    fireEvent.change(screen.getByPlaceholderText(t.emailPh), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(t.passwordPh), { target: { value: 'Password1!' } });
    fireEvent.change(screen.getByPlaceholderText(t.confirmPwPh), { target: { value: 'Password1!' } });
    fireEvent.click(screen.getByRole('button', { name: t.signUp }));

    await waitFor(() => expect(onAuthed).toHaveBeenCalled());

    // Seed insert should have been called once
    expect(supabase.from).toHaveBeenCalledWith('meetings');
    expect(insertSpy).toHaveBeenCalledTimes(1);
    // The rows passed should be 4 (RESONA_SEED length)
    const rows = insertSpy.mock.calls[0][0];
    expect(rows).toHaveLength(RESONA_SEED.length);
    // Owner should be the new user
    expect(rows[0].owner).toBe('new-user-uid');
  });
});

describe('AuthScreen – recover', () => {
  it('recover_calls_resetPasswordForEmail_and_switches_to_sent', async () => {
    const user = userEvent.setup();
    (supabase.auth.resetPasswordForEmail as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {},
      error: null,
    });

    renderAuthScreen();

    // Switch to recover mode by clicking "Forgot password?"
    await user.click(screen.getByText(t.forgotPw));

    await user.type(screen.getByPlaceholderText(t.emailPh), 'test@example.com');
    await user.click(screen.getByRole('button', { name: t.sendLink }));

    await waitFor(() => {
      expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith('test@example.com');
      expect(screen.getByText(t.checkInbox)).toBeInTheDocument();
    });
  });
});
