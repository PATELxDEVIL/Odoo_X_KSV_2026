import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Phone, MapPin, Building, Briefcase, AlertCircle, Sparkles } from 'lucide-react';

const Signup = () => {
    const { signup, token, user } = useAuth();
    const navigate = useNavigate();

    const [role, setRole] = useState('vendor'); // default to vendor signup
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Vendor specific states
    const [orgName, setOrgName] = useState('');
    const [contactName, setContactName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [capabilities, setCapabilities] = useState('');

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // If already logged in, redirect
    if (token && user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        const formData = {
            name,
            email,
            password,
            role,
        };

        if (role === 'vendor') {
            formData.organization_name = orgName;
            formData.contact_name = contactName || name;
            formData.phone = phone;
            formData.address = address;
            formData.capabilities = capabilities;
        }

        try {
            await signup(formData);
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Registration failed. Verify entered data.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <h2 className="text-4xl font-extrabold font-heading bg-gradient-to-r from-indigo-300 via-indigo-200 to-violet-300 bg-clip-text text-transparent">
                    Create Account
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                    Register as a Vendor to participate in tenders and view purchase orders.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg px-4">
                <div className="glass-panel py-8 px-6 shadow-2xl rounded-2xl border border-slate-800/80 sm:px-10">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Access Role
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="block w-full px-3 py-2.5 rounded-lg glass-input text-sm"
                            >
                                <option value="vendor">🏭 Vendor / Contractor</option>
                                <option value="procurement">💼 Procurement Officer</option>
                                <option value="manager">📈 Approving Manager</option>
                                <option value="admin">🔑 System Administrator</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                        <User className="w-4 h-4" />
                                    </span>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="John Doe"
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                        <Mail className="w-4 h-4" />
                                    </span>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="john@example.com"
                                        className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                    <Lock className="w-4 h-4" />
                                </span>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Min 6 characters"
                                    className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                />
                            </div>
                        </div>

                        {/* Vendor registration fields */}
                        {role === 'vendor' && (
                            <div className="space-y-4 pt-4 border-t border-slate-800/80 animate-fade-in">
                                <h3 className="text-sm font-semibold text-indigo-400">Vendor Profile Details</h3>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                            Organization Name
                                        </label>
                                        <div className="relative">
                                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                                <Building className="w-4 h-4" />
                                            </span>
                                            <input
                                                type="text"
                                                required={role === 'vendor'}
                                                value={orgName}
                                                onChange={(e) => setOrgName(e.target.value)}
                                                placeholder="Acme Corp"
                                                className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                            Phone Number
                                        </label>
                                        <div className="relative">
                                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                                <Phone className="w-4 h-4" />
                                            </span>
                                            <input
                                                type="text"
                                                required={role === 'vendor'}
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                placeholder="+1 (555) 019-2834"
                                                className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                        Company Address
                                    </label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 pl-3 pt-2.5 flex items-start text-slate-500">
                                            <MapPin className="w-4 h-4" />
                                        </span>
                                        <textarea
                                            required={role === 'vendor'}
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="123 Industrial Way, Suite A"
                                            rows={2}
                                            className="block w-full pl-10 pr-3 py-2 rounded-lg glass-input text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                        Capabilities / Categories (comma-separated)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                                            <Briefcase className="w-4 h-4" />
                                        </span>
                                        <input
                                            type="text"
                                            value={capabilities}
                                            onChange={(e) => setCapabilities(e.target.value)}
                                            placeholder="IT Hardware, Software, Cloud Solutions"
                                            className="block w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all cursor-pointer"
                            >
                                {submitting ? 'Registering...' : 'Register'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-xs text-slate-500">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
