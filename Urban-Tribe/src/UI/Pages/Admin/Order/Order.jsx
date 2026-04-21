import React, { useEffect, useState } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import { toast } from "react-toastify";
import { BE_URL } from "../../../../Config";
import { ShoppingBag, Package } from "lucide-react";

const STATUS_OPTIONS = ["pending", "processing", "shipped", "delivered", "cancelled"];

const statusColor = (status) => {
    switch (status) {
        case "delivered":   return "bg-green-100 text-green-700";
        case "cancelled":   return "bg-red-100 text-red-700";
        case "pending":     return "bg-orange-100 text-orange-700";
        case "shipped":     return "bg-blue-100 text-blue-700";
        case "processing":  return "bg-indigo-100 text-indigo-700";
        default:            return "bg-gray-100 text-gray-600";
    }
};

const paymentColor = (status) => {
    return status === "paid"
        ? "bg-green-100 text-green-700"
        : "bg-yellow-100 text-yellow-700";
};

export default function Order() {
    const [orders, setOrders] = useState([]);
    const [cookies] = useCookies(["token"]);
    const [loading, setLoading] = useState(true);
    const [expandedOrder, setExpandedOrder] = useState(null);

    const fetchOrders = () => {
        if (!cookies.token) return;
        setLoading(true);
        axios.get(`${BE_URL}/order/getAll`, {
            headers: { Authorization: "Bearer " + cookies?.token }
        })
        .then((res) => setOrders(res.data.data || []))
        .catch(() => toast.error("Failed to load orders"))
        .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchOrders();
    }, [cookies.token]);

    const updateStatus = (id, newStatus) => {
        axios.put(`${BE_URL}/order/update/${id}`, { status: newStatus }, {
            headers: { Authorization: "Bearer " + cookies?.token }
        })
        .then(() => {
            toast.success("Order status updated");
            fetchOrders();
        })
        .catch(() => toast.error("Failed to update status"));
    };

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Order Management</h1>
                    <p className="text-gray-500 mt-1">{orders.length} total orders</p>
                </div>
                <button
                    onClick={fetchOrders}
                    className="px-5 py-2 bg-[#d11e33] text-white rounded-xl text-sm font-bold hover:bg-black transition-colors"
                >
                    Refresh
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#d11e33]" />
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-24 text-gray-400">
                        <ShoppingBag size={56} className="mx-auto mb-4 text-gray-200" />
                        <p className="text-xl font-bold text-gray-600">No orders yet</p>
                        <p className="text-sm mt-2">Orders placed by customers will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Order ID</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Customer</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Items</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Total</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Payment</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Delivery Status</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {orders.map((order) => (
                                    <React.Fragment key={order._id}>
                                        <tr className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-xs text-gray-500 font-bold">
                                                #{order._id.slice(-8).toUpperCase()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-gray-800 text-sm">{order?.userId?.name || "Guest"}</p>
                                                <p className="text-xs text-gray-400">{order?.userId?.email || "—"}</p>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-700">
                                                {order?.products?.length || 0} item{order?.products?.length !== 1 ? "s" : ""}
                                            </td>
                                            <td className="px-6 py-4 font-extrabold text-gray-900 text-sm">
                                                ₹ {order?.totalAmount?.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${paymentColor(order?.paymentStatus)}`}>
                                                    {order?.paymentStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => updateStatus(order._id, e.target.value)}
                                                    className={`text-xs font-bold rounded-xl border-0 py-1.5 px-3 cursor-pointer focus:ring-2 focus:ring-[#d11e33] outline-none ${statusColor(order.status)}`}
                                                >
                                                    {STATUS_OPTIONS.map(s => (
                                                        <option key={s} value={s} className="bg-white text-gray-800">{s}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                                                    className="text-xs font-bold text-[#d11e33] hover:text-black transition-colors"
                                                >
                                                    {expandedOrder === order._id ? "Hide ▲" : "View ▼"}
                                                </button>
                                            </td>
                                        </tr>

                                        {/* Expandable Product Details */}
                                        {expandedOrder === order._id && (
                                            <tr>
                                                <td colSpan="7" className="bg-gray-50 px-8 py-4 border-b border-gray-100">
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <Package size={16} className="text-[#d11e33]" />
                                                        <span className="text-sm font-bold text-gray-700">Order Items</span>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                        {order.products?.map((item, i) => (
                                                            <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                                                                {item.productId?.thumbnail && (
                                                                    <img
                                                                        src={item.productId.thumbnail}
                                                                        alt={item.productId?.title}
                                                                        className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                                                                        onError={e => e.target.style.display = "none"}
                                                                    />
                                                                )}
                                                                <div className="min-w-0">
                                                                    <p className="text-sm font-bold text-gray-800 truncate">{item.productId?.title || "Product"}</p>
                                                                    <p className="text-xs text-gray-400">Qty: {item.count} × ₹{item.productId?.price?.toLocaleString()}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    {order.address && (
                                                        <div className="mt-3 text-xs text-gray-500 bg-white rounded-xl px-4 py-3 border border-gray-100 inline-block">
                                                            <span className="font-bold text-gray-700">Ship to: </span>
                                                            {order.address.add}, {order.address.city}, {order.address.state} - {order.address.pinCode}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
