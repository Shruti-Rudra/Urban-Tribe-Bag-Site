import axios from "axios";
import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import { BE_URL } from "../../../../Config";
import {
    Mail,
    Trash2,
    CheckCircle2,
    MessageSquare,
    Clock,
    User as UserIcon,
    AlertCircle,
    Eye
} from "lucide-react";
import { toast } from "react-toastify";

function MessageDetailModal({ message, onClose }) {
    if (!message) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col scale-in">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#1e1e1e] to-[#3a3a3a] p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#d11e33] flex items-center justify-center text-white">
                            <MessageSquare size={20} />
                        </div>
                        <div>
                            <h2 className="text-white font-bold">Message Details</h2>
                            <p className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">{new Date(message.createdAt).toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-[#d11e33] shrink-0 font-bold">
                            {message.name[0].toUpperCase()}
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">From</p>
                            <p className="font-bold text-gray-800 text-lg leading-tight">{message.name}</p>
                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                                <Mail size={14} className="text-[#d11e33]" />
                                {message.email}
                            </p>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-3">Message Content</p>
                        <p className="text-gray-700 leading-relaxed text-sm italic">"{message.message}"</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-gray-50 border-t flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-8 py-2.5 bg-[#d11e33] text-white font-bold rounded-xl hover:bg-black transition-all"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AdminContact() {
    const [cookies] = useCookies(["token"]);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);

    const fetchMessages = async () => {
        try {
            const response = await axios.get(`${BE_URL}/contact/admin/all`, {
                headers: { Authorization: "Bearer " + cookies.token }
            });
            setMessages(response.data.data || []);
        } catch (error) {
            toast.error("Failed to load messages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (cookies.token) fetchMessages();
    }, [cookies.token]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this message?")) return;
        try {
            await axios.delete(`${BE_URL}/contact/admin/delete/${id}`, {
                headers: { Authorization: "Bearer " + cookies.token }
            });
            toast.success("Message deleted");
            setMessages(prev => prev.filter(m => m._id !== id));
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await axios.put(`${BE_URL}/contact/admin/mark-read/${id}`, {}, {
                headers: { Authorization: "Bearer " + cookies.token }
            });
            setMessages(prev => prev.map(m => m._id === id ? { ...m, isRead: true } : m));
        } catch (error) {
            toast.error("Failed to mark as read");
        }
    };

    return (
        <div className="p-8 animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight flex items-center gap-3">
                        <MessageSquare className="text-[#d11e33]" />
                        Contact Messages
                    </h1>
                    <p className="text-gray-500 mt-1">Found {messages.length} customer messages</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 flex items-center gap-2 shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-xs font-bold text-gray-600">{messages.filter(m => !m.isRead).length} Unread</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-[#d11e33] border-t-transparent" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-24 text-gray-400">
                        <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <AlertCircle size={40} className="text-gray-200" />
                        </div>
                        <p className="text-lg font-bold text-gray-800">No messages found.</p>
                        <p className="text-sm">When users contact you, their messages will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[#fcfdfe] border-b border-gray-50">
                                <tr>
                                    <th className="px-8 py-5 text-[10px] text-gray-400 uppercase font-black tracking-widest">Sender</th>
                                    <th className="px-6 py-5 text-[10px] text-gray-400 uppercase font-black tracking-widest">Message Snippet</th>
                                    <th className="px-6 py-5 text-[10px] text-gray-400 uppercase font-black tracking-widest">Date</th>
                                    <th className="px-6 py-5 text-[10px] text-gray-400 uppercase font-black tracking-widest text-center">Status</th>
                                    <th className="px-8 py-5 text-[10px] text-gray-400 uppercase font-black tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {messages.map((msg) => (
                                    <tr key={msg._id} className={`hover:bg-gray-50/50 transition-all group ${!msg.isRead ? 'bg-blue-50/20' : ''}`}>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-[14px] flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-lg ${!msg.isRead ? 'bg-gradient-to-br from-blue-500 to-blue-600' : 'bg-gradient-to-br from-gray-400 to-gray-500'}`}>
                                                    {msg.name[0].toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className={`text-sm leading-none mb-1 truncate ${!msg.isRead ? 'font-black text-gray-900' : 'font-bold text-gray-600'}`}>{msg.name}</p>
                                                    <p className="text-[11px] text-gray-400 flex items-center gap-1">
                                                        <Mail size={12} />
                                                        {msg.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 max-w-[300px]">
                                            <p className={`text-sm truncate ${!msg.isRead ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                                                {msg.message}
                                            </p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <p className="text-xs font-bold text-gray-700 leading-none mb-1">
                                                    {new Date(msg.createdAt).toLocaleDateString("en-IN", { day: '2-digit', month: 'short' })}
                                                </p>
                                                <p className="text-[10px] text-gray-400">
                                                    {new Date(msg.createdAt).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            {!msg.isRead ? (
                                                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                                                    Unread
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full">
                                                    <CheckCircle2 size={12} />
                                                    Read
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center justify-end gap-2 outline-none">
                                                <button
                                                    onClick={() => setSelectedMessage(msg)}
                                                    className="p-2 text-gray-400 hover:text-[#d11e33] hover:bg-red-50 rounded-lg transition-all"
                                                    title="View Message"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                {!msg.isRead && (
                                                    <button
                                                        onClick={() => handleMarkAsRead(msg._id)}
                                                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                                                        title="Mark as Read"
                                                    >
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(msg._id)}
                                                    className="p-2 text-gray-400 hover:text-[#d11e33] hover:bg-red-50 rounded-lg transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedMessage && (
                <MessageDetailModal
                    message={selectedMessage}
                    onClose={() => {
                        if (!selectedMessage.isRead) handleMarkAsRead(selectedMessage._id);
                        setSelectedMessage(null);
                    }}
                />
            )}
        </div>
    );
}
