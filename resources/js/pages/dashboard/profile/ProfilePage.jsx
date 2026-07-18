// ─── Profile Settings Page ────────────────────────────────────────────────
// Lets the logged-in user update their display name, email, and password.

import { useState } from 'react';
import { useAuthStore } from '../../../store/useAuthStore';
import { useAlertStore } from '../../../store/useAlertStore';
import { SectionHeader, Button, Card, Avatar } from '../../../components/ui/index';
import { useUpdateMyProfile, useChangePassword } from '../../../hooks/useApi';
import { Camera, Eye, EyeOff, Lock, Mail, Save, User } from 'lucide-react';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '../../../lib/cloudinary';

export const ProfilePage = () => {
    const { user } = useAuthStore();
    const { success, error } = useAlertStore();
    const updateProfile = useUpdateMyProfile();
    const changePasswordMutation = useChangePassword();

    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(user?.email ?? '');

    const [currentPw, setCurrentPw] = useState('');
    const [newPw, setNewPw] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);

    const saveProfile = async () => {
        if (!name.trim()) { error('Invalid', 'Display name cannot be empty.'); return; }
        try {
            await updateProfile.mutateAsync({ fullName: name, email });
        } catch {
            error('Save Failed', 'Could not update your profile. Please try again.');
            return;
        }
        success('Profile Updated', 'Your display name and email have been saved.');
    };

    const changePassword = async () => {
        if (!currentPw) { error('Missing', 'Enter your current password.'); return; }
        if (newPw.length < 8) { error('Too Short', 'New password must be at least 8 characters.'); return; }
        if (newPw !== confirmPw) { error('Mismatch', 'New password and confirmation do not match.'); return; }
        try {
            await changePasswordMutation.mutateAsync({
                currentPassword: currentPw,
                newPassword: newPw,
            });
            success('Password Changed', 'Your password has been updated successfully.');
            setCurrentPw(''); setNewPw(''); setConfirmPw('');
        } catch {
            // Error toast handled by mutation's onError
        }
    };

    const onAvatarUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!isCloudinaryConfigured()) {
            error('Cloudinary Not Configured', 'Set Cloudinary keys first to enable avatar uploads.');
            return;
        }

        setAvatarUploading(true);
        try {
            const avatarUrl = await uploadImageToCloudinary(file, 'brewtracks/avatars');
            await updateProfile.mutateAsync({ fullName: name, avatarUrl });
            success('Avatar Updated', 'Your profile photo has been uploaded.');
        } catch (err) {
            error('Upload Failed', err.message ?? 'Avatar upload failed.');
        } finally {
            setAvatarUploading(false);
            e.target.value = '';
        }
    };

    return (
        <div className="space-y-5 page-enter max-w-xl">
            <SectionHeader title="Profile Settings" subtitle="Manage your account details and password" />

            {/* Avatar + identity */}
            <Card>
                <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Account Info</h2>

                {/* Avatar preview */}
                <div className="flex items-center gap-4 mb-5">
                    <div className="relative">
                        <Avatar name={name || user?.name} size="lg" />
                        <button
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white"
                            style={{ background: 'var(--color-primary)' }}
                            title="Upload avatar"
                            onClick={() => document.getElementById('avatar-upload-input')?.click()}
                            disabled={avatarUploading}
                        >
                            <Camera size={11} />
                        </button>
                        <input
                            id="avatar-upload-input"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={onAvatarUpload}
                        />
                    </div>
                    <div>
                        <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{name || '—'}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{email || '—'}</p>
                        {avatarUploading && (
                            <p className="text-xs text-slate-400 mt-1">Uploading avatar...</p>
                        )}
                    </div>
                </div>

                {/* Name field */}
                <div className="space-y-3">
                    <div>
                        <label htmlFor="profile-display-name" className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Display Name
                        </label>
                        <div className="relative">
                            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                            <input
                                id="profile-display-name"
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Your full name"
                                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                                style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                            />
                        </div>
                    </div>

                    {/* Email field */}
                    <div>
                        <label htmlFor="profile-email" className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                            <input
                                id="profile-email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                                style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                            />
                        </div>
                    </div>

                    <Button variant="brand" size="sm" leftIcon={<Save size={13} />} onClick={saveProfile}>
                        Save Changes
                    </Button>
                </div>
            </Card>

            {/* Change password */}
            <Card>
                <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Change Password</h2>

                <div className="space-y-3">
                    {[
                        { label: 'Current Password', value: currentPw, set: setCurrentPw, show: showCurrent, toggle: () => setShowCurrent(v => !v) },
                        { label: 'New Password', value: newPw, set: setNewPw, show: showNew, toggle: () => setShowNew(v => !v) },
                        { label: 'Confirm New Password', value: confirmPw, set: setConfirmPw, show: showConfirm, toggle: () => setShowConfirm(v => !v) },
                    ].map(({ label, value, set, show, toggle }) => (
                        <div key={label}>
                            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</label>
                            <div className="relative">
                                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                                <input
                                    type={show ? 'text' : 'password'}
                                    value={value}
                                    onChange={e => set(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-9 pr-10 py-2.5 rounded-xl text-sm outline-none"
                                    style={{ background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}
                                />
                                <button
                                    type="button"
                                    onClick={toggle}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                    style={{ color: 'var(--text-muted)' }}
                                >
                                    {show ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </div>
                        </div>
                    ))}

                    {newPw && newPw.length < 8 && (
                        <p className="text-xs" style={{ color: 'var(--color-error)' }}>Password must be at least 8 characters.</p>
                    )}
                    {confirmPw && newPw !== confirmPw && (
                        <p className="text-xs" style={{ color: 'var(--color-error)' }}>Passwords do not match.</p>
                    )}

                    <Button variant="brand" size="sm" leftIcon={<Lock size={13} />} onClick={changePassword}>
                        Update Password
                    </Button>
                </div>
            </Card>
        </div>
    );
};
