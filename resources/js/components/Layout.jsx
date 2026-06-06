import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import { Bell, Sparkles, X, Info } from 'lucide-react';
import axios from 'axios';

const Layout = () => {
    const { user, token, loading } = useAuth();
    const [toasts, setToasts] = useState([]);
    const [highestLogId, setHighestLogId] = useState(0);

    // Real-Time Notification Polling
    useEffect(() => {
        if (!token || !user || user.role === 'vendor') return;

        let isFirstLoad = true;

        const pollLogs = async () => {
            try {
                const res = await axios.get('/activity-logs');
                const logs = res.data;

                if (logs.length > 0) {
                    const maxId = Math.max(...logs.map(l => l.id));

                    if (isFirstLoad) {
                        setHighestLogId(maxId);
                        isFirstLoad = false;
                    } else if (maxId > highestLogId) {
                        // Find all new logs
                        const newLogs = logs.filter(l => l.id > highestLogId).reverse();
                        
                        newLogs.forEach(log => {
                            // Add toast
                            const toastId = log.id;
                            setToasts(prev => [...prev, {
                                id: toastId,
                                action: log.action,
                                description: log.description
                            }]);

                            // Auto-dismiss after 6 seconds
                            setTimeout(() => {
                                setToasts(prev => prev.filter(t => t.id !== toastId));
                            }, 6000);
                        });

                        setHighestLogId(maxId);
                    }
                }
            } catch (err) {
                console.error('Error polling activity logs:', err);
            }
        };

        // Run poll every 8 seconds
        pollLogs();
        const interval = setInterval(pollLogs, 8000);

        return () => clearInterval(interval);
    }, [token, user, highestLogId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
                <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin mb-4"></div>
                <p className="text-slate-400 font-medium animate-pulse text-sm">Synchronizing Session...</p>
            </div>
        );
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
            {/* Sidebar Left */}
            <Sidebar />

            {/* Main Area Right */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Header Top */}
                <header className="h-16 border-b border-slate-800/80 bg-slate-900/40 backdrop-blur flex items-center justify-between px-8 z-10">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 py-1 bg-slate-800 rounded">
                            Connected Database: SQLite
                        </span>
                        {user.role !== 'vendor' && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Real-Time Listener Active
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="relative w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-100 transition-colors border border-slate-700/50">
                            <Bell className="w-4 h-4" />
                            {toasts.length > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                            )}
                        </button>
                        <div className="h-4 w-[1px] bg-slate-800"></div>
                        <div className="text-right">
                            <p className="text-xs font-medium text-slate-300">{user.email}</p>
                            <p className="text-[10px] text-slate-400 uppercase font-semibold">{user.role} Account</p>
                        </div>
                    </div>
                </header>

                {/* Sub Page Content */}
                <main className="flex-1 overflow-y-auto p-8 bg-slate-950 relative">
                    {/* Background glows */}
                    <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
                    <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-violet-900/5 rounded-full blur-[100px] pointer-events-none -z-10"></div>
                    
                    <div className="max-w-7xl mx-auto space-y-6">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Real-time Toast Notifications stack */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
                {toasts.map((toast) => (
                    <div 
                        key={toast.id} 
                        className="glass-panel p-4 rounded-xl border border-indigo-500/30 bg-slate-900/95 shadow-2xl flex items-start gap-3 pointer-events-auto animate-fade-in relative overflow-hidden"
                    >
                        {/* Glow effect */}
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-violet-500"></div>
                        
                        <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                            <Info className="w-4 h-4" />
                        </div>
                        
                        <div className="flex-1 pr-6">
                            <h5 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">{toast.action.replace('_', ' ')}</h5>
                            <p className="text-xs text-slate-200 mt-1 font-medium leading-relaxed">{toast.description}</p>
                        </div>

                        <button 
                            onClick={() => removeToast(toast.id)}
                            className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Layout;
