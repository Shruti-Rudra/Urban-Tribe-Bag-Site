import React, { useState } from "react"
import { useCookies } from "react-cookie"
import { useNavigate } from "react-router-dom"
import { BE_URL } from "../../../../Config"
import axios from "axios"
import { toast } from "react-toastify"

export default function Profile() {
    let [cookie, setCookie, removeCookie] = useCookies([])
    const navigate = useNavigate()
    const [isEditing, setIsEditing] = useState(false)
    const [formData, setFormData] = useState({
        name: cookie?.user?.name || "",
        number: cookie?.user?.number || "",
        street: cookie?.user?.address?.[0]?.street || cookie?.user?.address?.[0]?.add || "",
        pinCode: cookie?.user?.address?.[0]?.pinCode || ""
    })
    const [loading, setLoading] = useState(false)

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData({ ...formData, [name]: value })
    }

    // Toggle edit mode
    const handleEdit = () => {
        setFormData({
            name: cookie?.user?.name || "",
            number: cookie?.user?.number || "",
            street: cookie?.user?.address?.[0]?.street || cookie?.user?.address?.[0]?.add || "",
            pinCode: cookie?.user?.address?.[0]?.pinCode || ""
        })
        setIsEditing(true)
    }

    // Cancel editing
    const handleCancel = () => {
        setIsEditing(false)
    }

    // Save changes
    const handleSave = async () => {
        // Validation
        if (!formData.name.trim()) {
            toast.error("Name is required")
            return
        }
        if (!formData.number || !/^[0-9]{10}$/.test(formData.number)) {
            toast.error("Phone must be exactly 10 digits")
            return
        }
        if (cookie?.user?.userType !== "admin") {
            if (!formData.street.trim()) {
                toast.error("Street address is required")
                return
            }
            if (!formData.pinCode.trim() || !/^[0-9]{6}$/.test(formData.pinCode)) {
                toast.error("Valid 6-digit pin code is required")
                return
            }
        }

        setLoading(true)
        try {
            const updatePayload = {
                name: formData.name,
                number: formData.number,
                address: {
                    street: formData.street,
                    pinCode: formData.pinCode
                }
            }

            const response = await axios.put(`${BE_URL}/user/update/${cookie.user._id}`, updatePayload, {
                headers: {
                    Authorization: `Bearer ${cookie.token}`
                }
            })

            if (response.data.status === 200) {
                // Update cookie with new user data
                setCookie("user", response.data.data, { path: "/" })
                toast.success("Profile updated successfully")
                setIsEditing(false)
            } else {
                toast.error(response.data.message || "Failed to update profile")
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    // logout handler
    const logoutHandler = () => {
        removeCookie("token")
        removeCookie("user")
        navigate("/")
        window.scrollTo(0, 0)
    }

    const inputClass = "border rounded px-2 py-1 w-full focus:outline-none focus:ring-1 focus:ring-[#d11e33]"

    return (
        <div className="ml-36 mr-36">
            <h1 className="text-center mb-14 text-4xl font-semibold mt-3">ACCOUNT</h1>
            <div className="flex justify-between items-center mb-9">
                <h3 className="font-semibold text-xl">ACCOUNT DETAILS</h3>
            </div>
            <div>
                <ul className="max-w-2xl">
                    <li className="py-3 border-b-2 flex items-center">
                        <span className="w-32 font-medium">Name :</span>
                        {isEditing ? (
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={inputClass}
                            />
                        ) : (
                            <span>{cookie?.user?.name || "Admin"}</span>
                        )}
                    </li>
                    <li className="py-3 border-b-2 flex items-center">
                        <span className="w-32 font-medium">Email :</span>
                        {isEditing ? (
                            <input
                                type="email"
                                value={cookie.user.email}
                                readOnly
                                className={`${inputClass} bg-gray-100 cursor-not-allowed`}
                            />
                        ) : (
                            <span>{cookie.user.email}</span>
                        )}
                    </li>
                    <li className="py-3 border-b-2 flex items-center">
                        <span className="w-32 font-medium">User Type :</span>
                        <span>{cookie.user.userType}</span>
                    </li>
                    {
                        cookie?.user?.userType !== "admin" &&
                        <>
                            <li className="py-3 border-b-2 flex items-center">
                                <span className="w-32 font-medium">ADDRESS :</span>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="street"
                                        value={formData.street}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                ) : (
                                    <span>{cookie?.user?.address?.[0]?.street || cookie?.user?.address?.[0]?.add}</span>
                                )}
                            </li>
                            <li className="py-3 border-b-2 flex items-center">
                                <span className="w-32 font-medium">COUNTRY :</span>
                                <span>India</span>
                            </li>
                            <li className="py-3 border-b-2 flex items-center">
                                <span className="w-32 font-medium">ZIP :</span>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="pinCode"
                                        value={formData.pinCode}
                                        onChange={handleChange}
                                        maxLength={6}
                                        className={inputClass}
                                    />
                                ) : (
                                    <span>{cookie?.user?.address?.[0]?.pinCode}</span>
                                )}
                            </li>
                            <li className="py-3 mb-5 border-b-2 flex items-center">
                                <span className="w-32 font-medium">PHONE :</span>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="number"
                                        value={formData.number}
                                        onChange={handleChange}
                                        maxLength={10}
                                        className={inputClass}
                                    />
                                ) : (
                                    <span>{cookie?.user?.number}</span>
                                )}
                            </li>
                        </>
                    }
                </ul>
                <div className="flex gap-4">
                    {isEditing ? (
                        <>
                            <button
                                className="p-2 mt-4 rounded-md !border-2 font-semibold !border-green-600 text-green-600 hover:text-white hover:bg-green-600 min-w-[100px] transition-all"
                                onClick={handleSave}
                                disabled={loading}
                            >
                                {loading ? "SAVING..." : "SAVE"}
                            </button>
                            <button
                                className="p-2 mt-4 rounded-md !border-2 font-semibold !border-gray-500 text-gray-500 hover:text-white hover:bg-gray-500 min-w-[100px] transition-all"
                                onClick={handleCancel}
                            >
                                CANCEL
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                className="p-2 mt-4 rounded-md !border-2 font-semibold !border-[#d11e33] text-[#d11e33] hover:text-white hover:bg-[#d11e33] min-w-[100px] transition-all"
                                onClick={handleEdit}
                            >
                                EDIT
                            </button>
                            <button
                                className="p-2 mt-4 rounded-md !border-2 font-semibold !border-[#d11e33] text-[#d11e33] hover:text-white hover:bg-[#d11e33] min-w-[100px] transition-all"
                                onClick={logoutHandler}
                            >
                                LOGOUT
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
