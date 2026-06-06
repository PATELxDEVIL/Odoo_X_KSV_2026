import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, Sparkles } from 'lucide-react';

const Login = () => {
    const { login, token, user } = useAuth();
    const navigate = useNavigate();
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isForgot, setIsForgot] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // If already logged in, redirect
    if (token && user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Authentication failed. Verify credentials.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleForgotSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        setTimeout(() => {
            setSuccess(`Simulated password reset email sent to ${email}. Check storage logs!`);
            setSubmitting(false);
        }, 1000);
    };

    const loadDemoCredentials = (demoEmail) => {
        setEmail(demoEmail);
        setPassword('password');
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
            {/* Background Glows */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
            
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-xs font-semibold mb-4">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>VendorBridge ERP Workspace</span>
                </div>
                <h2 className="text-4xl font-extrabold font-heading bg-gradient-to-r from-indigo-300 via-indigo-200 to-violet-300 bg-clip-text text-transparent">
                    {isForgot ? 'Reset Password' : 'Sign In'}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                    {isForgot ? 'Enter your email to request a reset link.' : 'Access your procurement and bidding panel.'}
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
                <div className="glass-panel py-8 px-6 shadow-2xl rounded-2xl border border-slate-800/80 sm:px-10">
                    
                    {error && (
                        <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs flex items-center gap-2 mb-4">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs flex items-center gap-2 mb-4">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{success}</span>
                        </div>
                    )}

                    {!isForgot ? (
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                        <Mail className="w-4 h-4" />
                                    </span>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@company.com"
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => { setIsForgot(true); setError(''); setSuccess(''); }}
                                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                        <Lock className="w-4 h-4" />
                                    </span>
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    {submitting ? 'Authenticating...' : 'Sign In'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <form className="space-y-6" onSubmit={handleForgotSubmit}>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                        <Mail className="w-4 h-4" />
                                    </span>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@company.com"
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    {submitting ? 'Sending Request...' : 'Send Reset Link'}
                                </button>
                            </div>

                            <div className="text-center pt-2">
                                <button
                                    type="button"
                                    onClick={() => { setIsForgot(false); setError(''); setSuccess(''); }}
                                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                                >
                                    &larr; Back to Sign In
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="mt-6 text-center">
                        <p className="text-xs text-slate-500">
                            Don't have an account?{' '}
                            <Link to="/signup" className="font-semibold text-indigo-400 hover:text-indigo-300">
                                Register as Vendor
                            </Link>
                        </p>
                    </div>

                    {/* Demo credentials helper */}
                    {!isForgot && (
                        <div className="mt-8 pt-6 border-t border-slate-800/80">
                            <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-3 text-center">
                                Or Load Demo Accounts
                            </h4>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <button
                                    onClick={() => loadDemoCredentials('procurement@vendorbridge.com')}
                                    className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-slate-300 transition-colors text-[11px] truncate text-left cursor-pointer"
                                >
                                    💼 Procurement Officer
                                </button>
                                <button
                                    onClick={() => loadDemoCredentials('vendor@vendorbridge.com')}
                                    className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-slate-300 transition-colors text-[11px] truncate text-left cursor-pointer"
                                >
                                    🏭 Active Vendor
                                </button>
                                <button
                                    onClick={() => loadDemoCredentials('manager@vendorbridge.com')}
                                    className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-slate-300 transition-colors text-[11px] truncate text-left cursor-pointer"
                                >
                                    📈 Approver Manager
                                </button>
                                <button
                                    onClick={() => loadDemoCredentials('admin@vendorbridge.com')}
                                    className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-slate-300 transition-colors text-[11px] truncate text-left cursor-pointer"
                                >
                                    🔑 System Admin
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
