import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { 
    ArrowLeft, 
    Calendar, 
    Building, 
    FileText, 
    ShoppingBag, 
    Receipt, 
    AlertCircle, 
    CheckCircle,
    UserCheck,
    Truck
} from 'lucide-react';

const PODetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [po, setPo] = useState(null);
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submittingStatus, setSubmittingStatus] = useState(false);
    const [generatingInvoice, setGeneratingInvoice] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchPODetails(false);

        // Poll PO data silently every 5 seconds
        const pollInterval = setInterval(() => {
            fetchPODetails(true);
        }, 5000);

        return () => clearInterval(pollInterval);
    }, [id]);

    const fetchPODetails = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const res = await axios.get(`/purchase-orders/${id}`);
            setPo(res.data);

            // Check if invoice has been generated for this PO
            const invoiceRes = await axios.get('/invoices');
            const linkedInvoice = invoiceRes.data.find(inv => inv.purchase_order_id === parseInt(id));
            if (linkedInvoice) {
                setInvoice(linkedInvoice);
            }
        } catch (err) {
            console.error('Error fetching PO details:', err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        setSubmittingStatus(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.patch(`/purchase-orders/${id}/status`, {
                status: newStatus
            });
            setSuccess(`Purchase Order status updated to '${newStatus}' successfully.`);
            setPo(res.data);
        } catch (err) {
            setError('Failed to update Purchase Order status.');
        } finally {
            setSubmittingStatus(false);
        }
    };

    const handleGenerateInvoice = async () => {
        setGeneratingInvoice(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.post(`/purchase-orders/${id}/invoice`);
            setSuccess('Invoice generated successfully.');
            setInvoice(res.data.invoice);
            // Wait 1.5 seconds and redirect to invoice detail
            setTimeout(() => {
                navigate(`/invoices/${res.data.invoice.id}`);
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate invoice.');
        } finally {
            setGeneratingInvoice(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
            </div>
        );
    }

    if (!po) {
        return (
            <div className="text-center py-12 text-slate-400">
                <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                <p>Purchase Order not found.</p>
                <Link to="/purchase-orders" className="text-indigo-400 font-semibold mt-2 block">Back to POs</Link>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Back Nav */}
            <div className="flex justify-between items-center">
                <Link to="/purchase-orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Purchase Orders</span>
                </Link>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    po.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    po.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    po.status === 'shipped' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                    po.status === 'delivered' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                    'bg-rose-500/10 text-rose-400 border-rose-500/20'
                }`}>
                    PO Status: {po.status}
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

            {/* Content Sheets layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* PO details sheet */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-extrabold font-heading text-slate-100">{po.po_number}</h2>
                            <p className="text-xs text-slate-400 mt-1">Generated Agreement under RFQ: {po.rfq?.title}</p>
                        </div>
                        <div className="text-right">
                            <span className="block text-slate-400 text-xs">Agreement Date</span>
                            <span className="font-semibold text-xs text-slate-200">{new Date(po.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>

                    {/* PO items table */}
                    <div className="space-y-3 pt-4 border-t border-slate-800/80">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Itemized Deliverables</h3>
                        <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/20">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="bg-slate-900/40 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                                        <th className="p-3">Description</th>
                                        <th className="p-3 text-center">Quantity</th>
                                        <th className="p-3 text-right">Unit Price</th>
                                        <th className="p-3 text-right">Total Price</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/40 text-slate-200">
                                    {po.items?.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-900/10">
                                            <td className="p-3 font-medium">{item.description}</td>
                                            <td className="p-3 text-center">{item.quantity}</td>
                                            <td className="p-3 text-right">₹{parseFloat(item.unit_price).toFixed(2)}</td>
                                            <td className="p-3 text-right font-semibold">₹{parseFloat(item.total_price).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    <tr className="bg-slate-900/30 border-t border-slate-850 font-bold text-slate-100 text-sm">
                                        <td colSpan={3} className="p-3 text-right text-slate-400 font-medium">Grand Total Value:</td>
                                        <td className="p-3 text-right text-indigo-400">
                                            ₹{parseFloat(po.total_amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Sidebar workflow column */}
                <div className="space-y-6">
                    {/* Supplier details panel */}
                    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Supplier Account</h3>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                                {po.vendor?.organization_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h4 className="font-semibold text-xs text-slate-200">{po.vendor?.organization_name}</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5">{po.vendor?.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Workflow status and invoicing triggers */}
                    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Procurement Workflow</h3>
                        
                        {/* Status updates buttons */}
                        <div className="space-y-2 pb-4 border-b border-slate-800/80">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                                Transition Status
                            </span>
                            
                            {/* Managers / Procurement can transition */}
                            {(user.role === 'procurement' || user.role === 'admin') && po.status === 'pending' && (
                                <button
                                    onClick={() => handleUpdateStatus('approved')}
                                    disabled={submittingStatus}
                                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                >
                                    Approve Contract
                                </button>
                            )}

                            {/* Vendors can update shipping status */}
                            {user.role === 'vendor' && po.status === 'approved' && (
                                <button
                                    onClick={() => handleUpdateStatus('shipped')}
                                    disabled={submittingStatus}
                                    className="w-full flex items-center justify-center gap-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                >
                                    <Truck className="w-3.5 h-3.5" />
                                    <span>Dispatch / Ship Items</span>
                                </button>
                            )}

                            {user.role === 'vendor' && po.status === 'shipped' && (
                                <button
                                    onClick={() => handleUpdateStatus('delivered')}
                                    disabled={submittingStatus}
                                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                >
                                    Mark as Delivered
                                </button>
                            )}

                            {/* Cancel Option */}
                            {user.role !== 'vendor' && po.status !== 'delivered' && po.status !== 'cancelled' && (
                                <button
                                    onClick={() => handleUpdateStatus('cancelled')}
                                    disabled={submittingStatus}
                                    className="w-full py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-xs font-semibold cursor-pointer border border-rose-500/25 transition-colors"
                                >
                                    Cancel Agreement
                                </button>
                            )}
                            
                            <p className="text-[10px] text-slate-500 italic pt-1 text-center">
                                Current role: {user.role}
                            </p>
                        </div>

                        {/* Invoice creation panel */}
                        <div className="pt-2 space-y-2">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                                Billing & Invoicing
                            </span>

                            {invoice ? (
                                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-2">
                                    <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
                                        <Receipt className="w-4 h-4" />
                                        <span>Invoice Linked</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400">
                                        Invoice **{invoice.invoice_number}** has been generated for this PO agreement.
                                    </p>
                                    <Link
                                        to={`/invoices/${invoice.id}`}
                                        className="w-full block text-center py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-all"
                                    >
                                        Open Invoice Details &rarr;
                                    </Link>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-[10px] text-slate-400 mb-3 leading-relaxed">
                                        Once PO deliverables are approved or shipped, generate a ledger invoice to initiate vendor payouts.
                                    </p>
                                    <button
                                        onClick={handleGenerateInvoice}
                                        disabled={generatingInvoice || po.status === 'cancelled' || po.status === 'pending'}
                                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors shadow-lg shadow-indigo-600/5"
                                    >
                                        {generatingInvoice ? 'Generating Ledger Invoice...' : 'Generate Invoice'}
                                    </button>
                                    {po.status === 'pending' && (
                                        <p className="text-[9px] text-slate-500 mt-1.5 text-center">
                                            Contract approval required before generating invoice.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PODetail;
