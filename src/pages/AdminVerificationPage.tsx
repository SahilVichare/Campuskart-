import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const AdminVerificationPage: React.FC = () => {
  const {
    user,
    authLoading,
    verificationRequests,
    approveVerification,
    rejectVerification,
    showToast,
  } = useMarketplace();
  const [rejectNote, setRejectNote] = useState('');

  const isAdmin = Boolean(user && user.role === 'admin');

  return (
    <div className="ck-page-compact">
      <div className="bg-[#F5EFE6] border border-[#DFD4C5] rounded-2xl p-6 sm:p-8 flex items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-white/80 text-[10px] font-bold uppercase tracking-wider text-[#3D281D]">
            <ShieldCheck className="w-3 h-3" /> RESTRICTED ADMIN PORTAL
          </span>
          <h1 className="font-serif-editorial text-3xl font-bold text-[#3D281D] mt-1.5">
            Student Verification Review
          </h1>
          <p className="text-xs text-[#3D281D] mt-1">
            Only authorised administrators can inspect uploaded ID documents and approve or reject
            student verification requests.
          </p>
        </div>
      </div>

      {authLoading ? (
        <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[#7C6B5F]">
          Verifying administrator session...
        </div>
      ) : !user ? (
        <div className="card-editorial rounded-2xl p-8 max-w-md mx-auto text-center space-y-4">
          <Lock className="w-8 h-8 text-[#3D281D] mx-auto" />
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Administrator Sign-In Required
          </h2>
          <p className="text-xs text-[#7C6B5F]">
            Sign in with an authorised Campus Kart administrator account to review student ID
            verification requests.
          </p>
          <Link
            to="/login"
            state={{ from: '/admin-verification' }}
            className="inline-block w-full py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-sm font-semibold"
          >
            Sign In as Administrator
          </Link>
        </div>
      ) : !isAdmin ? (
        <div className="card-editorial rounded-2xl p-8 max-w-md mx-auto text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-[#B93838] mx-auto" />
          <h2 className="font-serif-editorial text-xl font-bold text-[#3D281D]">
            Access Restricted
          </h2>
          <p className="text-xs text-[#7C6B5F]">
            Your account ({user.email}) does not have administrator privileges to review student
            verification documents.
          </p>
          <Link
            to="/dashboard"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#3D281D] text-[#FAF6F0] text-xs font-semibold"
          >
            Back to My Dashboard
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {verificationRequests.length === 0 ? (
            <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[#7C6B5F]">
              No verification requests in queue.
            </div>
          ) : (
            verificationRequests.map((req) => (
              <div key={req.id} className="card-editorial rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-base font-bold text-[#3D281D]">{req.fullName}</p>
                    <p className="text-xs text-[#5E4D42]">
                      {req.college} • {req.degree} ({req.academicYear})
                    </p>
                    <p className="text-[11px] text-[#7C6B5F] mt-1">
                      Document: <span className="font-mono">{req.documentName}</span>
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                      req.status === 'approved'
                        ? 'bg-[#EFE7DC] text-[#3D281D]'
                        : req.status === 'rejected'
                        ? 'bg-[#F3ECE1] text-[#3D281D]'
                        : 'bg-[#F2EBE0] text-[#3D281D]'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {req.status === 'pending' && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFE7DC]">
                    <button
                      type="button"
                      onClick={() => {
                        approveVerification(req.id).catch((err) =>
                          showToast(err instanceof Error ? err.message : 'Approval failed.')
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EFE7DC] border border-[#DFD4C5] text-xs font-bold text-[#3D281D] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve Student
                    </button>
                    <input
                      value={rejectNote}
                      onChange={(e) => setRejectNote(e.target.value)}
                      placeholder="Rejection reason (optional)"
                      className="h-9 px-3 rounded-lg bg-[#FAF6F0] border border-[#E2D7C7] text-xs flex-1 min-w-[180px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        rejectVerification(req.id, rejectNote).catch((err) =>
                          showToast(err instanceof Error ? err.message : 'Rejection failed.')
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F3ECE1] border border-[#DFD4C5] text-xs font-bold text-[#3D281D] cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
