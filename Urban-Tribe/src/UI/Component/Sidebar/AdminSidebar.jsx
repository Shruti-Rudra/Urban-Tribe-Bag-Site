import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Box, 
    Users, 
    ShoppingCart, 
    Menu, 
    X,
    ChevronRight,
    ExternalLink,
    IndianRupee,
    MessageSquare
} from 'lucide-react';

const AdminSidebar = ({ isCollapsed, toggleSidebar }) => {
    const navigate = useNavigate();
    const menuItems = [
        { label: 'Dashboard', path: '/admin-dashboard', icon: <LayoutDashboard size={20} /> },
        { label: 'Products', path: '/admin-product', icon: <Box size={20} /> },
        { label: 'Users', path: '/admin-users', icon: <Users size={20} /> },
        { label: 'Orders', path: '/admin-orders', icon: <ShoppingCart size={20} /> },
        { label: 'Revenue', path: '/admin-revenue', icon: <IndianRupee size={20} /> },
        { label: 'Contact Messages', path: '/admin-contact', icon: <MessageSquare size={20} /> },
    ];

    return (
        <>
            {/* Mobile Toggle Button (Only visible on small screens) */}
            <button 
                onClick={toggleSidebar}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#d11e33] text-white rounded-md shadow-lg"
            >
                {isCollapsed ? <Menu size={24} /> : <X size={24} />}
            </button>

            {/* Sidebar Container */}
            <aside 
                className={`
                    fixed top-0 left-0 h-full bg-[#1e1e1e] text-white transition-all duration-300 z-40
                    ${isCollapsed ? '-translate-x-full' : 'translate-x-0'}
                    lg:translate-x-0 lg:static lg:block
                    w-64 border-r border-gray-800 shadow-2xl
                `}
            >
                <div className="flex flex-col h-full">
                    {/* Brand / Logo Section */}
                    <div 
                        className="p-6 border-b border-gray-800 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors"
                        onClick={() => navigate('/admin-dashboard')}
                    >
                        <div className="w-8 h-8 bg-[#d11e33] rounded-lg flex items-center justify-center font-bold text-xl">
                            U
                        </div>
                        <span className="text-xl font-bold tracking-tight">Admin<span className="text-[#d11e33]">Hub</span></span>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 py-6 px-4 space-y-2">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `
                                    flex items-center justify-between p-3 rounded-xl transition-all duration-200 group
                                    ${isActive 
                                        ? 'bg-[#d11e33] text-white shadow-lg shadow-[#d11e33]/20' 
                                        : 'hover:bg-white/10 text-gray-400 hover:text-white'}
                                `}
                            >
                                <div className="flex items-center gap-3">
                                    {item.icon}
                                    <span className="font-medium">{item.label}</span>
                                </div>
                                <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                            </NavLink>
                        ))}
                    </nav>

                    {/* Footer / Store Link */}
                    <div className="p-4 border-t border-gray-800">
                        <NavLink 
                            to="/" 
                            className="flex items-center justify-center gap-2 w-full p-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl transition-all text-sm font-medium border border-white/5"
                        >
                            <ExternalLink size={16} />
                            View Website
                        </NavLink>
                        <div className="mt-4 bg-gray-800/50 rounded-lg p-3 text-[10px] text-gray-500 text-center">
                            <p className="font-semibold text-gray-400 mb-1">Urban Tribe v2.1</p>
                            <p>Admin Control Panel</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Backdrop for mobile */}
            {!isCollapsed && (
                <div 
                    className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30"
                    onClick={toggleSidebar}
                />
            )}
        </>
    );
};

export default AdminSidebar;
