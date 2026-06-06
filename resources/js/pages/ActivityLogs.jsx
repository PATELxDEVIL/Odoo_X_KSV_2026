import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { History, Activity, AlertCircle, Calendar, User } from 'lucide-react';

const ActivityLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs(false);

        // Poll logs silently every 5 seconds
        const pollInterval = setInterval(() => {
            fetchLogs(true);
        }, 5000);

        return () => clearInterval(pollInterval);
    }, []);

    const fetchLogs = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const res = await axios.get('/activity-logs');
            setLogs(res.data);
        } catch (err) {
            console.error('Error fetching logs:', err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    const getActionColor = (action) => {
        if (action.includes('USER_')) return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
        if (action.includes('VENDOR_')) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
        if (action.includes('RFQ_')) return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
        if (action.includes('QUOTATION_')) return 'text-pink-400 bg-pink-500/10 border-pink-500/20';
        if (action.includes('PO_') || action.includes('INVOICE_')) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">System Audit Trail</h1>
                <p className="text-sm text-slate-400 mt-1">Immutable ledger timeline of procurement and workflow events.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
                </div>
            ) : (
                <div className="glass-panel p-8 rounded-2xl border border-slate-800 max-w-3xl mx-auto">
                    <div className="relative border-l border-slate-800 pl-6 space-y-8">
                        {logs.map((log) => (
                            <div key={log.id} className="relative animate-fade-in">
                                {/* Timeline Dot Icon */}
                                <span className="absolute -left-[35px] top-1.5 w-[18px] h-[18px] rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                </span>

                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${getActionColor(log.action)}`}>
                                            {log.action}
                                        </span>
                                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(log.created_at).toLocaleString()}
                                        </span>
                                    </div>
                                    
                                    <p className="text-sm text-slate-200 font-medium">
                                        {log.description}
                                    </p>

                                    {log.user && (
                                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                            <User className="w-3.5 h-3.5 text-slate-500" />
                                            <span>Initiated by: {log.user.name}</span>
                                            <span className="px-1.5 py-0.1 bg-slate-800 text-slate-500 rounded text-[9px] uppercase font-bold">
                                                {log.user.role}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {logs.length === 0 && (
                            <div className="text-center py-8 text-slate-500 text-xs">
                                <History className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                                <span>No system logs have been generated yet.</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActivityLogs;
