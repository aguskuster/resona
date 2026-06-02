import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, beforeEach, describe, it, expect } from 'vitest';
import { AuthScreen } from './Auth';
import type { Strings } from '../i18n';

// Mock the supabase module
vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      signInWithOAuth: vi.fn(),
    },
  },
}));

// Import after mock so we get the mocked version
import { supabase } from '../lib/supabase';

const mockOnAuthed = vi.fn();

// Minimal t object with all keys used by AuthScreen
const t: Strings = {
  appName: 'Resona',
  tagline: 'Tagline',
  continue: 'Continue',
  save: 'Save',
  saved: 'Saved',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  copy: 'Copy',
  copied: 'Copied',
  back: 'Back',
  or: 'or',
  optional: 'optional',
  today: 'Today',
  signIn: 'Iniciar sesión',
  signUp: 'Crear cuenta',
  welcomeBack: 'Welcome back',
  welcomeBackSub: 'Sign in to continue',
  createAccount: 'Create account',
  createAccountSub: 'Join Resona',
  name: 'Name',
  namePh: 'Your name',
  email: 'Email',
  emailPh: 'you@example.com',
  password: 'Password',
  passwordPh: 'At least 8 characters',
  confirmPw: 'Confirm password',
  confirmPwPh: 'Repeat password',
  forgotPw: 'Forgot password?',
  noAccount: "Don't have an account?",
  haveAccount: 'Already have an account?',
  continueGoogle: 'Continue with Google',
  rememberPw: 'Back to sign in',
  recover: 'Recover password',
  recoverSub: 'We will send you a link',
  sendLink: 'Send link',
  checkInbox: 'Check your inbox',
  checkInboxSub: 'We sent a link to your email.',
  pwWeak: 'Weak',
  pwOk: 'Ok',
  pwGood: 'Good',
  pwStrong: 'Strong',
  errEmail: 'Enter a valid email',
  errName: "What's your name?",
  errPwShort: 'Use at least 8 characters',
  errPwMatch: "Passwords don't match",
  errPwReq: 'Enter your password',
  obWelcome: 'Welcome',
  obTitle: 'Let\'s set up',
  obSub: 'Setup subtitle',
  obWrite: 'Write',
  obWriteSub: 'Write subtitle',
  obRecord: 'Record',
  obRecordSub: 'Record subtitle',
  obRole: 'Role',
  obRolePh: 'Your role',
  obAbout: 'About',
  obAboutPh: 'About placeholder',
  obRecPrompt: 'Rec prompt',
  obRecording: 'Recording',
  obTranscribing: 'Transcribing',
  obTranscribed: 'Transcribed',
  obTapToStart: 'Tap to start',
  obTapToStop: 'Tap to stop',
  obFinish: 'Finish',
  obStep: 'Step',
  myMeetings: 'My meetings',
  meetingsCount: (n: number) => `${n} meetings`,
  newMeeting: 'New meeting',
  searchPh: 'Search',
  allTags: 'All tags',
  filterDate: 'Filter by date',
  sortRecent: 'Most recent',
  emptyTitle: 'No meetings',
  emptySub: 'No meetings subtitle',
  emptyCta: 'New meeting',
  noResults: 'No results',
  clearFilters: 'Clear filters',
  nmTitle: 'New meeting',
  nmSub: 'New meeting sub',
  nmDrop: 'Drop',
  nmDropSub: 'Drop sub',
  nmContext: 'Context',
  nmContextPh: 'Context placeholder',
  nmContextHint: 'Context hint',
  nmProcess: 'Process',
  nmReplace: 'Replace',
  nmProcessing: 'Processing',
  nmProcessingSub: 'Processing sub',
  nmStep1: 'Step 1',
  nmStep2: 'Step 2',
  nmStep3: 'Step 3',
  nmStep4: 'Step 4',
  summary: 'Summary',
  keyPoints: 'Key points',
  clientData: 'Client data',
  summarySection: 'Summary',
  keyPointsSection: 'Key points',
  clientDataSection: 'Client data',
  speakers: 'Speakers',
  duration: 'Duration',
  transcript: 'Transcript',
  noTranscript: 'No transcript',
  copyTranscript: 'Copy transcript',
  meeting: 'Meeting',
  meetingDate: 'Meeting date',
  tags: 'Tags',
  addTag: 'Add tag',
  tagPh: 'Tag name',
  deleteConfirm: 'Delete?',
  deleteConfirmSub: 'This action cannot be undone.',
  settingsTitle: 'Settings',
  settingsSub: 'Settings subtitle',
  profileTitle: 'Profile',
  profileName: 'Name',
  profileEmail: 'Email',
  profileRole: 'Role',
  profileAbout: 'About',
  profileSave: 'Save profile',
  langTitle: 'Language',
  themeTitle: 'Theme',
  themeDark: 'Dark',
  themeLight: 'Light',
  themeAuto: 'Auto',
  signOut: 'Sign out',
  signOutConfirm: 'Sign out?',
  signOutConfirmSub: 'You will be signed out.',
  dangerZone: 'Danger zone',
  deleteAccount: 'Delete account',
  deleteAccountConfirm: 'Delete account?',
  deleteAccountConfirmSub: 'This cannot be undone.',
} as unknown as Strings;

function renderAuthScreen() {
  return render(
    <AuthScreen
      t={t}
      lang="en"
      setLang={vi.fn()}
      onAuthed={mockOnAuthed}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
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
      error: { message: 'Invalid login credentials' },
    });

    renderAuthScreen();

    await user.type(screen.getByPlaceholderText(t.emailPh), 'test@example.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'password123');
    await user.click(screen.getByRole('button', { name: t.signIn }));

    await waitFor(() => {
      expect(screen.getByText('Invalid login credentials')).toBeInTheDocument();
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
