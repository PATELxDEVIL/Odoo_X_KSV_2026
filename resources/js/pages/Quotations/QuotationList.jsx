import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Calendar, ChevronRight } from 'lucide-react';

const QuotationList = () => {
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuotations();
    }, []);

    const fetchQuotations = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/quotations');
            setQuotations(res.data);
        } catch (err) {
            console.error('Error fetching quotations:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight font-sans">Your Quotations</h1>
                <p className="text-sm text-slate-400 mt-1">Timeline and status audit of bids you have submitted.</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
                </div>
            ) : (
                <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-slate-900/50 border-b border-slate-800/80 text-slate-400 text-xs uppercase font-semibold">
                                    <th className="p-4">Quote ID</th>
                                    <th className="p-4">RFQ Tender</th>
                                    <th className="p-4">Bid Amount</th>
                                    <th className="p-4">Delivery Timeline</th>
                                    <th className="p-4">Date Submitted</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40">
                                {quotations.map((q) => (
                                    <tr key={q.id} className="hover:bg-slate-900/20 transition-colors">
                                        <td className="p-4 font-semibold text-indigo-400">#Q-{q.id}</td>
                                        <td className="p-4 font-medium text-slate-200">
                                            <Link to={`/rfqs/${q.rfq_id}`} className="hover:underline">
                                                {q.rfq?.title || `RFQ #${q.rfq_id}`}
                                            </Link>
                                        </td>
                                        <td className="p-4 font-bold text-slate-100">
                                            ${parseFloat(q.total_price).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                        <td className="p-4 text-slate-300">{q.delivery_timeline}</td>
                                        <td className="p-4 text-slate-400">
                                            {new Date(q.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                q.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                q.status === 'rejected' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                                'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                            }`}>
                                                {q.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <Link to={`/rfqs/${q.rfq_id}`} className="text-slate-500 hover:text-slate-300">
                                                <ChevronRight className="w-4 h-4 inline" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {quotations.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">You have not submitted any quotations yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuotationList;
