import axios from 'axios'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BE_URL } from '../../../../Config'
import { toast } from 'react-toastify'
import { useCookies } from 'react-cookie'
import { Country, State, City } from 'country-state-city'

const genderOptions = ["male", "female"]

const initialUser = {
    name: "",
    email: "",
    number: "",
    password: "",
    conPassword: "",
    gender: "",
    age: "",
}

const initialAddress = {
    country: "",
    state: "",
    city: "",
    street: "",
    pinCode: "",
}

// ── Validation ──────────────────────────────────────────────────
export const isPassValid = (pass) => {
    return {
        length: pass.length >= 8,
        upper: /[A-Z]/.test(pass),
        number: /[0-9]/.test(pass),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
    };
};

function validate(user, address) {
    if (!user.name.trim()) return "Full name is required.";
    if (!/^[A-Za-z\s]+$/.test(user.name)) return "Name should contain only letters.";
    if (!user.email.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) return "Enter a valid email address.";
    if (!user.number.trim()) return "Mobile number is required.";
    if (!/^[6-9][0-9]{9}$/.test(user.number)) return "Enter a valid 10-digit mobile number (starting with 6–9).";
    
    // Strict Password Validation
    const p = isPassValid(user.password);
    if (!p.length || !p.upper || !p.number || !p.special) return "Password does not meet security requirements.";
    
    if (user.password !== user.conPassword) return "Passwords do not match.";
    if (!user.gender) return "Please select your gender.";
    if (!address.country) return "Country is required.";
    if (!address.state) return "State is required.";
    if (!address.city) return "City is required.";
    if (!address.street.trim()) return "Street address is required.";
    if (!address.pinCode.trim()) return "Pincode is required.";
    if (!/^[0-9]{6}$/.test(address.pinCode)) return "Pincode must be exactly 6 digits.";
    return null;
}

function ErrorMsg({ msg }) {
    return msg ? <p className="text-red-500 text-xs mb-2 -mt-1">{msg}</p> : null;
}

