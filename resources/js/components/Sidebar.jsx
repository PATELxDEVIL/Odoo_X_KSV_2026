import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    LayoutDashboard, 
    Users, 
    FileText, 
    FileSpreadsheet, 
    ShoppingBag, 
    Receipt, 
    History, 
    BarChart3, 
    LogOut,
    UserCircle,
    UserCheck
} from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useAuth();

    if (!user) return null;

    const navItems = [
        {
            name: 'Dashboard',
            path: '/dashboard',
            icon: LayoutDashboard,
            roles: ['admin', 'procurement', 'manager', 'vendor']
        },
        {
            name: 'Vendor Directory',
            path: '/vendors',
            icon: Users,
            roles: ['admin', 'procurement', 'manager']
        },
        {
            name: 'RFQs & Tenders',
            path: '/rfqs',
            icon: FileText,
            roles: ['admin', 'procurement', 'manager', 'vendor']
        },
        {
            name: 'Quotations',
            path: '/quotations',
            icon: FileSpreadsheet,
            roles: ['vendor'] // vendors see their submissions, procurement view quotes under specific RFQs
        },
        {
            name: 'Workflow Approvals',
            path: '/approvals',
            icon: UserCheck,
            roles: ['admin', 'manager']
        },
        {
            name: 'Purchase Orders',
            path: '/purchase-orders',
            icon: ShoppingBag,
            roles: ['admin', 'procurement', 'manager', 'vendor']
        },
        {
            name: 'Invoices',
            path: '/invoices',
            icon: Receipt,
            roles: ['admin', 'procurement', 'manager', 'vendor']
        },
        {
            name: 'Audit Trail',
            path: '/logs',
            icon: History,
            roles: ['admin', 'procurement', 'manager']
        },
        {
            name: 'Reports & Spend',
            path: '/reports',
            icon: BarChart3,
            roles: ['admin', 'procurement', 'manager']
        }
    ];

    const filteredItems = navItems.filter(item => item.roles.includes(user.role));

    return (
        <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full">
            {/* Branding Header */}
            <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950">
                <span className="text-xl font-bold font-heading bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                    VendorBridge
                </span>
                <span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-semibold bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20">
                    ERP
                </span>
            </div>

            {/* User Profile Card */}
            <div className="p-4 border-b border-slate-800/60 bg-slate-950/20">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <UserCircle className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                        <h4 className="text-sm font-semibold truncate">{user.name}</h4>
                        <span className="text-[10px] uppercase font-bold text-slate-400 px-1.5 py-0.5 bg-slate-800 rounded">
                            {user.role}
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {filteredItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => 
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                                    isActive 
                                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                                }`
                            }
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Log Out Footer */}
            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
