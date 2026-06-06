import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    ResponsiveContainer, 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    Tooltip, 
    CartesianGrid,
    PieChart, 
    Pie, 
    Cell,
    LineChart,
    Line
} from 'recharts';
import { BarChart3, TrendingUp, Award, AwardIcon, AlertCircle } from 'lucide-react';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f97316', '#3b82f6', '#10b981'];

const Reports = () => {
    const [spendData, setSpendData] = useState({
        spendByVendor: [],
        spendByMonth: [],
        spendByCategory: []
    });
    const [performanceData, setPerformanceData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const handleExportCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        // Headers
        csvContent += "Vendor Name,Quotes Submitted,Quotes Approved,Win Rate (%),Total Spend (INR),Reliability Score (%),Overall Score (%)\n";
        // Rows
        performanceData.forEach(row => {
            csvContent += `"${row.vendor_name}",${row.quotes_submitted},${row.quotes_approved},${row.win_rate},${row.total_spend},${row.reliability_score},${row.overall_score}\n`;
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "vendor_performance_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const fetchReports = async () => {
        try {
            setLoading(true);
            const [spendRes, perfRes] = await Promise.all([
                axios.get('/reports/spend'),
                axios.get('/reports/vendor-performance')
            ]);
            
            setSpendData({
                spendByVendor: spendRes.data.spend_by_vendor || [],
                spendByMonth: spendRes.data.spend_by_month || [],
                spendByCategory: spendRes.data.spend_by_category || []
            });
            setPerformanceData(perfRes.data || []);
        } catch (err) {
            console.error('Error fetching reports:', err);
        } finally {
            setLoading(false);
        }
    };

    const getScoreBadgeColor = (score) => {
        if (score >= 85) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        if (score >= 70) return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
        if (score >= 50) return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">Reports & Procurement Analytics</h1>
                    <p className="text-sm text-slate-400 mt-1">Audit spend category volumes, trends, and contractor performance scores.</p>
                </div>
                <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-650/80 hover:bg-indigo-600 border border-indigo-500/20 rounded-lg text-sm font-semibold transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                    <span>Export Performance CSV</span>
                </button>
            </div>

            {/* Graphs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Monthly Spend Chart */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center gap-2 text-indigo-400">
                        <TrendingUp className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Monthly Purchase Volumes</h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={spendData.spendByMonth}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                                <YAxis stroke="#64748b" fontSize={11} />
                                <Tooltip 
                                    contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#f1f5f9' }}
                                    formatter={(value) => [`₹${parseFloat(value).toLocaleString()}`, 'Total Spend']}
                                />
                                <Bar dataKey="total_spend" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Spend by Vendor Chart */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center gap-2 text-indigo-400">
                        <BarChart3 className="w-5 h-5" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Contract Value by Supplier</h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={spendData.spendByVendor} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                                <XAxis type="number" stroke="#64748b" fontSize={11} />
                                <YAxis dataKey="vendor_name" type="category" stroke="#64748b" fontSize={11} width={80} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ background: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#f1f5f9' }}
                                    formatter={(value) => [`₹${parseFloat(value).toLocaleString()}`, 'Spent Value']}
                                />
                                <Bar dataKey="total_spend" fill="#a855f7" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Vendor Performance Ratings Grid */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center gap-2 text-indigo-400">
                    <Award className="w-5 h-5" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Supplier Performance Audit Card</h3>
                </div>

                <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950/20">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                                <th className="p-3">Vendor / Contractor</th>
                                <th className="p-3 text-center">Bids Submitted</th>
                                <th className="p-3 text-center">Bids Approved</th>
                                <th className="p-3 text-center">Win Rate (%)</th>
                                <th className="p-3 text-right">Disbursed Funds</th>
                                <th className="p-3 text-center">Reliability</th>
                                <th className="p-3 text-center">Overall Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/40 text-slate-200">
                            {performanceData.map((vendor) => (
                                <tr key={vendor.vendor_id} className="hover:bg-slate-900/10">
                                    <td className="p-3 font-semibold text-slate-100">{vendor.vendor_name}</td>
                                    <td className="p-3 text-center">{vendor.quotes_submitted}</td>
                                    <td className="p-3 text-center">{vendor.quotes_approved}</td>
                                    <td className="p-3 text-center font-semibold text-indigo-400">{vendor.win_rate}%</td>
                                    <td className="p-3 text-right font-semibold">₹{parseFloat(vendor.total_spend).toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                    <td className="p-3 text-center">{vendor.reliability_score}%</td>
                                    <td className="p-3 text-center">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getScoreBadgeColor(vendor.overall_score)}`}>
                                            {vendor.overall_score} / 100
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {performanceData.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">No vendor analytics available.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
