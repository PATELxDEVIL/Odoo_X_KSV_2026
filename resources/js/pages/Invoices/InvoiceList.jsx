import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Receipt, ChevronRight, Calendar } from 'lucide-react';

const InvoiceList = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/invoices');
            setInvoices(res.data);
        } catch (err) {
            console.error('Error fetching invoices:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">Invoices</h1>
                <p className="text-sm text-slate-400 mt-1">Billing ledger records, payment disbursements, and tracking.</p>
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
                                    <th className="p-4">Invoice Number</th>
                                    <th className="p-4">Linked Contract (PO)</th>
                                    <th className="p-4">Vendor Partner</th>
                                    <th className="p-4">Disbursement Amount</th>
                                    <th className="p-4">Date Issued</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40">
                                {invoices.map((invoice) => (
                                    <tr key={invoice.id} className="hover:bg-slate-900/20 transition-colors">
                                        <td className="p-4 font-bold text-indigo-400">
                                            <Link to={`/invoices/${invoice.id}`} className="hover:underline">
                                                {invoice.invoice_number}
                                            </Link>
                                        </td>
                                        <td className="p-4 font-semibold text-slate-300">
                                            {invoice.purchase_order?.po_number || 'N/A'}
                                        </td>
                                        <td className="p-4 text-slate-200 font-medium">
                                            {invoice.purchase_order?.vendor?.organization_name || 'N/A'}
                                        </td>
                                        <td className="p-4 font-bold text-slate-100">
                                            ₹{parseFloat(invoice.total_amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                        <td className="p-4 text-slate-400">
                                            {new Date(invoice.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                invoice.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                invoice.status === 'unpaid' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                            }`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <Link to={`/invoices/${invoice.id}`} className="text-slate-500 hover:text-slate-300">
                                                <ChevronRight className="w-4 h-4 inline" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {invoices.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">No invoices generated yet.</td>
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

export default InvoiceList;
