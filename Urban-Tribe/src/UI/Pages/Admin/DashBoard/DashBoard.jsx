import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useCookies } from 'react-cookie';
import { Users, ShoppingCart, IndianRupee, TrendingUp, Package, ArrowRight, Activity } from 'lucide-react';
import { BE_URL } from '../../../../Config';
import { toast } from 'react-toastify';

export default function DashBoard() {
    const [cookies] = useCookies(["token"]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalOrders: 0,
        totalRevenue: 0,
        categorySales: [],
        recentOrders: [],
        statusBreakdown: [],
        paymentBreakdown: []
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await axios.get(`${BE_URL}/admin/analytics`, {
                    headers: { Authorization: "Bearer " + cookies?.token }
                });

                if (response.data.status === 200) {
                    setStats(response.data.data);
                }
            } catch (error) {
                console.error("Failed to load dashboard data", error);
                toast.error("Failed to sync analytics");
            } finally {
                setLoading(false);
            }
        };

        if (cookies?.token) {
            fetchDashboardData();
        }
    }, [cookies?.token]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#d11e33]"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Info */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Executive Dashboard</h1>
                    <p className="text-gray-500 mt-1">Real-time overview of your store's performance.</p>
                </div>
                <div className="flex gap-2 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                    <span className="px-4 py-2 text-xs font-semibold text-[#d11e33] bg-red-50 rounded-lg">LIVE MONITORING</span>
                </div>
            </div>
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Revenue Card */}
                <div 
                    onClick={() => navigate('/admin-revenue')}
                    className="bg-gradient-to-br from-[#d11e33] to-[#911423] rounded-2xl shadow-xl p-6 text-white relative overflow-hidden group cursor-pointer hover:scale-[1.03] transition-all duration-300"
                >
                    <div className="relative z-10">
                        <div className="flex justify-between items-start">
                            <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md">
                                <IndianRupee size={24} />
                            </div>
                            <TrendingUp size={20} className="text-white/50 group-hover:text-white transition-colors" />
                        </div>
                        <div className="mt-4">
                            <p className="text-white/70 text-sm font-medium uppercase tracking-wider">Paid Revenue</p>
                            <h2 className="text-4xl font-extrabold mt-1">₹ {stats.totalRevenue.toLocaleString()}</h2>
                        </div>
                    </div>
                </div>

                {/* Orders Card */}
                <div 
                    onClick={() => navigate('/admin-orders')}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5 cursor-pointer hover:shadow-md hover:scale-[1.03] transition-all duration-300"
                >
                    <div className="p-4 bg-green-50 text-green-600 rounded-2xl">
                        <ShoppingCart size={32} />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Total Orders</p>
                        <h2 className="text-3xl font-bold text-gray-800">{stats.totalOrders}</h2>
                    </div>
                </div>

                {/* Users Card */}
                <div 
                    onClick={() => navigate('/admin-users')}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5 cursor-pointer hover:shadow-md hover:scale-[1.03] transition-all duration-300"
                >
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                        <Users size={32} />
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Total Customers</p>
                        <h2 className="text-3xl font-bold text-gray-800">{stats.totalUsers}</h2>
                    </div>
                </div>
            </div>


            {/* Recent Orders / Customer Activity */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 pt-10">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Activity size={20} className="text-[#d11e33]" />
                        Recent Customer Activity
                    </h2>
                    <button 
                        onClick={() => navigate('/admin-orders')} 
                        className="text-sm font-bold text-[#d11e33] hover:text-black transition-colors flex items-center gap-1 group"
                    >
                        View All Orders <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                <div className="space-y-6">
                    {stats.recentOrders && stats.recentOrders.length > 0 ? (
                        stats.recentOrders.map((order, idx) => {
                            // Requirement 5: Mandatory Debug Log
                            console.log("Activity Order:", order);

                            // Flexible mapping for different field names (userId vs user)
                            const user = order?.userId || order?.user;
                            const displayName = user?.name || 'Guest';
                            const displayEmail = user?.email || 'No Email Registered';

                            return (
                                <div key={order._id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 border border-transparent hover:border-[#d11e33]/20 hover:bg-white transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-red-50 text-[#d11e33] flex items-center justify-center font-bold text-lg">
                                            {(displayName)[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-black text-gray-800">{displayName}</span>
                                                <span className="text-gray-500 text-sm">placed an order</span>
                                                <span className="text-[10px] font-black bg-green-50 text-green-600 px-2 py-0.5 rounded-full">₹{order.totalAmount.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center gap-3 mt-1">
                                                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">Order #{order._id.slice(-8).toUpperCase()}</p>
                                                <p className="text-[11px] text-gray-300">•</p>
                                                <p className="text-[11px] text-gray-400 font-bold">{displayEmail}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-gray-500">
                                            {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                        </p>
                                        <p className="text-[10px] text-gray-300 font-bold uppercase tracking-tighter">
                                            {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-10 text-gray-400 italic bg-gray-50 rounded-2xl border border-dashed">
                            No recent customer activity recorded.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
