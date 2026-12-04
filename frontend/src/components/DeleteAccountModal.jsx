import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Lock, ShieldAlert, X, Loader2, Trash2 } from 'lucide-react';
import { deleteAccount } from '../utils/api';

export default function DeleteAccountModal({ isOpen, onClose, user, onDeleted, addToast }) {
  const [confirmation, setConfirmation] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isMerchant = user?.role === 'merchant';
  const hasPassword = Boolean(user?.hasPassword ?? true); // default true unless explicitly known false
  const canSubmit = confirmation.trim() === 'DELETE' && (!hasPassword || password.trim().length > 0) && !loading;

  const handleDelete = async (e) => {
    e.preventDefault();
    if (confirmation.trim() !== 'DELETE') {
      setError('Please type DELETE to confirm.');
      return;
    }
    if (hasPassword && !password) {
      setError('Password is required to confirm account deletion.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await deleteAccount('DELETE', password);
      if (res.success) {
        if (addToast) addToast('Your GuardX account has been permanently deleted.', 'info');
        onDeleted();
      } else {
        setError(res.message || 'Account deletion failed. Verify your password and try again.');
      }
    } catch (err) {
      setError('Network or server error occurred. Your account was not deleted.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={loading ? undefined : onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-lg bg-[#F2F1F0] dark:bg-[#151719] border border-red-500/30 rounded-2xl shadow-2xl overflow-hidden font-sans z-10"
        >
          {/* Top Danger Banner */}
          <div className="h-1.5 w-full bg-gradient-to-r from-red-600 via-red-500 to-amber-500" />

          <div className="p-6 sm:p-7">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-500 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#2b3033] dark:text-white uppercase tracking-wider">
                    Delete your GuardX account?
                  </h3>
                  <p className="text-xs text-red-500 font-bold uppercase tracking-widest mt-0.5">
                    Irreversible Security Action
                  </p>
                </div>
              </div>

              {!loading && (
                <button
                  onClick={onClose}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Explanation Warning Box */}
            <div className="bg-red-500/10 dark:bg-red-950/30 border border-red-500/20 rounded-xl p-4 mb-5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
              <p className="font-bold text-red-600 dark:text-red-400">
                Warning: Permanent Account Termination
              </p>
              <p>
                Deleting your account is permanent. All your security credentials, personal identity mappings, active sessions, and preferences will be permanently wiped.
              </p>

              {isMerchant ? (
                <div className="pt-1.5 border-t border-red-500/20 text-red-700 dark:text-red-300">
                  <p className="font-bold">Merchant Specific Notice:</p>
                  <p className="mt-0.5">
                    Your merchant database and merchant ledger will be terminated. Your merchant ID{' '}
                    <span className="font-mono font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">
                      {user?.merchantId || 'ME---'}
                    </span>{' '}
                    will be released and will become available for reallocation to future newly registered merchants.
                  </p>
                </div>
              ) : user?.role === 'guardian' ? (
                <p className="pt-1.5 border-t border-red-500/20">
                  All active links protecting dependent users and active security alert subscriptions will be detached.
                </p>
              ) : (
                <p className="pt-1.5 border-t border-red-500/20">
                  Your safety reports, scan history, and linked Guardian protections will be removed.
                </p>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/15 border border-red-500/40 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleDelete} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-slate-200 mb-1.5">
                  Type <span className="text-red-500 font-mono">DELETE</span> to confirm
                </label>
                <input
                  type="text"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  placeholder="DELETE"
                  disabled={loading}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-lg text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors uppercase font-mono tracking-wider"
                />
              </div>

              {hasPassword && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-slate-200 mb-1.5">
                    Account Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your account password"
                      disabled={loading}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-white dark:bg-[#1a1c1e] border border-slate-300 dark:border-white/10 rounded-lg text-sm text-[#2b3033] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full sm:w-auto btn-chamfered px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Terminating Account...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Permanently Delete Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
