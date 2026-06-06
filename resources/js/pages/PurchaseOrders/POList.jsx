import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ShoppingBag, ChevronRight, Calendar } from 'lucide-react';

const POList = () => {
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPurchaseOrders();
    }, []);

    const fetchPurchaseOrders = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/purchase-orders');
            setPurchaseOrders(res.data);
        } catch (err) {
            console.error('Error fetching purchase orders:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">Purchase Orders</h1>
                <p className="text-sm text-slate-400 mt-1">Official contractual agreements and procurement milestones.</p>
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
                                    <th className="p-4">PO Number</th>
                                    <th className="p-4">Vendor Partner</th>
                                    <th className="p-4">Tender Source</th>
                                    <th className="p-4">Agreement Value</th>
                                    <th className="p-4">Date Issued</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40">
                                {purchaseOrders.map((po) => (
                                    <tr key={po.id} className="hover:bg-slate-900/20 transition-colors">
                                        <td className="p-4 font-bold text-indigo-400">
                                            <Link to={`/purchase-orders/${po.id}`} className="hover:underline">
                                                {po.po_number}
                                            </Link>
                                        </td>
                                        <td className="p-4 font-semibold text-slate-200">
                                            {po.vendor?.organization_name || 'N/A'}
                                        </td>
                                        <td className="p-4 text-slate-300 truncate max-w-[200px]" title={po.rfq?.title}>
                                            {po.rfq?.title || 'N/A'}
                                        </td>
                                        <td className="p-4 font-bold text-slate-100">
                                            ₹{parseFloat(po.total_amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                        <td className="p-4 text-slate-400">
                                            {new Date(po.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                po.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                po.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                po.status === 'shipped' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                                                po.status === 'delivered' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                            }`}>
                                                {po.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <Link to={`/purchase-orders/${po.id}`} className="text-slate-500 hover:text-slate-300">
                                                <ChevronRight className="w-4 h-4 inline" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {purchaseOrders.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">No purchase orders issued yet.</td>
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

export default POList;
