import axios from "axios"
import { useEffect, useState } from "react"
import { useCookies } from "react-cookie"
import { BE_URL } from "../../../../Config"
import { User as UserIcon, Mail, Phone, MapPin, Clock, ShoppingCart, Package, LogIn, X } from "lucide-react"
import { toast } from "react-toastify"

function ActivityBadge({ action }) {
    const map = {
        LOGIN:       { label: "Login",       color: "bg-blue-100 text-blue-700" },
        REGISTER:    { label: "Registered",  color: "bg-green-100 text-green-700" },
        ADD_TO_CART: { label: "Added to Cart", color: "bg-orange-100 text-orange-700" },
        PURCHASE:    { label: "Purchase",    color: "bg-purple-100 text-purple-700" },
        LOGOUT:      { label: "Logout",      color: "bg-gray-100 text-gray-600" },
    };
    const { label, color } = map[action] || { label: action, color: "bg-gray-100 text-gray-600" };
    return (
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${color}`}>
            {label}
        </span>
    );
}

function UserDetailModal({ userId, token, onClose }) {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;
        axios.get(`${BE_URL}/user/getUserById/${userId}`, {
            headers: { Authorization: "Bearer " + token }
        }).then(res => {
            setUserData(res.data.data);
        }).catch(() => {
            toast.error("Failed to load user details");
        }).finally(() => setLoading(false));
    }, [userId, token]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#1e1e1e] to-[#3a3a3a] p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#d11e33] flex items-center justify-center text-white text-2xl font-bold">
                            {userData?.name?.[0]?.toUpperCase() || "?"}
                        </div>
                        <div>
                            <h2 className="text-white text-xl font-bold">{userData?.name || "Loading..."}</h2>
                            <p className="text-gray-400 text-sm">{userData?.email}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/10">
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto flex-1 p-6 space-y-6">
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#d11e33]" />
                        </div>
                    ) : (
                        <>
                            {/* Info Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                                    <Mail size={18} className="text-[#d11e33]" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Email</p>
                                        <p className="text-sm font-semibold text-gray-800 truncate">{userData?.email || "—"}</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                                    <Phone size={18} className="text-[#d11e33]" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Phone</p>
                                        <p className="text-sm font-semibold text-gray-800">{userData?.number || "—"}</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                                    <MapPin size={18} className="text-[#d11e33]" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">City</p>
                                        <p className="text-sm font-semibold text-gray-800">{userData?.address?.[0]?.city || "—"}</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                                    <Clock size={18} className="text-[#d11e33]" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Last Login</p>
                                        <p className="text-sm font-semibold text-gray-800">
                                            {userData?.lastLogin
                                                ? new Date(userData.lastLogin).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                                                : "Never"}
                                        </p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                                    <LogIn size={18} className="text-[#d11e33]" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Registered</p>
                                        <p className="text-sm font-semibold text-gray-800">
                                            {userData?.createdAt
                                                ? new Date(userData.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })
                                                : "—"}
                                        </p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                                    <ShoppingCart size={18} className="text-[#d11e33]" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Total Activities</p>
                                        <p className="text-sm font-semibold text-gray-800">{userData?.activityLog?.length || 0} events</p>
                                    </div>
                                </div>
                            </div>

                            {/* Activity Log */}
                            <div>
                                <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <Package size={18} className="text-[#d11e33]" />
                                    Activity Log
                                    <span className="text-xs text-gray-400 font-normal ml-1">(latest first)</span>
                                </h3>
                                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                                    {userData?.activityLog && userData.activityLog.length > 0 ? (
                                        [...userData.activityLog].reverse().map((log, i) => (
                                            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                                                <ActivityBadge action={log.action} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm text-gray-700 truncate">{log.details}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">
                                                        {new Date(log.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-gray-400 italic bg-gray-50 rounded-2xl border border-dashed">
                                            No activity recorded yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function User() {
    const [cookies] = useCookies(["token"])
    const [users, setUsers] = useState([])
    const [selectedUserId, setSelectedUserId] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!cookies.token) return

        axios.get(`${BE_URL}/user/getAll`, {
            headers: { "Authorization": "Bearer " + cookies.token }
        }).then((res) => {
            setUsers(res?.data?.data || [])
        }).catch((err) => {
            console.error("Failed to load users:", err)
            toast.error("Failed to load users")
        }).finally(() => setLoading(false))
    }, [cookies.token])

    const customers = users.filter(u => u?.userType !== "admin")

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
                    <p className="text-gray-500 mt-1">{customers.length} registered customers</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#d11e33]" />
                    </div>
                ) : customers.length === 0 ? (
                    <div className="text-center py-20 text-gray-400">
                        <UserIcon size={48} className="mx-auto mb-4 text-gray-300" />
                        <p className="text-lg font-semibold">No customers registered yet.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">#</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Customer</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Location</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Mobile</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Last Login</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Activity</th>
                                    <th className="px-6 py-4 text-[11px] text-gray-400 uppercase font-bold tracking-wider">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {customers.map((user, index) => (
                                    <tr key={user?._id} className="hover:bg-gray-50 transition-colors group">
                                        <td className="px-6 py-4 text-sm text-gray-400 font-semibold">{index + 1}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#d11e33] to-[#911423] flex items-center justify-center text-white font-bold text-sm shrink-0">
                                                    {user?.name?.[0]?.toUpperCase() || "?"}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-800 text-sm">{user?.name || "—"}</p>
                                                    <p className="text-xs text-gray-400">{user?.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{user?.address?.[0]?.city || "—"}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{user?.number || "—"}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {user?.lastLogin
                                                ? new Date(user.lastLogin).toLocaleDateString("en-IN", { dateStyle: "medium" })
                                                : <span className="text-gray-300 italic">Never</span>
                                            }
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs font-bold text-[#d11e33] bg-red-50 px-3 py-1 rounded-full">
                                                {user?.activityLog?.length || 0} events
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => setSelectedUserId(user._id)}
                                                className="text-xs font-bold text-white bg-[#d11e33] hover:bg-black px-4 py-1.5 rounded-xl transition-colors"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* User Detail Modal */}
            {selectedUserId && (
                <UserDetailModal
                    userId={selectedUserId}
                    token={cookies.token}
                    onClose={() => setSelectedUserId(null)}
                />
            )}
        </div>
    )
}