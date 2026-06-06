import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Search, Plus, Mail, Phone, MapPin, Tag, Building, X, AlertCircle } from 'lucide-react';

const VendorsList = () => {
    const { user } = useAuth();
    const [vendors, setVendors] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    
    // Modal state
    const [isOpen, setIsOpen] = useState(false);
    const [orgName, setOrgName] = useState('');
    const [contactName, setContactName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [status, setStatus] = useState('approved');
    const [capabilities, setCapabilities] = useState('');
    const [gstNumber, setGstNumber] = useState('');
    const [rating, setRating] = useState(5);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchVendors();
    }, [search, statusFilter]);

    const fetchVendors = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;
            if (statusFilter !== 'all') params.status = statusFilter;

            const res = await axios.get('/vendors', { params });
            setVendors(res.data);
        } catch (err) {
            console.error('Error fetching vendors:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            await axios.post('/vendors', {
                organization_name: orgName,
                contact_name: contactName,
                email,
                phone,
                address,
                status,
                capabilities,
                gst_number: gstNumber,
                rating: parseInt(rating),
            });
            
            // Reset fields
            setOrgName('');
            setContactName('');
            setEmail('');
            setPhone('');
            setAddress('');
            setCapabilities('');
            setGstNumber('');
            setRating(5);
            setIsOpen(false);
            fetchVendors();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to create vendor. Try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold font-heading text-slate-100 tracking-tight">Vendor Directory</h1>
                    <p className="text-sm text-slate-400 mt-1">Manage and audit onboarded supplier profiles.</p>
                </div>
                {user.role === 'procurement' && (
                    <button
                        onClick={() => setIsOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Supplier</span>
                    </button>
                )}
            </div>

            {/* Filter controls */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search by vendor name, contact person, or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 rounded-lg glass-input text-sm"
                    />
                </div>
                <div className="w-full sm:w-48">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm h-full"
                    >
                        <option value="all">All Statuses</option>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                        <option value="suspended">Suspended</option>
                    </select>
                </div>
            </div>

            {/* Vendor List */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {vendors.map((vendor) => (
                        <div key={vendor.id} className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                                            {vendor.organization_name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-slate-200 truncate max-w-[150px]">
                                                {vendor.organization_name}
                                            </h3>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-xs text-slate-400">Ref: #{vendor.id}</span>
                                                <span className="text-[11px] text-amber-500 flex select-none">
                                                    {'★'.repeat(vendor.rating || 4)}
                                                    {'☆'.repeat(5 - (vendor.rating || 4))}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                                        vendor.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                        vendor.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                        'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                    }`}>
                                        {vendor.status}
                                    </span>
                                </div>

                                <div className="space-y-2 text-xs text-slate-300">
                                    <div className="flex items-center gap-2">
                                        <Building className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Contact: {vendor.contact_name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                                        <span className="truncate">{vendor.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                                        <span>{vendor.phone}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5" />
                                        <span className="line-clamp-2">{vendor.address}</span>
                                    </div>
                                    {vendor.gst_number && (
                                        <div className="flex items-center gap-2 text-indigo-400/90 font-semibold bg-indigo-500/5 px-2 py-1 rounded border border-indigo-500/10 w-fit">
                                            <Building className="w-3.5 h-3.5 text-indigo-400" />
                                            <span>GSTIN: {vendor.gst_number}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {vendor.capabilities && (
                                <div className="mt-4 pt-4 border-t border-slate-800/60 flex flex-wrap gap-1">
                                    {vendor.capabilities.split(',').map((cap) => (
                                        <span key={cap} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">
                                            <Tag className="w-2.5 h-2.5" />
                                            {cap.trim()}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {vendors.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500 text-sm">
                            No onboarded vendors matching your parameters were found.
                        </div>
                    )}
                </div>
            )}

            {/* Add Vendor Modal */}
            {isOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="glass-panel max-w-md w-full rounded-2xl border border-slate-800 shadow-2xl p-6 relative overflow-hidden">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h3 className="text-xl font-bold font-heading text-slate-100 mb-4">Add New Supplier Profile</h3>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Organization / Company Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={orgName}
                                    onChange={(e) => setOrgName(e.target.value)}
                                    placeholder="Acme Supplier Inc"
                                    className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Contact Person
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={contactName}
                                        onChange={(e) => setContactName(e.target.value)}
                                        placeholder="John Doe"
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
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
                                        <option value="approved">Approved</option>
                                        <option value="pending">Pending</option>
                                        <option value="suspended">Suspended</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="sales@acme.com"
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+1 (555) 123-4567"
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Registered Address
                                </label>
                                <textarea
                                    required
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="456 Manufacturing Blvd, Plant B"
                                    rows={2}
                                    className="block w-full px-3 py-1.5 rounded-lg glass-input text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        GSTIN (GST Number)
                                    </label>
                                    <input
                                        type="text"
                                        value={gstNumber}
                                        onChange={(e) => setGstNumber(e.target.value)}
                                        placeholder="29GGGGG1234F1Z5"
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                        Supplier Rating
                                    </label>
                                    <select
                                        value={rating}
                                        onChange={(e) => setRating(e.target.value)}
                                        className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                    >
                                        <option value={5}>5 Stars (Excellent)</option>
                                        <option value={4}>4 Stars (Good)</option>
                                        <option value={3}>3 Stars (Average)</option>
                                        <option value={2}>2 Stars (Poor)</option>
                                        <option value={1}>1 Star (Critical)</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    Capabilities (comma-separated tags)
                                </label>
                                <input
                                    type="text"
                                    value={capabilities}
                                    onChange={(e) => setCapabilities(e.target.value)}
                                    placeholder="Office Stationery, Logistics, Cleaning"
                                    className="block w-full px-3 py-2 rounded-lg glass-input text-sm"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-800">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-all cursor-pointer"
                                >
                                    {submitting ? 'Creating Supplier Profile...' : 'Save Supplier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VendorsList;
