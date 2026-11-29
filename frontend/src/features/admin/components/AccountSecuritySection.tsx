import React, { useState } from 'react';
import { KeyRound, Mail, Eye, EyeOff } from 'lucide-react';

interface AccountSecuritySectionProps {
  currentEmail?: string;
  onUpdatePassword: (data: { oldPassword: string; newPassword: string }) => Promise<void> | void;
  onUpdateEmail: (newEmail: string) => Promise<void> | void;
}

export const AccountSecuritySection: React.FC<AccountSecuritySectionProps> = ({
  currentEmail = 'admin@ace.exe',
  onUpdatePassword,
  onUpdateEmail,
}) => {
  // Password State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<{ oldPassword?: string; newPassword?: string }>({});
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Email State
  const [newEmail, setNewEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);

  // Password validation
  const validatePassword = () => {
    const errors: { oldPassword?: string; newPassword?: string } = {};

    if (!oldPassword) {
      errors.oldPassword = 'Old password is required';
    }

    if (!newPassword) {
      errors.newPassword = 'New password is required';
    } else if (newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters';
    } else if (oldPassword && oldPassword === newPassword) {
      errors.newPassword = 'New password must be different from old password';
    }

    return errors;
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validatePassword();

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setPasswordErrors({});
    setIsUpdatingPassword(true);

    try {
      await onUpdatePassword({ oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
    } catch {
      setPasswordErrors({ oldPassword: 'Failed to update password. Please check your credentials.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Email validation
  const validateEmail = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return 'New email cannot be empty';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return 'Please enter a valid email address';
    }
    if (currentEmail && trimmed.toLowerCase() === currentEmail.toLowerCase()) {
      return 'New email must be different from current email';
    }
    return null;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateEmail(newEmail);

    if (error) {
      setEmailError(error);
      return;
    }

    setEmailError(null);
    setIsUpdatingEmail(true);

    try {
      await onUpdateEmail(newEmail.trim());
      setNewEmail('');
    } catch {
      setEmailError('Failed to update email. Please try again.');
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  return (
    <section
      aria-label="Account Credentials Management"
      className="w-full rounded-2xl sm:rounded-3xl border border-white/20 bg-transparent p-4 sm:p-6 transition-colors hover:border-white/30 space-y-6 font-mono"
    >
      {/* 1. Update Password Form */}
      <form onSubmit={handlePasswordSubmit} noValidate className="space-y-3.5">
        <div className="flex items-center gap-2 pb-1">
          <KeyRound className="w-4 h-4 text-neutral-400" />
          <h2 className="text-xs sm:text-sm font-semibold tracking-wider text-white uppercase font-mono">
            Update Password
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          {/* Old Password Input */}
          <div className="flex-1 w-full relative">
            <label htmlFor="admin-old-password" className="sr-only">
              Old Password
            </label>
            <div className="relative">
              <input
                id="admin-old-password"
                type={showOldPassword ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => {
                  setOldPassword(e.target.value);
                  if (passwordErrors.oldPassword) {
                    setPasswordErrors((prev) => ({ ...prev, oldPassword: undefined }));
                  }
                }}
                placeholder="Enter old password..."
                className={`w-full rounded-xl border ${
                  passwordErrors.oldPassword
                    ? 'border-rose-500/80 focus:border-rose-500'
                    : 'border-white/20 focus:border-white'
                } bg-transparent px-4 py-2.5 pr-10 text-xs sm:text-sm text-white placeholder:text-neutral-500 font-mono outline-none transition-colors`}
              />
              <button
                type="button"
                onClick={() => setShowOldPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors cursor-pointer focus:outline-none"
                aria-label={showOldPassword ? 'Hide old password' : 'Show old password'}
              >
                {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordErrors.oldPassword && (
              <p className="mt-1 text-[11px] text-rose-400" role="alert">
                {passwordErrors.oldPassword}
              </p>
            )}
          </div>

          {/* New Password Input */}
          <div className="flex-1 w-full relative">
            <label htmlFor="admin-new-password" className="sr-only">
              New Password
            </label>
            <div className="relative">
              <input
                id="admin-new-password"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordErrors.newPassword) {
                    setPasswordErrors((prev) => ({ ...prev, newPassword: undefined }));
                  }
                }}
                placeholder="Enter new password..."
                className={`w-full rounded-xl border ${
                  passwordErrors.newPassword
                    ? 'border-rose-500/80 focus:border-rose-500'
                    : 'border-white/20 focus:border-white'
                } bg-transparent px-4 py-2.5 pr-10 text-xs sm:text-sm text-white placeholder:text-neutral-500 font-mono outline-none transition-colors`}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors cursor-pointer focus:outline-none"
                aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordErrors.newPassword && (
              <p className="mt-1 text-[11px] text-rose-400" role="alert">
                {passwordErrors.newPassword}
              </p>
            )}
          </div>

          {/* Update Button */}
          <button
            type="submit"
            disabled={isUpdatingPassword}
            className="w-full sm:w-auto shrink-0 rounded-xl border border-white/30 hover:border-white bg-transparent px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-white transition-all cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5"
          >
            {isUpdatingPassword ? 'Updating...' : 'Update'}
          </button>
        </div>
      </form>

      {/* Divider */}
      <div className="border-t border-white/10" />

      {/* 2. Update Email Form */}
      <form onSubmit={handleEmailSubmit} noValidate className="space-y-3.5">
        <div className="flex items-center gap-2 pb-1">
          <Mail className="w-4 h-4 text-neutral-400" />
          <h2 className="text-xs sm:text-sm font-semibold tracking-wider text-white uppercase font-mono">
            Update Email
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          {/* New Email Input */}
          <div className="flex-1 w-full relative">
            <label htmlFor="admin-new-email" className="sr-only">
              New Email Address
            </label>
            <div className="relative">
              <input
                id="admin-new-email"
                type="email"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value);
                  if (emailError) setEmailError(null);
                }}
                placeholder={`Enter new email... (${currentEmail})`}
                className={`w-full rounded-xl border ${
                  emailError
                    ? 'border-rose-500/80 focus:border-rose-500'
                    : 'border-white/20 focus:border-white'
                } bg-transparent px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-neutral-500 font-mono outline-none transition-colors`}
              />
            </div>
            {emailError && (
              <p className="mt-1 text-[11px] text-rose-400" role="alert">
                {emailError}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isUpdatingEmail}
            className="w-full sm:w-auto shrink-0 rounded-xl border border-white/30 hover:border-white bg-transparent px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-white transition-all cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/5"
          >
            {isUpdatingEmail ? 'Updating...' : 'Update'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default AccountSecuritySection;
