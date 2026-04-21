import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import { BE_URL } from '../../../../Config';
import { IndianRupee, TrendingUp, Calendar, User, Package, Search } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AdminRevenue() {
    const [cookies] = useCookies(["token"]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${BE_URL}/order/getAll`, {
                headers: { Authorization: "Bearer " + cookies?.token }
            });

            // Defensive check for API structure
            console.log("Revenue API Response:", response.data);
            const allOrders = response.data?.data || response.data?.orders || [];
            console.log("Revenue Orders:", allOrders);
            setOrders(allOrders);

        } catch (error) {
            console.error("Failed to load revenue data", error);
            const errorMsg = error.response?.data?.message || "Failed to load revenue details";
            toast.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (cookies?.token) {
            fetchOrders();
        }
    }, [cookies?.token]);

    // Requirement 2: Strict paid revenue calculation for dashboard match
    const paidOrdersOnly = orders ? orders.filter(order => order?.paymentStatus === 'paid') : [];
    const totalPaidRevenue = paidOrdersOnly.reduce((acc, curr) => acc + (curr?.totalAmount || 0), 0);

    // Requirement 4: Fallback to ALL orders if filtering PAID returns empty
    const ordersToDisplay = paidOrdersOnly?.length > 0 ? paidOrdersOnly : (orders || []);

    const filteredOrders = ordersToDisplay.filter(order => {
        const query = searchTerm?.toLowerCase() || "";
        const name = (order?.userId?.name || "").toLowerCase();
        const email = (order?.userId?.email || "").toLowerCase();
        return name.includes(query) || email.includes(query);
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#d11e33]"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header section with Total Revenue */}
            <div className="bg-black border border-[#d11e33] rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-1">
                            <IndianRupee size={16} className="text-[#d11e33]" />
                            <span className="text-[10px] font-black uppercase tracking-widest bg-white text-black px-2 py-0.5 rounded-sm">Revenue Analytics</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tight text-white leading-tight">Financial Overview</h1>
                        <p className="text-gray-400 text-sm font-medium">Real-time tracking of all paid transactions.</p>
                    </div>
                    <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-6 min-w-[240px]">
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Paid Revenue</p>
                        <h2 className="text-4xl font-black text-white flex items-center gap-2">
                            ₹ {(totalPaidRevenue || 0).toLocaleString()}
                        </h2>
                        <div className="mt-3 flex items-center gap-2">
                            <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-bold">LIVE SYNCED</span>
                            <span className="text-[10px] text-gray-500 font-bold">{paidOrdersOnly?.length || 0} Paid Orders</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* List Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-red-50 text-[#d11e33] rounded-xl">
                            <Calendar size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 tracking-tight">Transaction History</h2>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by customer name or email..."
                            className="pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm w-full md:w-64 focus:ring-2 focus:ring-[#d11e33]/20 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[300px]">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 text-[11px] text-gray-400 uppercase font-black tracking-widest border-b border-gray-100">
                            <tr>
                                <th className="px-8 py-5">Product View</th>
                                <th className="px-8 py-5">Customer Details</th>
                                <th className="px-8 py-5">Item Breakdown</th>
                                <th className="px-8 py-5 text-center">Paid Amount</th>
                                <th className="px-8 py-5 text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredOrders.length > 0 ? (
                                filteredOrders.map((order) => {
                                    // Requirement 5: Mandatory Debug Log
                                    console.log("Order Debug:", order);

                                    // Flexible mapping for different field names
                                    const user = order?.userId || order?.user;
                                    const products = order?.products || order?.items || [];
                                    const firstProduct = products[0]?.productId || products[0];

                                    return (
                                        <tr key={order?._id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-8 py-6">
                                                {/* Requirement 2 & 3: Product View UI */}
                                                <div className="flex items-center gap-4">
                                                    {firstProduct?.thumbnail || firstProduct?.images?.[0] ? (
                                                        <img
                                                            src={firstProduct?.thumbnail || firstProduct?.images?.[0]}
                                                            alt={firstProduct?.title || "Product"}
                                                            className="w-[100px] h-[100px] object-cover rounded-xl shadow-sm border border-gray-100 group-hover:scale-105 transition-transform"
                                                            onError={(e) => {
                                                                e.target.src = "/default-product.png";
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-[100px] h-[100px] bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                                                            <Package size={32} />
                                                        </div>
                                                    )}
                                                    <div className="hidden lg:block">
                                                        <p className="text-xs font-black text-gray-800 max-w-[120px] truncate">
                                                            {firstProduct?.title || "Product Listing"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                {/* Requirement 1: User Data (Support userId/user) */}
                                                <div className="flex flex-col gap-1">
                                                    <p className="text-sm font-black text-gray-800">
                                                        {user?.name || 'Guest'}
                                                    </p>
                                                    <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">
                                                        {user?.email || 'No email registered'}
                                                    </p>
                                                    {/* Requirement 4: Removed #ID from here */}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="space-y-2">
                                                    {products.map((item, idx) => {
                                                        const p = item?.productId || item;
                                                        return (
                                                            <div key={idx} className="flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-[#d11e33]" />
                                                                <p className="text-xs font-bold text-gray-700 truncate w-48">
                                                                    {p?.title || 'Product'}
                                                                    <span className="text-gray-400 ml-1">
                                                                        (₹{(p?.price || 0).toLocaleString()} × {item?.count || 1})
                                                                    </span>
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-center">
                                                <div className="inline-block px-4 py-2 bg-green-50 text-green-600 rounded-2xl font-black text-sm">
                                                    ₹ {(order?.totalAmount || 0).toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <p className="text-sm font-bold text-gray-700">
                                                    {order?.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                                </p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                                                    {order?.createdAt ? new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                                                </p>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                orders.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="py-24 text-center">
                                            <div className="flex flex-col items-center gap-2 opacity-30">
                                                <Search size={48} />
                                                <p className="text-lg font-bold">No orders found</p>
                                                <p className="text-sm">We couldn't find any transactions in your history.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            )}

                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

