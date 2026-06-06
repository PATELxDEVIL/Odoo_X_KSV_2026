import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { 
    ArrowLeft, 
    Calendar, 
    Building, 
    FileText, 
    Receipt, 
    Download, 
    Mail, 
    AlertCircle, 
    CheckCircle,
    UserCheck,
    CreditCard
} from 'lucide-react';

const InvoiceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [sendingEmail, setSendingEmail] = useState(false);
    const [downloading, setDownloading] = useState(false);
    
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchInvoiceDetails(false);

        // Poll Invoice data silently every 5 seconds
        const pollInterval = setInterval(() => {
            fetchInvoiceDetails(true);
        }, 5000);

        return () => clearInterval(pollInterval);
    }, [id]);

    const fetchInvoiceDetails = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const res = await axios.get(`/invoices/${id}`);
            setInvoice(res.data);
        } catch (err) {
            console.error('Error fetching invoice details:', err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        setUpdatingStatus(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.patch(`/invoices/${id}/status`, {
                status: newStatus
            });
            setSuccess(`Invoice status updated to '${newStatus}' successfully.`);
            setInvoice(res.data);
        } catch (err) {
            setError('Failed to update Invoice status.');
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleDownloadPdf = async () => {
        setDownloading(true);
        setError('');
        setSuccess('');

        try {
            const response = await axios.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
            const blob = new Blob([response.data], { type: 'application/pdf' });
            
            // Create download anchor link
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = `invoice-${invoice.invoice_number}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            setSuccess('PDF downloaded successfully.');
        } catch (err) {
            console.error('PDF download error:', err);
            setError('Failed to download invoice PDF.');
        } finally {
            setDownloading(false);
        }
    };

    const handleSendEmail = async () => {
        setSendingEmail(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.post(`/invoices/${id}/email`);
            setSuccess(res.data.message);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send invoice email.');
        } finally {
            setSendingEmail(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className="text-center py-12 text-slate-400">
                <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                <p>Invoice ledger profile not found.</p>
                <Link to="/invoices" className="text-indigo-400 font-semibold mt-2 block">Back to Invoices</Link>
            </div>
        );
    }

    const po = invoice.purchase_order;

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Back Nav */}
            <div className="flex justify-between items-center">
                <Link to="/invoices" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Invoices</span>
                </Link>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    invoice.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    invoice.status === 'unpaid' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}>
                    Billing Status: {invoice.status}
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

            {/* Main view grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Invoice invoice sheet */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-extrabold font-heading text-slate-100">{invoice.invoice_number}</h2>
                            <p className="text-xs text-slate-400 mt-1">Contract agreement: {po?.po_number}</p>
                        </div>
                        <div className="text-right">
                            <span className="block text-slate-400 text-xs">Date Issued</span>
                            <span className="font-semibold text-xs text-slate-200">{new Date(invoice.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>

                    {/* Invoice items table */}
                    <div className="space-y-3 pt-4 border-t border-slate-800/80">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Invoice Line Items</h3>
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
                                    {invoice.items?.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-900/10">
                                            <td className="p-3 font-medium">{item.description}</td>
                                            <td className="p-3 text-center">{item.quantity}</td>
                                            <td className="p-3 text-right">₹{parseFloat(item.unit_price).toFixed(2)}</td>
                                            <td className="p-3 text-right font-semibold">₹{parseFloat(item.total_price).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    <tr className="bg-slate-900/30 border-t border-slate-850 font-bold text-slate-100 text-sm">
                                        <td colSpan={3} className="p-3 text-right text-slate-400 font-medium">Grand Total Billed:</td>
                                        <td className="p-3 text-right text-indigo-400">
                                            ₹{parseFloat(invoice.total_amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Sidebar details & actions */}
                <div className="space-y-6">
                    {/* Vendor account info panel */}
                    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Vendor Partner</h3>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                                {po?.vendor?.organization_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h4 className="font-semibold text-xs text-slate-200">{po?.vendor?.organization_name}</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5">{po?.vendor?.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Actions and status adjustments */}
                    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Billing Actions</h3>
                        
                        {/* Download PDF button */}
                        <button
                            onClick={handleDownloadPdf}
                            disabled={downloading}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer border border-transparent transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            <span>{downloading ? 'Downloading...' : 'Download Invoice PDF'}</span>
                        </button>

                        {/* Send Email button */}
                        <button
                            onClick={handleSendEmail}
                            disabled={sendingEmail}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-200 rounded-lg text-xs font-semibold cursor-pointer border border-slate-800/80 transition-colors"
                        >
                            <Mail className="w-4 h-4" />
                            <span>{sendingEmail ? 'Emailing...' : 'Email Invoice PDF'}</span>
                        </button>

                        {/* Payment Toggle (Procurement / Admin only) */}
                        {(user.role === 'procurement' || user.role === 'admin') && (
                            <div className="pt-4 border-t border-slate-800 space-y-3">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    Disbursement Status (Finance)
                                </span>
                                
                                {invoice.status === 'unpaid' ? (
                                    <button
                                        onClick={() => handleUpdateStatus('paid')}
                                        disabled={updatingStatus}
                                        className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                    >
                                        <CreditCard className="w-3.5 h-3.5" />
                                        <span>Mark as Paid (Disbursed)</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleUpdateStatus('unpaid')}
                                        disabled={updatingStatus}
                                        className="w-full py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                    >
                                        Mark as Unpaid (Revert)
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoiceDetail;
