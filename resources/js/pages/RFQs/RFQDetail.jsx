import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { 
    Calendar, 
    Clock, 
    UserPlus, 
    FileText, 
    Coins, 
    Send, 
    AlertCircle, 
    ArrowLeft,
    CheckCircle,
    Building,
    Plus,
    Trash
} from 'lucide-react';

const RFQDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [rfq, setRfq] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [quotations, setQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Vendor bidding state
    const [deliveryTimeline, setDeliveryTimeline] = useState('');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState([{ description: '', quantity: 1, unit_price: '' }]);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [myQuotation, setMyQuotation] = useState(null);

    // Invitation state
    const [inviteVendorId, setInviteVendorId] = useState('');
    const [inviting, setInviting] = useState(false);
    
    // Approval state
    const [approvalRemarks, setApprovalRemarks] = useState('');
    const [approvingId, setApprovingId] = useState(null);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchRfqData(false);

        // Poll RFQ data silently every 4 seconds
        const pollInterval = setInterval(() => {
            fetchRfqData(true);
        }, 4000);

        return () => clearInterval(pollInterval);
    }, [id]);

    const fetchRfqData = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const rfqRes = await axios.get(`/rfqs/${id}`);
            setRfq(rfqRes.data);

            if (user.role !== 'vendor') {
                // Fetch quotations received
                const quoteRes = await axios.get(`/rfqs/${id}/quotations`);
                setQuotations(quoteRes.data);

                // Fetch other approved vendors for invitation
                const vendorsRes = await axios.get('/vendors');
                const invitedIds = rfqRes.data.vendors.map(v => v.id);
                setVendors(vendorsRes.data.filter(v => v.status === 'approved' && !invitedIds.includes(v.id)));
            } else {
                // If vendor, check if already submitted quotation
                const quoteRes = await axios.get('/quotations');
                const submitted = quoteRes.data.find(q => q.rfq_id === parseInt(id));
                if (submitted) {
                    setHasSubmitted(true);
                    // Fetch full detail of vendor's own quote
                    const detailRes = await axios.get(`/quotations/${submitted.id}`);
                    setMyQuotation(detailRes.data);
                }
            }
        } catch (err) {
            console.error('Error fetching RFQ data:', err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    const handleInviteVendor = async (e) => {
        e.preventDefault();
        if (!inviteVendorId) return;
        setInviting(true);
        setError('');

        try {
            await axios.post(`/rfqs/${id}/invite`, {
                vendor_ids: [parseInt(inviteVendorId)]
            });
            setInviteVendorId('');
            setSuccess('Vendor invited successfully.');
            fetchRfqData();
        } catch (err) {
            setError('Failed to invite vendor.');
        } finally {
            setInviting(false);
        }
    };

    // Bid submission handlers
    const handleItemChange = (index, field, value) => {
        const updated = [...items];
        updated[index][field] = value;
        setItems(updated);
    };

    const handleAddItemRow = () => {
        setItems([...items, { description: '', quantity: 1, unit_price: '' }]);
    };

    const handleRemoveItemRow = (index) => {
        if (items.length === 1) return;
        setItems(items.filter((_, i) => i !== index));
    };

    const handleBidSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validate items
        const invalid = items.some(item => !item.description || !item.unit_price || item.unit_price <= 0);
        if (invalid) {
            setError('Please complete all line items with valid pricing.');
            return;
        }

        try {
            await axios.post('/quotations', {
                rfq_id: parseInt(id),
                delivery_timeline: deliveryTimeline,
                notes,
                items: items.map(item => ({
                    description: item.description,
                    quantity: parseInt(item.quantity),
                    unit_price: parseFloat(item.unit_price)
                }))
            });

            setSuccess('Quotation submitted successfully!');
            setDeliveryTimeline('');
            setNotes('');
            setItems([{ description: '', quantity: 1, unit_price: '' }]);
            fetchRfqData();
        } catch (err) {
            setError(err.response?.data?.message || 'Bidding failed. Check deadline.');
        }
    };

    // Approval action handler
    const handleApproveQuotation = async (quotationId) => {
        if (!window.confirm('Are you sure you want to approve this quotation? This will reject all other bids and auto-generate a Purchase Order.')) {
            return;
        }
        setApprovingId(quotationId);
        setError('');
        setSuccess('');

        try {
            const res = await axios.post(`/quotations/${quotationId}/approve`, {
                remarks: approvalRemarks
            });
            setSuccess('Quotation approved. Purchase Order has been generated!');
            fetchRfqData();
            // Redirect to PO view after 1.5 seconds
            setTimeout(() => {
                navigate(`/purchase-orders/${res.data.po.id}`);
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Approval failed.');
        } finally {
            setApprovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
            </div>
        );
    }

    if (!rfq) {
        return (
            <div className="text-center py-12 text-slate-400">
                <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                <p>RFQ Profile not found.</p>
                <Link to="/rfqs" className="text-indigo-400 font-semibold mt-2 block">Back to RFQs</Link>
            </div>
        );
    }

    // Identify lowest pricing quotation for highlight comparison
    const lowestQuote = quotations.length > 0 
        ? quotations.reduce((prev, curr) => parseFloat(prev.total_price) < parseFloat(curr.total_price) ? prev : curr) 
        : null;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Back Nav */}
            <div className="flex justify-between items-center">
                <Link to="/rfqs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to RFQs</span>
                </Link>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    rfq.status === 'active' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                    rfq.status === 'closed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    'bg-slate-800 text-slate-400 border border-slate-700/50'
                }`}>
                    Status: {rfq.status}
                </span>
            </div>

            {/* Notification alert */}
            {(error || success) && (
                <div className={`p-4 rounded-xl border text-sm flex items-center gap-3 ${
                    error 
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                        : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                }`}>
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error || success}</span>
                </div>
            )}

            {/* Main content grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* RFQ details sheet */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-6">
                    <div>
                        <h2 className="text-2xl font-extrabold font-heading text-slate-100">{rfq.title}</h2>
                        <p className="text-xs text-slate-400 mt-1.5">Published Date: {new Date(rfq.created_at).toLocaleDateString()}</p>
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Specifications & Requirements</h3>
                        <p className="text-sm text-slate-300 bg-slate-950/30 p-4 rounded-xl border border-slate-800/40 whitespace-pre-line leading-relaxed">
                            {rfq.description}
                        </p>
                    </div>

                    {rfq.attachments && rfq.attachments.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Attachments</h3>
                            <div className="flex flex-wrap gap-2.5">
                                {rfq.attachments.map((file, index) => (
                                    <a
                                        key={index}
                                        href={file.startsWith('http') ? file : `/uploads/${file}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-medium transition-all"
                                    >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span className="truncate max-w-[150px]">{file}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-800/60 py-4 text-xs">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-indigo-400" />
                            <div>
                                <span className="block text-slate-500">Deadline Date</span>
                                <span className="font-semibold">{new Date(rfq.deadline).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-indigo-400" />
                            <div>
                                <span className="block text-slate-500">Deadline Time</span>
                                <span className="font-semibold">{new Date(rfq.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        </div>
                    </div>

                    {/* Compare quotations side-by-side table (Procurement/Manager only) */}
                    {user.role !== 'vendor' && quotations.length > 0 && (
                        <div className="space-y-4 pt-4 border-t border-slate-800/60">
                            <h3 className="text-md font-bold font-heading text-slate-200">Quotation Side-by-Side Comparison</h3>
                            
                            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950/20">
                                <table className="w-full text-left text-xs min-w-[500px]">
                                    <thead>
                                        <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                                            <th className="p-3">Vendor / Metric</th>
                                            {quotations.map(q => (
                                                <th key={q.id} className={`p-3 border-l border-slate-800/80 ${
                                                    lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5' : ''
                                                }`}>
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-bold text-slate-200">{q.vendor?.organization_name}</span>
                                                        {lowestQuote && lowestQuote.id === q.id && (
                                                            <span className="px-1.5 py-0.2 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded text-[9px] font-bold">
                                                                LOWEST PRICE
                                                            </span>
                                                        )}
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50">
                                        <tr>
                                            <td className="p-3 font-semibold text-slate-400">Supplier Rating</td>
                                            {quotations.map(q => (
                                                <td key={q.id} className={`p-3 border-l border-slate-800/80 font-bold text-amber-500 text-sm select-none ${
                                                    lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5' : ''
                                                }`}>
                                                    {'★'.repeat(q.vendor?.rating || 4)}
                                                    {'☆'.repeat(5 - (q.vendor?.rating || 4))}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-slate-400">Total Price</td>
                                            {quotations.map(q => (
                                                <td key={q.id} className={`p-3 border-l border-slate-800/80 font-bold text-sm ${
                                                    lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5 text-indigo-400' : 'text-slate-100'
                                                }`}>
                                                    ₹{parseFloat(q.total_price).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-slate-400">Delivery Timeline</td>
                                            {quotations.map(q => (
                                                <td key={q.id} className={`p-3 border-l border-slate-800/80 text-slate-300 ${
                                                    lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5' : ''
                                                }`}>
                                                    {q.delivery_timeline}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-slate-400">Supplier Remarks</td>
                                            {quotations.map(q => (
                                                <td key={q.id} className={`p-3 border-l border-slate-800/80 text-slate-400 italic max-w-xs truncate ${
                                                    lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5' : ''
                                                }`} title={q.notes}>
                                                    {q.notes || 'No remarks provided.'}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-slate-400">Quotation Status</td>
                                            {quotations.map(q => (
                                                <td key={q.id} className={`p-3 border-l border-slate-800/80 ${
                                                    lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5' : ''
                                                }`}>
                                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                                        q.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                        q.status === 'rejected' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                                    }`}>
                                                        {q.status}
                                                    </span>
                                                </td>
                                            ))}
                                        </tr>
                                        {/* Approval row for Admin / Managers */}
                                        {(user.role === 'manager' || user.role === 'admin') && rfq.status === 'active' && (
                                            <tr>
                                                <td className="p-3 font-semibold text-slate-400">Workflow Approval</td>
                                                {quotations.map(q => (
                                                    <td key={q.id} className={`p-3 border-l border-slate-800/80 ${
                                                        lowestQuote && lowestQuote.id === q.id ? 'bg-indigo-500/5' : ''
                                                    }`}>
                                                        {q.status === 'submitted' ? (
                                                            <button
                                                                onClick={() => handleApproveQuotation(q.id)}
                                                                disabled={approvingId !== null}
                                                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold cursor-pointer transition-colors text-[10px] w-full"
                                                            >
                                                                {approvingId === q.id ? 'Approving...' : 'Approve & Create PO'}
                                                            </button>
                                                        ) : (
                                                            <span className="text-[10px] text-slate-500 italic">Closed</span>
                                                        )}
                                                    </td>
                                                ))}
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar details panel */}
                <div className="space-y-6">
                    {/* Invited suppliers list */}
                    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Invited Suppliers</h3>
                        <div className="space-y-3">
                            {rfq.vendors?.map((v) => (
                                <div key={v.id} className="flex justify-between items-center text-xs bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
                                    <div className="flex items-center gap-2">
                                        <Building className="w-3.5 h-3.5 text-slate-400" />
                                        <span className="font-medium text-slate-300">{v.organization_name}</span>
                                    </div>
                                    <span className="text-[10px] text-slate-500 font-semibold">{v.contact_name}</span>
                                </div>
                            ))}
                            {rfq.vendors?.length === 0 && (
                                <p className="text-xs text-slate-500 italic py-2 text-center">No vendors invited yet.</p>
                            )}
                        </div>

                        {/* Invite vendor form (Procurement only) */}
                        {user.role === 'procurement' && rfq.status === 'active' && vendors.length > 0 && (
                            <form onSubmit={handleInviteVendor} className="pt-3 border-t border-slate-800/80 space-y-3">
                                <div>
                                    <select
                                        value={inviteVendorId}
                                        onChange={(e) => setInviteVendorId(e.target.value)}
                                        className="block w-full px-2.5 py-2 rounded-lg glass-input text-xs"
                                    >
                                        <option value="">Select Vendor to Invite</option>
                                        {vendors.map(v => (
                                            <option key={v.id} value={v.id}>{v.organization_name}</option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={inviting || !inviteVendorId}
                                    className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold cursor-pointer border border-slate-700/60 transition-colors"
                                >
                                    <UserPlus className="w-3.5 h-3.5" />
                                    <span>{inviting ? 'Inviting...' : 'Send Invitation'}</span>
                                </button>
                            </form>
                        )}
                    </div>

                    {/* Bidding submission panel (Vendor only) */}
                    {user.role === 'vendor' && (
                        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Your Quotation Offer</h3>

                            {hasSubmitted ? (
                                <div className="space-y-4 bg-slate-900/20 p-4 rounded-xl border border-slate-800/60">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-400">Offer ID:</span>
                                        <span className="font-bold">#Q-{myQuotation?.id}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-400">Pricing Bid:</span>
                                        <span className="font-bold text-sm text-indigo-400">
                                            ₹{parseFloat(myQuotation?.total_price || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-400">Delivery Term:</span>
                                        <span className="font-bold text-slate-300">{myQuotation?.delivery_timeline}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-400">Quotation Status:</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                                            myQuotation?.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            myQuotation?.status === 'rejected' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        }`}>
                                            {myQuotation?.status}
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-400 border-t border-slate-800 pt-3">
                                        <span className="block font-semibold mb-1">Items Bid:</span>
                                        <ul className="space-y-1 divide-y divide-slate-800/30">
                                            {myQuotation?.items?.map((item) => (
                                                <li key={item.id} className="pt-1.5 flex justify-between">
                                                    <span>{item.description} (x{item.quantity})</span>
                                                    <span className="font-semibold text-slate-300">₹{parseFloat(item.unit_price).toFixed(2)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ) : rfq.status === 'active' ? (
                                <form onSubmit={handleBidSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                            Delivery Timeline (e.g. 5 days, 2 weeks)
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={deliveryTimeline}
                                            onChange={(e) => setDeliveryTimeline(e.target.value)}
                                            placeholder="7 Days"
                                            className="block w-full px-2.5 py-1.5 rounded-lg glass-input text-xs"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                            Offer Remarks / Notes
                                        </label>
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            placeholder="Warranty includes 3 years on-site support..."
                                            rows={2}
                                            className="block w-full px-2.5 py-1.5 rounded-lg glass-input text-xs"
                                        />
                                    </div>

                                    {/* Line Items Input Rows */}
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Quoted Line Items
                                            </label>
                                            <button
                                                type="button"
                                                onClick={handleAddItemRow}
                                                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5 cursor-pointer"
                                            >
                                                <Plus className="w-3 h-3" />
                                                <span>Add Row</span>
                                            </button>
                                        </div>

                                        <div className="space-y-2.5 max-h-48 overflow-y-auto">
                                            {items.map((item, idx) => (
                                                <div key={idx} className="flex gap-1.5 items-center bg-slate-900/30 p-2 rounded-lg border border-slate-800/60 animate-fade-in">
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder="Description"
                                                        value={item.description}
                                                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                                                        className="flex-1 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-200"
                                                    />
                                                    <input
                                                        type="number"
                                                        required
                                                        min={1}
                                                        placeholder="Qty"
                                                        value={item.quantity}
                                                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                                                        className="w-12 px-1 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-200 text-center"
                                                    />
                                                    <input
                                                        type="number"
                                                        required
                                                        step="0.01"
                                                        placeholder="Price"
                                                        value={item.unit_price}
                                                        onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                                                        className="w-16 px-1 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-200 text-center"
                                                    />
                                                    {items.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveItemRow(idx)}
                                                            className="text-rose-500 hover:text-rose-400 p-0.5"
                                                        >
                                                            <Trash className="w-3.5 h-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full flex items-center justify-center gap-1.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-lg shadow-indigo-600/10 transition-colors"
                                    >
                                        <Send className="w-3.5 h-3.5" />
                                        <span>Submit Quotation</span>
                                    </button>
                                </form>
                            ) : (
                                <p className="text-xs text-slate-500 italic py-2 text-center">Tendering deadline has passed or RFQ is closed.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RFQDetail;
