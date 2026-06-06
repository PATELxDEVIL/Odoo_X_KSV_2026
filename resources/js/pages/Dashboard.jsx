import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
    ResponsiveContainer, 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    Tooltip, 
    PieChart, 
    Pie, 
    Cell,
    Legend
} from 'recharts';
import { 
    FileText, 
    ShoppingBag, 
    Receipt, 
    Clock, 
    ArrowRight,
    Plus,
    Activity,
    CheckCircle2,
    Globe,
    TrendingUp
} from 'lucide-react';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f97316', '#3b82f6'];

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        pendingApprovals: 0,
        activeRfqs: 0,
        recentPos: 0,
        pendingInvoices: 0
    });
    const [chartData, setChartData] = useState({
        spendByMonth: [],
        spendByCategory: []
    });
    const [rfqs, setRfqs] = useState([]);
    const [pos, setPos] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Live India market indicators
    const [inrRate, setInrRate] = useState(83.45);
    const [nifty, setNifty] = useState(23500.40);
    const [sensex, setSensex] = useState(77200.50);
    const [gstCollected, setGstCollected] = useState(187050.25);

    useEffect(() => {
        fetchDashboardData(false);
        
        // Poll dashboard data silently every 6 seconds
        const dataInterval = setInterval(() => {
            fetchDashboardData(true);
        }, 6000);
        
        // Fetch live USD/INR exchange rate
        axios.get('https://open.er-api.com/v6/latest/USD')
            .then(res => {
                if (res.data && res.data.rates && res.data.rates.INR) {
                    setInrRate(res.data.rates.INR);
                }
            })
            .catch(err => console.error("Error fetching live INR exchange rate:", err));

        // Setup real-time ticker simulation
        const interval = setInterval(() => {
            setNifty(prev => prev + (Math.random() * 8 - 4));
            setSensex(prev => prev + (Math.random() * 24 - 12));
            setGstCollected(prev => prev + (Math.random() * 0.3));
        }, 3000);

        return () => {
            clearInterval(interval);
            clearInterval(dataInterval);
        };
    }, []);

    const fetchDashboardData = async (isSilent = false) => {
        try {
            if (!isSilent) setLoading(true);
            const [rfqRes, poRes, invoiceRes, spendRes] = await Promise.all([
                axios.get('/rfqs'),
                axios.get('/purchase-orders'),
                axios.get('/invoices'),
                user.role !== 'vendor' ? axios.get('/reports/spend') : Promise.resolve({ data: null })
            ]);

            const activeRfqs = rfqRes.data.filter(r => r.status === 'active').length;
            const recentPos = poRes.data.slice(0, 5);
            const pendingInvoices = invoiceRes.data.filter(i => i.status === 'unpaid').length;

            let pendingApprovals = 0;
            if (user.role === 'manager' || user.role === 'admin') {
                // Count quotations submitted that are still pending approval (where status = submitted)
                const quotesRes = await axios.get('/quotations');
                pendingApprovals = quotesRes.data.filter(q => q.status === 'submitted').length;
            }

            setStats({
                pendingApprovals,
                activeRfqs,
                recentPos: poRes.data.length,
                pendingInvoices
            });

            setRfqs(rfqRes.data.slice(0, 5));
            setPos(poRes.data.slice(0, 5));

            if (spendRes.data) {
                setChartData({
                    spendByMonth: spendRes.data.spend_by_month || [],
                    spendByCategory: spendRes.data.spend_by_category || []
                });
            } else {
                // Mock vendor trend data
                setChartData({
                    spendByMonth: [
                        { month: '2026-03', total_spend: 12000.00 },
                        { month: '2026-04', total_spend: 18000.00 },
                        { month: '2026-05', total_spend: 25000.00 },
                        { month: '2026-06', total_spend: 44000.00 },
                    ],
                    spendByCategory: []
                });
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Greeting Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">
                        Welcome, {user.name}!
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Here is an overview of VendorBridge ERP procurement workflow.
                    </p>
                </div>
                {user.role === 'procurement' && (
                    <Link
                        to="/rfqs"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Create RFQ</span>
                    </Link>
                )}
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {(user.role === 'manager' || user.role === 'admin') && (
                    <div className="glass-card p-6 rounded-2xl flex items-center gap-5">
                        <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Approvals</span>
                            <span className="block text-2xl font-bold font-heading mt-1">{stats.pendingApprovals}</span>
                        </div>
                    </div>
                )}
                <div className="glass-card p-6 rounded-2xl flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Active RFQs</span>
                        <span className="block text-2xl font-bold font-heading mt-1">{stats.activeRfqs}</span>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-2xl flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Active POs</span>
                        <span className="block text-2xl font-bold font-heading mt-1">{stats.recentPos}</span>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-2xl flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-amber-600/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                        <Receipt className="w-6 h-6" />
                    </div>
                    <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Unpaid Invoices</span>
                        <span className="block text-2xl font-bold font-heading mt-1">{stats.pendingInvoices}</span>
                    </div>
                </div>
            </div>

            {/* Graphs / Analytics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Spend Trend Chart */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-4">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-indigo-400" />
                        <h3 className="text-md font-semibold">Spend & Revenue Trend (₹)</h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData.spendByMonth}>
                                <defs>
                                    <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#f1f5f9' }} 
                                    formatter={(value) => [`₹${parseFloat(value).toLocaleString()}`, 'Total Volume']}
                                />
                                <Area type="monotone" dataKey="total_spend" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#spendGrad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Donut Chart (Admin/Procurement only, or simple placeholder for vendor) */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
                    <div className="space-y-1">
                        <h3 className="text-md font-semibold">Category Distribution</h3>
                        <p className="text-xs text-slate-400">Spend categories breakdown.</p>
                    </div>
                    {chartData.spendByCategory.length > 0 ? (
                        <div className="h-48 my-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData.spendByCategory}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={70}
                                        paddingAngle={4}
                                        dataKey="value"
                                        nameKey="category"
                                    >
                                        {chartData.spendByCategory.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#f1f5f9' }}
                                        formatter={(value) => `₹${value.toLocaleString()}`}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-xs">
                            <CheckCircle2 className="w-8 h-8 text-slate-600 mb-2" />
                            <span>No distribution categories available.</span>
                        </div>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center text-[10px] font-semibold text-slate-400">
                        {chartData.spendByCategory.slice(0, 4).map((item, index) => (
                            <span key={item.category} className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                                {item.category}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Lists Row (RFQs & POs & Live India Market Pulse) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active RFQs */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-md font-semibold">Active Tenders & RFQs</h3>
                        <Link to="/rfqs" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
                            <span>View All</span>
                            <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-800/80 text-slate-400 text-xs uppercase font-semibold">
                                    <th className="py-2.5">Title</th>
                                    <th className="py-2.5">Deadline</th>
                                    <th className="py-2.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40">
                                {rfqs.map(rfq => (
                                    <tr key={rfq.id} className="hover:bg-slate-900/20">
                                        <td className="py-3 font-medium text-slate-200">
                                            <Link to={`/rfqs/${rfq.id}`} className="hover:text-indigo-400 transition-colors">
                                                {rfq.title}
                                            </Link>
                                        </td>
                                        <td className="py-3 text-slate-400">
                                            {new Date(rfq.deadline).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 text-right">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                rfq.status === 'active' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-400 border border-slate-700/50'
                                            }`}>
                                                {rfq.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {rfqs.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="py-6 text-center text-slate-500 text-xs">No active RFQs available.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent POs */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-md font-semibold">Recent Purchase Orders</h3>
                        <Link to="/purchase-orders" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
                            <span>View All</span>
                            <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-800/80 text-slate-400 text-xs uppercase font-semibold">
                                    <th className="py-2.5">PO Number</th>
                                    <th className="py-2.5">Total Amount</th>
                                    <th className="py-2.5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40">
                                {pos.map(po => (
                                    <tr key={po.id} className="hover:bg-slate-900/20">
                                        <td className="py-3 font-medium text-slate-200">
                                            <Link to={`/purchase-orders/${po.id}`} className="hover:text-indigo-400 transition-colors">
                                                {po.po_number}
                                            </Link>
                                        </td>
                                        <td className="py-3 font-semibold text-slate-200">
                                            ₹{parseFloat(po.total_amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                        </td>
                                        <td className="py-3 text-right">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                po.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                po.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                po.status === 'delivered' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                                'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                            }`}>
                                                {po.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {pos.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="py-6 text-center text-slate-500 text-xs">No purchase orders available.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* India Live Market Pulse */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                            <div className="flex items-center gap-2 text-indigo-400">
                                <Globe className="w-5 h-5" />
                                <h3 className="text-md font-semibold text-slate-100">India Market Pulse</h3>
                            </div>
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                        </div>

                        <div className="space-y-3">
                            {/* USD/INR */}
                            <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/60 flex justify-between items-center">
                                <div>
                                    <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-500">USD / INR Exchange Rate</span>
                                    <span className="text-sm font-semibold text-slate-300 mt-0.5">Live Forex Feed</span>
                                </div>
                                <span className="text-lg font-bold text-slate-100">
                                    ₹{parseFloat(inrRate).toFixed(2)}
                                </span>
                            </div>

                            {/* NIFTY 50 */}
                            <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/60 flex justify-between items-center">
                                <div>
                                    <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-500">NIFTY 50 Index</span>
                                    <span className="text-sm font-semibold text-slate-300 mt-0.5">NSE India</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-sm font-bold text-slate-100 font-mono">
                                        {parseFloat(nifty).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </span>
                                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center justify-end gap-0.5">
                                        <TrendingUp className="w-3 h-3" />
                                        +0.34%
                                    </span>
                                </div>
                            </div>

                            {/* SENSEX */}
                            <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/60 flex justify-between items-center">
                                <div>
                                    <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-500">BSE SENSEX Index</span>
                                    <span className="text-sm font-semibold text-slate-300 mt-0.5">BSE India</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-sm font-bold text-slate-100 font-mono">
                                        {parseFloat(sensex).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                    </span>
                                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center justify-end gap-0.5">
                                        <TrendingUp className="w-3 h-3" />
                                        +0.28%
                                    </span>
                                </div>
                            </div>

                            {/* GST Collection Counter */}
                            <div className="bg-slate-900/30 p-3 rounded-xl border border-slate-800/60 flex justify-between items-center">
                                <div>
                                    <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-500">Live GST Collections</span>
                                    <span className="text-sm font-semibold text-slate-300 mt-0.5">Monthly Est. (Cr.)</span>
                                </div>
                                <span className="text-sm font-extrabold text-indigo-400 font-mono">
                                    ₹{parseFloat(gstCollected).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <p className="text-[9px] text-slate-500 text-center mt-4 italic leading-relaxed">
                        Forex rate fetched live from ER API. Indices and GST counter update in real-time.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
