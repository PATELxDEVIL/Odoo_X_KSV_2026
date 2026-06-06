import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
    CheckCircle, 
    XCircle, 
    FileText, 
    Clock, 
    MessageSquare, 
    AlertCircle, 
    Search,
    ChevronRight,
    Award
} from 'lucide-react';

const Approvals = () => {
    const { user } = useAuth();
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending'); // pending, history
    const [search, setSearch] = useState('');
    
    // Action Modal State
    const [actionModal, setActionModal] = useState({
        isOpen: false,
        type: '', // approve, reject
        quoteId: null,
        vendorName: '',
        remarks: ''
    });
    
    const [submittingAction, setSubmittingAction] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchQuotations(false);

        // Real-time polling every 4 seconds
        const pollInterval = setInterval(() => {
            fetchQuotations(true);
        }, 4000);

        return () => clearInterval(pollInterval);
    }, []);

    const fetchQuotations = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const res = await axios.get('/quotations');
            setQuotations(res.data);
        } catch (err) {
            console.error('Error fetching quotations for approvals:', err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    const handleOpenActionModal = (type, quoteId, vendorName) => {
        setActionModal({
            isOpen: true,
            type,
            quoteId,
            vendorName,
            remarks: ''
        });
        setError('');
        setSuccess('');
    };

    const handleCloseActionModal = () => {
        setActionModal({
            isOpen: false,
            type: '',
            quoteId: null,
            vendorName: '',
            remarks: ''
        });
    };

    const handleActionSubmit = async (e) => {
        e.preventDefault();
        setSubmittingAction(true);
        setError('');
        setSuccess('');

        const { type, quoteId, remarks } = actionModal;
        const endpoint = `/quotations/${quoteId}/${type}`; // approve or reject

        try {
            const res = await axios.post(endpoint, { remarks });
            setSuccess(`Quotation offer successfully ${type}d!`);
            fetchQuotations(true);
            setTimeout(() => {
                handleCloseActionModal();
                setSuccess('');
            }, 1000);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || `Failed to ${type} quotation.`);
        } finally {
            setSubmittingAction(false);
        }
    };

    // Filter quotations by tab status and search query
    const filteredQuotations = quotations.filter(q => {
        const matchesTab = activeTab === 'pending' 
            ? q.status === 'submitted' 
            : q.status === 'approved' || q.status === 'rejected';

        const searchLower = search.toLowerCase();
        const matchesSearch = 
            q.vendor?.organization_name?.toLowerCase().includes(searchLower) ||
            q.rfq?.title?.toLowerCase().includes(searchLower) ||
            `q-${q.id}`.toLowerCase().includes(searchLower);

        return matchesTab && matchesSearch;
    });

    if (user.role !== 'admin' && user.role !== 'manager') {
        return (
            <div className="text-center py-12 text-slate-400">
                <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                <p className="font-semibold">Access Denied</p>
                <p className="text-xs text-slate-500 mt-1">Only Approver Managers and System Administrators can view approvals.</p>
                <Link to="/dashboard" className="text-indigo-400 font-semibold mt-4 block text-sm">Back to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">Centralized Workflow Approvals</h1>
                    <p className="text-sm text-slate-400 mt-1">Audit, approve, or reject active quotation tenders in real-time.</p>
                </div>
            </div>

            {/* Notification alert */}
            {success && !actionModal.isOpen && (
                <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-sm flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                {/* Tabs */}
                <div className="flex bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80 w-fit">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            activeTab === 'pending'
                                ? 'bg-indigo-650 text-white shadow-md'
                                : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        Pending Approvals ({quotations.filter(q => q.status === 'submitted').length})
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            activeTab === 'history'
                                ? 'bg-indigo-650 text-white shadow-md'
                                : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        Decision History ({quotations.filter(q => q.status === 'approved' || q.status === 'rejected').length})
                    </button>
                </div>

                {/* Search */}
                <div className="relative w-full sm:w-72">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search by vendor or tender name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 rounded-lg glass-input text-xs"
                    />
                </div>
            </div>

            {/* Data Table */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
                </div>
            ) : (
                <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[700px]">
                            <thead>
                                <tr className="bg-slate-900/50 border-b border-slate-800/80 text-slate-400 uppercase font-semibold">
                                    <th className="p-4">Offer ID</th>
                                    <th className="p-4">Tender Source (RFQ)</th>
                                    <th className="p-4">Vendor Partner</th>
                                    <th className="p-4 text-center">Delivery Timeline</th>
                                    <th className="p-4 text-right">Offer Price</th>
                                    <th className="p-4 text-center">Status</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40 text-slate-200">
                                {filteredQuotations.map((q) => (
                                    <tr key={q.id} className="hover:bg-slate-900/10 transition-colors">
                                        <td className="p-4 font-bold text-indigo-400">
                                            #Q-{q.id}
                                        </td>
                                        <td className="p-4 font-semibold text-slate-100 max-w-xs truncate" title={q.rfq?.title}>
                                            {q.rfq?.title || 'N/A'}
                                        </td>
                                        <td className="p-4 font-medium text-slate-350">
                                            <div className="flex items-center gap-1.5">
                                                <span>{q.vendor?.organization_name || 'N/A'}</span>
                                                <span className="text-[10px] text-amber-500 flex select-none" title={`Rating: ${q.vendor?.rating} stars`}>
                                                    {'★'.repeat(q.vendor?.rating || 4)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center text-slate-400">
                                            {q.delivery_timeline}
                                        </td>
                                        <td className="p-4 text-right font-bold text-slate-100 text-sm">
                                            ₹{parseFloat(q.total_price).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                                                q.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                q.status === 'rejected' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                                'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                            }`}>
                                                {q.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/rfqs/${q.rfq_id}`}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/50 hover:text-slate-100 transition-colors"
                                                >
                                                    <FileText className="w-3.5 h-3.5" />
                                                    <span>Compare Grid</span>
                                                </Link>
                                                
                                                {q.status === 'submitted' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleOpenActionModal('approve', q.id, q.vendor?.organization_name)}
                                                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold cursor-pointer transition-colors"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleOpenActionModal('reject', q.id, q.vendor?.organization_name)}
                                                            className="px-2.5 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 rounded font-bold cursor-pointer transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredQuotations.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                                            No quotation requests match the current parameters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Action Remarks Modal */}
            {actionModal.isOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="glass-panel max-w-md w-full rounded-2xl border border-slate-800 shadow-2xl p-6 relative overflow-hidden">
                        <h3 className="text-lg font-bold font-heading text-slate-100 mb-2">
                            {actionModal.type === 'approve' ? 'Approve Quotation Offer' : 'Reject Quotation Offer'}
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">
                            Reviewing submission from **{actionModal.vendorName}** for Quotation **#Q-{actionModal.quoteId}**.
                        </p>
                        
                        <form onSubmit={handleActionSubmit} className="space-y-4">
                            {error && (
                                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {success && (
                                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{success}</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Workflow Remarks / Remarks (Optional)
                                </label>
                                <textarea
                                    value={actionModal.remarks}
                                    onChange={(e) => setActionModal({ ...actionModal, remarks: e.target.value })}
                                    placeholder={actionModal.type === 'approve' ? "Approved based on lowest pricing and best warranty terms..." : "Rejected due to delivery timeline delay..."}
                                    rows={3}
                                    className="block w-full px-3 py-2 rounded-lg glass-input text-xs"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2 text-xs font-semibold">
                                <button
                                    type="button"
                                    onClick={handleCloseActionModal}
                                    disabled={submittingAction}
                                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/50 rounded-lg cursor-pointer transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingAction}
                                    className={`px-4 py-2 rounded-lg text-white shadow-lg cursor-pointer transition-colors ${
                                        actionModal.type === 'approve' 
                                            ? 'bg-emerald-600 hover:bg-emerald-500' 
                                            : 'bg-rose-600 hover:bg-rose-500'
                                    }`}
                                >
                                    {submittingAction ? 'Processing...' : actionModal.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Approvals;
