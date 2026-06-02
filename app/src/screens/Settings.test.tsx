import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { vi, beforeEach, describe, it, expect } from 'vitest';
import { Settings } from './Settings';
import { RESONA_I18N } from '../i18n';
import { ToastHost } from '../ui/Toast';

// Mock the supabase module
const eq = vi.fn().mockResolvedValue({ error: null });
const update = vi.fn(() => ({ eq }));
const upsert = vi.fn().mockResolvedValue({ error: null });
const fromBuilder = { update, upsert };

vi.mock('../lib/supabase', () => {
  return {
    supabase: {
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'uid-1' } }, error: null }),
        updateUser: vi.fn().mockResolvedValue({ error: null }),
      },
      from: vi.fn(() => fromBuilder),
    },
  };
});

import { supabase } from '../lib/supabase';

const t = RESONA_I18N.es;

const mockUser = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  profile: { role: 'Developer', about: 'I build things' },
};

function renderSettings(onUpdateUser = vi.fn()) {
  return render(
    <ToastHost>
      <Settings
        t={t}
        user={mockUser}
        onUpdateUser={onUpdateUser}
        onBack={vi.fn()}
        onLogout={vi.fn()}
      />
    </ToastHost>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  // Reset default mocks
  (supabase.auth.getUser as ReturnType<typeof vi.fn>).mockResolvedValue({
    data: { user: { id: 'uid-1' } },
    error: null,
  });
  (supabase.auth.updateUser as ReturnType<typeof vi.fn>).mockResolvedValue({ error: null });
  eq.mockResolvedValue({ error: null });
  update.mockImplementation(() => ({ eq }));
});

describe('Settings', () => {
  it('personal_save_updates_profiles_and_calls_onUpdateUser', async () => {
    const onUpdateUser = vi.fn();
    renderSettings(onUpdateUser);

    // Find name field and change it
    const nameInput = screen.getByDisplayValue('Jane Doe');
    fireEvent.change(nameInput, { target: { value: 'Jane Smith' } });

    // Click the first Save button (Personal section)
    const saveButtons = screen.getAllByRole('button', { name: new RegExp(t.save) });
    fireEvent.click(saveButtons[0]);

    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('profiles');
      expect(update).toHaveBeenCalledWith({ name: 'Jane Smith' });
      expect(eq).toHaveBeenCalledWith('id', 'uid-1');
    });

    await waitFor(() => {
      expect(onUpdateUser).toHaveBeenCalledWith({
        name: 'Jane Smith',
        email: 'jane@example.com',
      });
    });
  });

  it('personal_save_calls_updateUser_when_email_changed', async () => {
    const onUpdateUser = vi.fn();
    renderSettings(onUpdateUser);

    // Change name
    const nameInput = screen.getByDisplayValue('Jane Doe');
    fireEvent.change(nameInput, { target: { value: 'Jane Smith' } });

    // Change email
    const emailInput = screen.getByDisplayValue('jane@example.com');
    fireEvent.change(emailInput, { target: { value: 'new@example.com' } });

    // Click the first Save button (Personal section)
    const saveButtons = screen.getAllByRole('button', { name: new RegExp(t.save) });
    fireEvent.click(saveButtons[0]);

    // profiles.update should be called BEFORE auth.updateUser (safer ordering)
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('profiles');
      expect(update).toHaveBeenCalledWith({ name: 'Jane Smith' });
      expect(eq).toHaveBeenCalledWith('id', 'uid-1');
    });

    await waitFor(() => {
      expect(supabase.auth.updateUser).toHaveBeenCalledWith({ email: 'new@example.com' });
    });

    await waitFor(() => {
      expect(onUpdateUser).toHaveBeenCalledWith({
        name: 'Jane Smith',
        email: 'new@example.com',
      });
    });
  });

  it('personal_save_shows_email_verify_pending_when_email_changed', async () => {
    renderSettings();

    // Change email only (name stays the same)
    const emailInput = screen.getByDisplayValue('jane@example.com');
    fireEvent.change(emailInput, { target: { value: 'new@example.com' } });

    const saveButtons = screen.getAllByRole('button', { name: new RegExp(t.save) });
    fireEvent.click(saveButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(t.emailVerifyPending)).toBeInTheDocument();
    });
  });

  it('profile_save_updates_role_and_about', async () => {
    const onUpdateUser = vi.fn();
    renderSettings(onUpdateUser);

    // Change role
    const roleInput = screen.getByDisplayValue('Developer');
    fireEvent.change(roleInput, { target: { value: 'Designer' } });

    // Change about (textarea)
    const aboutInput = screen.getByDisplayValue('I build things');
    fireEvent.change(aboutInput, { target: { value: 'I design things' } });

    // Click the second Save button (Profile section)
    const saveButtons = screen.getAllByRole('button', { name: new RegExp(t.save) });
    fireEvent.click(saveButtons[1]);

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({ role: 'Designer', about: 'I design things' });
      expect(eq).toHaveBeenCalledWith('id', 'uid-1');
    });

    await waitFor(() => {
      expect(onUpdateUser).toHaveBeenCalledWith({
        profile: { role: 'Designer', about: 'I design things' },
      });
    });
  });

  it('password_save_calls_updateUser_with_new_password', async () => {
    const { container } = renderSettings();

    // Find password inputs by type
    const pwInputs = container.querySelectorAll('input[type="password"]');
    fireEvent.change(pwInputs[0], { target: { value: 'oldpassword' } });
    fireEvent.change(pwInputs[1], { target: { value: 'newpassword123' } });

    // Click Change password button
    const changePwButton = screen.getByRole('button', { name: new RegExp(t.changePw) });
    fireEvent.click(changePwButton);

    await waitFor(() => {
      expect(supabase.auth.updateUser).toHaveBeenCalledWith({ password: 'newpassword123' });
    });
  });

  it('password_save_shows_localized_error_on_weak_password', async () => {
    (supabase.auth.updateUser as ReturnType<typeof vi.fn>).mockResolvedValue({
      error: { code: 'weak_password', message: 'Password too weak' },
    });

    const { container } = renderSettings();

    const pwInputs = container.querySelectorAll('input[type="password"]');
    fireEvent.change(pwInputs[0], { target: { value: 'oldpassword' } });
    fireEvent.change(pwInputs[1], { target: { value: 'weakpass' } });

    const changePwButton = screen.getByRole('button', { name: new RegExp(t.changePw) });
    fireEvent.click(changePwButton);

    await waitFor(() => {
      expect(screen.getByText(t.errAuthWeakPassword)).toBeInTheDocument();
    });
  });
});