export default function SignUp() {
    const [user, setUser] = useState(initialUser)
    const [address, setAddress] = useState(initialAddress)
    const [fieldErrors, setFieldErrors] = useState({})
    const [loading, setLoading] = useState(false)
    const [cookies, setCookie] = useCookies([])
    const navigate = useNavigate()

    const handleUser = (field, value) => {
        setUser(prev => ({ ...prev, [field]: value }))
        setFieldErrors(prev => ({ ...prev, [field]: "" }))
    }

    const handleAddress = (field, value) => {
        setAddress(prev => {
            const updated = { ...prev, [field]: value };
            // Reset dependent fields
            if (field === "country") {
                updated.state = "";
                updated.city = "";
            } else if (field === "state") {
                updated.city = "";
            }
            return updated;
        })
        setFieldErrors(prev => ({ ...prev, [field]: "" }))
    }

    const registerHandler = async (e) => {
        e?.preventDefault()

        const validationError = validate(user, address)
        if (validationError) {
            toast.error(validationError)
            return
        }

        setLoading(true)
        const { conPassword, ...userPayload } = user
        const mainData = { ...userPayload, address: [address] }

        try {
            const response = await axios.post(`${BE_URL}/user/signUp`, mainData)
            if (response.data?.status === 200) {
                setCookie("user", response.data.data, { path: "/" })
                setCookie("token", response.data.token, { path: "/" })
                toast.success("Account created successfully! Welcome 🎉")
                navigate("/")
                window.scrollTo(0, 0)
            } else {
                toast.error(response.data?.message || "Registration failed. Please try again.")
            }
        } catch (error) {
            const msg = error.response?.data?.message || error.message || "Something went wrong"
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    const inputClass = "mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-md px-3 py-2 text-sm outline-none"
    const labelClass = "font-semibold text-[#191919] text-sm"

    return (
        <div className='py-8 flex items-center flex-col'>
            <h1 className='font-medium text-3xl mb-12 text-[#191919]'>CREATE AN ACCOUNT</h1>
            <div className='flex flex-col items-start border w-[90%] max-w-lg px-8 text-sm py-9 rounded-lg shadow-sm'>
                <div className='flex justify-between w-full mb-4'>
                    <h3 className='font-medium text-xl'>PERSONAL INFORMATION</h3>
                    <span className='text-[#777777] text-xs'>* Required Fields</span>
                </div>

                <form autoComplete='off' className='w-full' onSubmit={registerHandler}>
                    {/* Name */}
                    <label htmlFor="name" className={labelClass}>Full Name *</label>
                    <input
                        type="text" id='name' value={user.name}
                        placeholder='e.g. Priya Sharma'
                        className={inputClass}
                        onChange={e => handleUser("name", e.target.value)}
                    />
                    <ErrorMsg msg={fieldErrors.name} />

                    {/* Email */}
                    <label htmlFor="email" className={labelClass}>Email Address *</label>
                    <input
                        type="email" id='email' value={user.email}
                        placeholder='e.g. priya@gmail.com'
                        className={inputClass}
                        onChange={e => handleUser("email", e.target.value)}
                    />
                    <ErrorMsg msg={fieldErrors.email} />

                    {/* Mobile */}
                    <label htmlFor="number" className={labelClass}>Mobile Number *</label>
                    <input
                        type="tel" id='number' value={user.number}
                        placeholder='10-digit number starting with 6–9'
                        maxLength={10}
                        className={inputClass}
                        onChange={e => handleUser("number", e.target.value.replace(/\D/g, ""))}
                    />
                    <ErrorMsg msg={fieldErrors.number} />

                    {/* Gender */}
                    <label className={labelClass}>Gender *</label>
                    <div className='flex gap-6 mb-3 mt-2'>
                        {genderOptions.map((g) => (
                            <label key={g} className='flex items-center gap-2 cursor-pointer text-sm'>
                                <input
                                    type="radio" name='gender' value={g}
                                    checked={user.gender === g}
                                    className="focus:ring-0 accent-[#d11e33]"
                                    onChange={() => handleUser("gender", g)}
                                />
                                <span className='capitalize'>{g}</span>
                            </label>
                        ))}
                    </div>

                    <hr className='my-4 border-gray-100' />
                    <h3 className='font-medium text-base mb-3 text-gray-700'>ADDRESS</h3>

                    {/* Country */}
                    <label htmlFor="country" className={labelClass}>Country *</label>
                    <select
                        id='country'
                        value={address.country}
                        className={inputClass}
                        onChange={e => handleAddress("country", e.target.value)}
                    >
                        <option value="">Select Country</option>
                        {Country.getAllCountries().map(c => (
                            <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                        ))}
                    </select>

                    {/* State & City */}
                    <div className='flex gap-3'>
                        <div className='flex-1'>
                            <label htmlFor="state" className={labelClass}>State *</label>
                            <select
                                id='state'
                                value={address.state}
                                disabled={!address.country}
                                className={`${inputClass} disabled:opacity-50`}
                                onChange={e => handleAddress("state", e.target.value)}
                            >
                                <option value="">Select State</option>
                                {address.country && State.getStatesOfCountry(address.country).map(s => (
                                    <option key={s.isoCode} value={s.isoCode}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className='flex-1'>
                            <label htmlFor="city" className={labelClass}>City *</label>
                            <select
                                id='city'
                                value={address.city}
                                disabled={!address.state}
                                className={`${inputClass} disabled:opacity-50`}
                                onChange={e => handleAddress("city", e.target.value)}
                            >
                                <option value="">Select City</option>
                                {address.country && address.state && City.getCitiesOfState(address.country, address.state).map(c => (
                                    <option key={c.name} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Street Address */}
                    <label htmlFor="street" className={labelClass}>Street Address *</label>
                    <input
                        type="text" id='street' value={address.street}
                        placeholder='e.g. 12, MG Road, Apartment B'
                        className={inputClass}
                        onChange={e => handleAddress("street", e.target.value)}
                    />

                    {/* Pincode */}
                    <label htmlFor="pincode" className={labelClass}>Pincode *</label>
                    <input
                        type="text" id='pincode' value={address.pinCode}
                        placeholder='6-digit pincode'
                        maxLength={6}
                        className={inputClass}
                        onChange={e => handleAddress("pinCode", e.target.value.replace(/\D/g, ""))}
                    />

                    <hr className='my-4 border-gray-100' />
                    <h3 className='font-medium text-base mb-3 text-gray-700'>SECURITY</h3>

                    {/* Password */}
                    <label htmlFor="password" className={labelClass}>Password *</label>
                    <input
                        type="password" id='password' value={user.password}
                        placeholder='Enter a strong password'
                        className={inputClass}
                        onChange={e => handleUser("password", e.target.value)}
                    />
                    
                    {/* Live Validation UI */}
                    <div className='bg-gray-50 p-3 rounded-md mb-4 mt-2 border border-gray-100'>
                        <p className='text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2'>Security Requirements</p>
                        <div className='grid grid-cols-2 gap-2 text-xs'>
                            {[
                                { label: "8+ Characters", met: isPassValid(user.password).length },
                                { label: "Uppercase Letter", met: isPassValid(user.password).upper },
                                { label: "A Number", met: isPassValid(user.password).number },
                                { label: "Special Character", met: isPassValid(user.password).special },
                            ].map((rule, i) => (
                                <div key={i} className={`flex items-center gap-1.5 ${rule.met ? 'text-green-600' : 'text-gray-400'}`}>
                                    <span>{rule.met ? '✔' : '○'}</span>
                                    <span>{rule.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <label htmlFor="conPassword" className={labelClass}>Confirm Password *</label>
                    <input
                        type="password" id='conPassword' value={user.conPassword}
                        placeholder='Re-enter your password'
                        className={inputClass}
                        onChange={e => handleUser("conPassword", e.target.value)}
                    />
                    {user.conPassword && user.password !== user.conPassword && (
                        <p className='text-red-500 text-xs mt-1 mb-2'>Passwords do not match</p>
                    )}
                    {user.conPassword && user.password === user.conPassword && user.password.length >= 8 && (
                        <p className='text-green-500 text-xs mt-1 mb-2'>✓ Passwords match</p>
                    )}

                    <div className='flex items-center gap-4 mt-6'>
                        <button
                            type="submit"
                            disabled={loading}
                            className="ring-2 ring-[#d11e33] px-8 py-2 text-[#d11e33] hover:bg-[#d11e33] hover:text-white rounded-md font-semibold transition-all disabled:opacity-60"
                        >
                            {loading ? "Creating..." : "CREATE ACCOUNT"}
                        </button>
                        <span
                            className='text-[#d11e33] hover:text-[#191919] cursor-pointer text-sm'
                            onClick={() => navigate("/signin")}
                        >
                            Already have an account?
                        </span>
                    </div>
                </form>
            </div>
        </div>
    )
}