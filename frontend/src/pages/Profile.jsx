import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Store,
  Users,
  Mail,
  Phone,
  Calendar,
  Lock,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Save,
  X,
  Loader2,
  KeyRound,
  Bell,
  Fingerprint
} from 'lucide-react';
import { fetchProfile, updateProfile, changePassword } from '../utils/api';
import DeleteAccountModal from '../components/DeleteAccountModal';
import { cn } from '../utils/cn';

export default function Profile({ user: initialUser, setUser, addToast }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(initialUser);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(false);

  // Edit Personal Information state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phoneNumber: '',
    businessName: '',
    merchantName: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null); // { type: 'success' | 'error', text }

  // Change Password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [changingPass, setChangingPass] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  // Preferences state
  const [loginAlerts, setLoginAlerts] = useState(() => {
    return localStorage.getItem('guardx_pref_login_alerts') !== 'false';
  });
  const [fraudAlerts, setFraudAlerts] = useState(() => {
    return localStorage.getItem('guardx_pref_fraud_alerts') !== 'false';
  });

  // Account deletion modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await fetchProfile();
      if (res.success && res.user) {
        setProfile(res.user);
        setEditForm({
          name: res.user.name || '',
          phoneNumber: res.user.phoneNumber || '',
          businessName: res.user.businessName || '',
          merchantName: res.user.merchantName || res.user.name || ''
        });
        if (setUser) {
          setUser(prev => ({ ...prev, ...res.user }));
        }
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMerchantId = () => {
    if (!profile?.merchantId) return;
    navigator.clipboard.writeText(profile.merchantId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
    if (addToast) addToast(`Merchant ID ${profile.merchantId} copied`, 'info');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);

    try {
      const payload = {
        name: editForm.name.trim(),
        phoneNumber: editForm.phoneNumber.trim() || null
      };

      if (profile?.role === 'merchant') {
        if (editForm.businessName.trim()) payload.businessName = editForm.businessName.trim();
        if (editForm.merchantName.trim()) payload.merchantName = editForm.merchantName.trim();
      }

      const res = await updateProfile(payload);
      if (res.success) {
        setProfile(prev => ({
          ...prev,
          name: payload.name,
          phoneNumber: payload.phoneNumber,
          ...(payload.businessName ? { businessName: payload.businessName } : {}),
          ...(payload.merchantName ? { merchantName: payload.merchantName } : {})
        }));

        if (setUser) {
          setUser(prev => ({
            ...prev,
            name: payload.name,
            phoneNumber: payload.phoneNumber,
            ...(payload.businessName ? { businessName: payload.businessName } : {}),
            ...(payload.merchantName ? { merchantName: payload.merchantName } : {})
          }));
        }

        setProfileMessage({ type: 'success', text: 'Personal information updated successfully.' });
        setIsEditing(false);
        if (addToast) addToast('Profile updated', 'success');
      } else {
        setProfileMessage({ type: 'error', text: res.message || 'Failed to update profile.' });
      }
    } catch {
      setProfileMessage({ type: 'error', text: 'Network error occurred while saving profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (passwordForm.newPassword.length < 8) {
      setPasswordMessage({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setChangingPass(true);

    try {
      const res = await changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
        passwordForm.confirmPassword
      );

      if (res.success) {
        setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        if (addToast) addToast('Password updated successfully', 'success');
      } else {
        setPasswordMessage({ type: 'error', text: res.message || 'Failed to change password.' });
      }
    } catch {
      setPasswordMessage({ type: 'error', text: 'Network error occurred while updating password.' });
    } finally {
      setChangingPass(false);
    }
  };

  const handleToggleLoginAlerts = () => {
    const next = !loginAlerts;
    setLoginAlerts(next);
    localStorage.setItem('guardx_pref_login_alerts', next.toString());
    if (addToast) addToast(`Login notification emails ${next ? 'enabled' : 'disabled'}`, 'info');
  };

  const handleToggleFraudAlerts = () => {
    const next = !fraudAlerts;
    setFraudAlerts(next);
    localStorage.setItem('guardx_pref_fraud_alerts', next.toString());
    if (addToast) addToast(`Security alerts ${next ? 'enabled' : 'disabled'}`, 'info');
  };

  const handleAccountDeleted = () => {
    localStorage.removeItem('trustpay_token');
    localStorage.removeItem('trustpay_user');
    if (setUser) setUser(null);
    navigate('/', { replace: true });
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'Active Member';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Active Member';
    }
  };

  const isMerchant = profile?.role === 'merchant';
  const isGuardian = profile?.role === 'guardian';

  return (
    <div className="space-y-8 font-sans pb-12">
      {/* ── Page Header & Breadcrumbs ────────────────────────────────────────── */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-[#15BCDF]">My Profile</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wider text-[#2b3033] dark:text-white">
          My Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your verified credentials, security defense protocols, and account lifecycle.
        </p>
      </div>

      {/* ── Polished Profile Overview Card ───────────────────────────────────── */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 relative overflow-hidden border border-slate-300/80 dark:border-white/10 shadow-sm">
        {/* Subtle Ambient Cyber Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#15BCDF]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar / Initials with Cyber Ring */}
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-[#15BCDF] via-cyan-500 to-blue-600 text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-[#15BCDF]/20 border-2 border-white/60 dark:border-white/20 shrink-0">
                {profile?.name ? profile.name.slice(0, 2).toUpperCase() : 'GX'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-[#F2F1F0] dark:bg-[#151719] border border-slate-300 dark:border-white/20 flex items-center justify-center shadow-sm">
                {isMerchant ? (
                  <Store className="w-4 h-4 text-[#15BCDF]" />
                ) : isGuardian ? (
                  <Shield className="w-4 h-4 text-indigo-500" />
                ) : (
                  <Users className="w-4 h-4 text-emerald-500" />
                )}
              </div>
            </div>

            {/* Profile Core Data */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider text-[#2b3033] dark:text-white">
                  {profile?.name || 'GuardX User'}
                </h2>

                {/* Role Badge */}
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border',
                    isMerchant
                      ? 'text-[#15BCDF] bg-[#15BCDF]/15 border-[#15BCDF]/30'
                      : isGuardian
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/15 border-indigo-500/30'
                      : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30'
                  )}
                >
                  <ShieldCheck className="w-3 h-3" />
                  {profile?.role || 'User'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {profile?.email || 'No email registered'}
                </span>

                {profile?.createdAt && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Member since {formatDate(profile.createdAt)}
                  </span>
                )}
              </div>

              {/* Merchant ID Highlight Card */}
              {isMerchant && profile?.merchantId && (
                <div className="pt-2 flex items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#15BCDF]/10 border border-[#15BCDF]/30 rounded-lg">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                      Merchant ID:
                    </span>
                    <span className="text-xs font-mono font-black text-[#15BCDF] tracking-wider">
                      {profile.merchantId}
                    </span>
                    <button
                      onClick={handleCopyMerchantId}
                      className="p-1 text-[#15BCDF] hover:text-cyan-400 transition-colors"
                      title="Copy Merchant ID"
                    >
                      {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {profile.upiId && (
                    <span className="hidden sm:inline text-xs font-mono text-slate-400">
                      UPI: {profile.upiId}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick Edit Button */}
          <div className="shrink-0 flex items-center gap-3">
            <button
              onClick={() => {
                setIsEditing(!isEditing);
                setProfileMessage(null);
              }}
              className={cn(
                'btn-chamfered px-5 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm',
                isEditing
                  ? 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-400'
                  : 'bg-[#15BCDF] hover:bg-cyan-500 text-white shadow-[#15BCDF]/20'
              )}
            >
              {isEditing ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Cancel Edit</span>
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Section: Personal Information ───────────────────────────────────── */}
      <div className="glass-card rounded-2xl p-6 sm:p-7 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-[#15BCDF]" />
            <h3 className="text-base font-bold uppercase tracking-wider text-[#2b3033] dark:text-white">
              Personal Information
            </h3>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {isEditing ? 'Editing Mode' : 'Read Only View'}
          </span>
        </div>

        {profileMessage && (
          <div
            className={cn(
              'p-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 border',
              profileMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
            )}
          >
            {profileMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>{profileMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                disabled={!isEditing || savingProfile}
                value={isEditing ? editForm.name : profile?.name || ''}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required
                className="w-full px-4 py-2.5 bg-white/80 dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-xl text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#15BCDF] focus:ring-1 focus:ring-[#15BCDF] disabled:opacity-75 disabled:cursor-not-allowed transition-colors"
              />
            </div>

            {/* Email Address (Immutable / Authenticated) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Email Address</span>
                <span className="text-[9px] text-slate-400 font-normal">Primary Auth</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="w-full px-4 py-2.5 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Phone Number</span>
                {profile?.phoneVerifiedAt && (
                  <span className="text-[9px] text-emerald-500 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </label>
              <input
                type="tel"
                disabled={!isEditing || savingProfile}
                value={isEditing ? editForm.phoneNumber : profile?.phoneNumber || ''}
                onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                placeholder="+919876543210"
                className="w-full px-4 py-2.5 bg-white/80 dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-xl text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#15BCDF] focus:ring-1 focus:ring-[#15BCDF] disabled:opacity-75 disabled:cursor-not-allowed transition-colors"
              />
            </div>

            {/* Role (Immutable Security Anchor) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Account Role</span>
                <span className="text-[9px] text-slate-400 font-normal">Immutable</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  disabled
                  value={profile?.role ? profile.role.toUpperCase() : 'USER'}
                  className="w-full px-4 py-2.5 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl text-sm font-bold uppercase text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            {/* Merchant-Specific Fields */}
            {isMerchant && (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>Merchant ID</span>
                    <span className="text-[9px] text-[#15BCDF] font-bold">Allocated</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={profile?.merchantId || 'ME---'}
                      className="w-full px-4 py-2.5 bg-[#15BCDF]/5 border border-[#15BCDF]/20 rounded-xl text-sm font-mono font-bold text-[#15BCDF] cursor-not-allowed"
                    />
                    <Lock className="w-3.5 h-3.5 text-[#15BCDF] absolute right-3.5 top-3.5 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Business Name
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing || savingProfile}
                    value={isEditing ? editForm.businessName : profile?.businessName || ''}
                    onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })}
                    placeholder="E.g. Apex Security Store"
                    className="w-full px-4 py-2.5 bg-white/80 dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-xl text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#15BCDF] focus:ring-1 focus:ring-[#15BCDF] disabled:opacity-75 disabled:cursor-not-allowed transition-colors"
                  />
                </div>
              </>
            )}
          </div>

          {/* Edit Actions */}
          {isEditing && (
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditForm({
                    name: profile?.name || '',
                    phoneNumber: profile?.phoneNumber || '',
                    businessName: profile?.businessName || '',
                    merchantName: profile?.merchantName || profile?.name || ''
                  });
                }}
                disabled={savingProfile}
                className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-chamfered px-6 py-2.5 bg-[#15BCDF] hover:bg-cyan-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-md shadow-[#15BCDF]/20 transition-all"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* ── Section: Security and Preferences ───────────────────────────────── */}
      <div id="settings" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Verification & Credentials Status */}
        <div className="glass-card rounded-2xl p-6 sm:p-7 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-white/10 pb-4">
            <Fingerprint className="w-5 h-5 text-[#15BCDF]" />
            <h3 className="text-base font-bold uppercase tracking-wider text-[#2b3033] dark:text-white">
              Verification & Security Status
            </h3>
          </div>

          <div className="space-y-3.5">
            {/* Phone Verification */}
            <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs font-bold text-[#2b3033] dark:text-white">Phone Verification</p>
                  <p className="text-[10px] text-slate-400">
                    {profile?.phoneNumber || 'No phone registered'}
                  </p>
                </div>
              </div>
              {profile?.phoneVerifiedAt ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" /> Verified
                </span>
              ) : (
                <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  Unverified
                </span>
              )}
            </div>

            {/* Google SSO Status */}
            <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs font-bold text-[#2b3033] dark:text-white">Google Identity</p>
                  <p className="text-[10px] text-slate-400">OAuth 2.0 Security</p>
                </div>
              </div>
              {profile?.googleLinked ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" /> Linked
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-400 bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded">
                  Not Linked
                </span>
              )}
            </div>

            {/* Password Protection */}
            <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-slate-400" />
                <div>
                  <p className="text-xs font-bold text-[#2b3033] dark:text-white">Password Authentication</p>
                  <p className="text-[10px] text-slate-400">Salted bcrypt security</p>
                </div>
              </div>
              {profile?.hasPassword ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" /> Configured
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-400 bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded">
                  Google SSO
                </span>
              )}
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#15BCDF]" />
              Notification Preferences
            </h4>

            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-xs font-bold text-[#2b3033] dark:text-white">Login Security Alerts</p>
                <p className="text-[10px] text-slate-400">Receive email notification on new sign-in sessions</p>
              </div>
              <button
                type="button"
                onClick={handleToggleLoginAlerts}
                className={cn(
                  'w-11 h-6 rounded-full transition-colors relative p-0.5',
                  loginAlerts ? 'bg-[#15BCDF]' : 'bg-slate-300 dark:bg-slate-700'
                )}
              >
                <div
                  className={cn(
                    'w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                    loginAlerts ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-xs font-bold text-[#2b3033] dark:text-white">Fraud & Risk Alerts</p>
                <p className="text-[10px] text-slate-400">High-priority alerts for suspicious activities</p>
              </div>
              <button
                type="button"
                onClick={handleToggleFraudAlerts}
                className={cn(
                  'w-11 h-6 rounded-full transition-colors relative p-0.5',
                  fraudAlerts ? 'bg-[#15BCDF]' : 'bg-slate-300 dark:bg-slate-700'
                )}
              >
                <div
                  className={cn(
                    'w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
                    fraudAlerts ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="glass-card rounded-2xl p-6 sm:p-7 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-white/10 pb-4">
            <KeyRound className="w-5 h-5 text-[#15BCDF]" />
            <h3 className="text-base font-bold uppercase tracking-wider text-[#2b3033] dark:text-white">
              {profile?.hasPassword ? 'Change Password' : 'Set Account Password'}
            </h3>
          </div>

          {passwordMessage && (
            <div
              className={cn(
                'p-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 border',
                passwordMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
              )}
            >
              {passwordMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              )}
              <span>{passwordMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            {profile?.hasPassword && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                  required
                  disabled={changingPass}
                  className="w-full px-4 py-2.5 bg-white/80 dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-xl text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#15BCDF] focus:ring-1 focus:ring-[#15BCDF] transition-colors"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                disabled={changingPass}
                className="w-full px-4 py-2.5 bg-white/80 dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-xl text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#15BCDF] focus:ring-1 focus:ring-[#15BCDF] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                placeholder="Re-type new password"
                required
                minLength={8}
                disabled={changingPass}
                className="w-full px-4 py-2.5 bg-white/80 dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-xl text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#15BCDF] focus:ring-1 focus:ring-[#15BCDF] transition-colors"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={changingPass}
                className="btn-chamfered w-full py-2.5 bg-slate-800 hover:bg-slate-900 dark:bg-white/10 dark:hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                {changingPass ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Security Password...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── Section: Danger Zone ────────────────────────────────────────────── */}
      <div className="glass-card rounded-2xl p-6 sm:p-7 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-200/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold uppercase tracking-wider text-[#2b3033] dark:text-white">
                Danger Zone
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl leading-relaxed">
                Permanently delete your GuardX account and all associated credentials. Once deleted, your account cannot be recovered.
                {isMerchant && (
                  <span className="block mt-1 text-slate-500 dark:text-slate-400">
                    For merchants: Your merchant database will be wiped and your merchant ID ({profile?.merchantId}) will be released for future allocation.
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            className="btn-chamfered px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition-all shrink-0"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* ── Delete Account Confirmation Modal ──────────────────────────────── */}
      <DeleteAccountModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        user={profile}
        onDeleted={handleAccountDeleted}
        addToast={addToast}
      />
    </div>
  );
}
