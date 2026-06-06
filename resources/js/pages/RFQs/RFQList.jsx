import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Search, Plus, Calendar, FileText, CheckCircle, Clock, X, AlertCircle } from 'lucide-react';

const RFQList = () => {
    const { user } = useAuth();
    const [rfqs, setRfqs] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal state for creating RFQ
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState('');
    const [status, setStatus] = useState('active'); // default to active so vendors can submit immediately
    const [selectedVendors, setSelectedVendors] = useState([]);
    const [files, setFiles] = useState([]);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchRfqs();
        if (user.role === 'procurement' || user.role === 'admin') {
            fetchVendors();
        }
    }, []);

    const fetchRfqs = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/rfqs');
            setRfqs(res.data);
        } catch (err) {
            console.error('Error fetching RFQs:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchVendors = async () => {
        try {
            const res = await axios.get('/vendors');
            setVendors(res.data.filter(v => v.status === 'approved'));
        } catch (err) {
            console.error('Error fetching vendors:', err);
        }
    };

    const handleVendorCheckboxChange = (vendorId) => {
        if (selectedVendors.includes(vendorId)) {
            setSelectedVendors(selectedVendors.filter(id => id !== vendorId));
        } else {
            setSelectedVendors([...selectedVendors, vendorId]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('deadline', deadline);
            formData.append('status', status);
            
            selectedVendors.forEach(id => {
                formData.append('vendor_ids[]', id);
            });

            if (files && files.length > 0) {
                for (let i = 0; i < files.length; i++) {
                    formData.append('files[]', files[i]);
                }
            }

            await axios.post('/rfqs', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setTitle('');
            setDescription('');
            setDeadline('');
            setSelectedVendors([]);
            setFiles([]);
            setIsOpen(false);
            fetchRfqs();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to create RFQ. Verify input fields.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">Requests For Quotation</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        {user.role === 'vendor' 
                            ? 'Bidding opportunities and active tenders you are invited to.' 
                            : 'Create tenders, invite suppliers, and compare pricing offers.'
                        }
                    </p>
                </div>
                {user.role === 'procurement' && (
                    <button
                        onClick={() => setIsOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Create RFQ</span>
                    </button>
                )}
            </div>

            {/* RFQ Grid */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rfqs.map((rfq) => (
                        <div key={rfq.id} className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex justify-between items-start">
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                                        rfq.status === 'active' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                                        rfq.status === 'closed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                        'bg-slate-800 text-slate-400 border border-slate-700/50'
                                    }`}>
                                        {rfq.status}
                                    </span>
                                    <span className="text-[10px] text-slate-400">ID: #{rfq.id}</span>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-200 line-clamp-1">
                                        <Link to={`/rfqs/${rfq.id}`} className="hover:text-indigo-400 transition-colors">
                                            {rfq.title}
                                        </Link>
                                    </h3>
                                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-3 leading-relaxed">
                                        {rfq.description}
                                    </p>
                                </div>

                                <div className="space-y-2 text-xs text-slate-300">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Deadline: {new Date(rfq.deadline).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Time: {new Date(rfq.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 pt-4 border-t border-slate-800/60 flex justify-between items-center">
                                <span className="text-[11px] text-slate-400">
                                    {rfq.vendors?.length || 0} Vendors Invited
                                </span>
                                <Link
                                    to={`/rfqs/${rfq.id}`}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                                >
                                    <span>Open Details</span>
                                    <span className="text-base">&rarr;</span>
                                </Link>
                            </div>
                        </div>
                    ))}
                    {rfqs.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500 text-sm">
                            No active tenders/RFQs found.
                        </div>
                    )}
                </div>
            )}

            {/* Create RFQ Modal */}
            {isOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="glass-panel max-w-lg w-full rounded-2xl border border-slate-800 shadow-2xl p-6 relative overflow-hidden">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-xl font-bold font-heading text-slate-100 mb-4">Create New RFQ</h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    RFQ Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Laptop Procurement for Engineering Team"
                                    className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Detailed Requirements / Description
                                </label>
                                <textarea
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Please provide quotes for 10x Macbook Pro M3 16GB, including support, delivery timeline, and bulk warranty details."
                                    rows={3}
                                    className="block w-full px-3 py-1.5 rounded-lg glass-input text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Deadline Date & Time
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={deadline}
                                        onChange={(e) => setDeadline(e.target.value)}
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm h-[38px]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                    >
                                        <option value="active">Active (Tendering)</option>
                                        <option value="draft">Draft (Private)</option>
                                        <option value="closed">Closed (Evaluation)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Select Vendors Checkboxes */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Assign / Invite Vendors (Optional)
                                </label>
                                <div className="max-h-32 overflow-y-auto border border-slate-800 rounded-lg p-3 space-y-2 bg-slate-950/40">
                                    {vendors.map(vendor => (
                                        <label key={vendor.id} className="flex items-center gap-2.5 text-xs text-slate-300 hover:text-slate-100 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedVendors.includes(vendor.id)}
                                                onChange={() => handleVendorCheckboxChange(vendor.id)}
                                                className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                                            />
                                            <span className="font-medium">{vendor.organization_name}</span>
                                            <span className="text-[10px] text-slate-500 truncate">({vendor.capabilities})</span>
                                        </label>
                                    ))}
                                    {vendors.length === 0 && (
                                        <p className="text-xs text-slate-500 py-2 text-center">No approved vendors found.</p>
                                    )}
                                </div>
                            </div>

                            {/* Attachments Input */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Attachments (Specs, Blueprints, Guidelines)
                                </label>
                                <input
                                    type="file"
                                    multiple
                                    onChange={(e) => setFiles(e.target.files)}
                                    className="block w-full text-xs text-slate-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600/10 file:text-indigo-400 file:cursor-pointer hover:file:bg-indigo-600/25 cursor-pointer"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-800">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    {submitting ? 'Creating RFQ...' : 'Publish RFQ'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RFQList;
