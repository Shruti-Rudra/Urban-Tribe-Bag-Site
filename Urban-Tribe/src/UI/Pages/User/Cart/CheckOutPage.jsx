import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useCookies } from 'react-cookie'
import { Country, State, City } from 'country-state-city'
import { useDispatch } from 'react-redux'
import { setShippingAddress } from '../../../../Redux/Fetures/Order/Order'

const schema = yup.object().shape({
    name: yup.string().required('Name is required'),
    email: yup.string().email('Enter a valid email').required('Email is required'),
    number: yup.string().required('Mobile number is required'),
    country: yup.string().required('Country is required'),
    state: yup.string().required('State is required'),
    city: yup.string().required('City is required'),
    address: yup.string().required('Address is required'),
    landmark: yup.string().required('Landmark is required'),
    pincode: yup.string().required('Pincode is required'),
})

export default function CheckOutPage() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [cookies] = useCookies(['user'])
    const user = cookies.user || {}
    
    // Address state for dropdowns
    const [selectedCountry, setSelectedCountry] = useState("")
    const [selectedState, setSelectedState] = useState("")

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            name: user.name || "",
            email: user.email || "",
            number: user.number || "",
            address: user.address?.[0]?.street || user.address?.[0]?.add || "",
            landmark: "",
            city: user.address?.[0]?.city || "",
            state: user.address?.[0]?.state || "",
            country: user.address?.[0]?.country || "",
            pincode: user.address?.[0]?.pinCode || ""
        }
    })

    // Sync local state for dropdowns if autofilled
    useEffect(() => {
        if (user.address?.[0]) {
            setSelectedCountry(user.address[0].country || "")
            setSelectedState(user.address[0].state || "")
        }
    }, [user])

    const onSubmit = (data) => {
        dispatch(setShippingAddress(data))
        navigate('/paymentGatway')
    }

    return (
        <div className="py-8 flex items-center flex-col">
            <div className="[&_input]:rounded-md [&_label]:font-semibold flex flex-col items-start border w-[50%] px-8 text-sm py-9">
                <h1 className="font-medium text-3xl text-[#191919] m-auto mb-5">ADD DELIVERY ADDRESS</h1>

                <form autoComplete="off" className="w-full" onSubmit={handleSubmit(onSubmit)}>
                    <div className="flex items-center">
                        {/* Name */}
                        <div className="flex-[50%] pe-5">
                            <label htmlFor="name">Name *</label>
                            <input
                                type="text"
                                id="name"
                                placeholder="Enter Your Name"
                                className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1"
                                {...register('name')}
                            />
                            {errors.name && <p className="text-red-600 text-sm">{errors.name.message}</p>}
                        </div>

                        {/* Email */}
                        <div className="flex-[50%]">
                            <label htmlFor="email">Email *</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="Enter Your Email"
                                className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1"
                                {...register('email')}
                            />
                            {errors.email && <p className="text-red-600 text-sm">{errors.email.message}</p>}
                        </div>
                    </div>

                    {/* Mobile Number */}
                    <label htmlFor="number">Mobile Number *</label>
                    <input
                        type="text"
                        id='number'
                        placeholder='Enter Your Number'
                        className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1"
                        {...register('number')}
                        minLength="10"
                        maxLength='10'
                    />
                    {errors.number && <p className="text-red-600 text-sm">{errors.number.message}</p>}

                    {/* Country/State/City Dropdowns */}
                    <div className="flex flex-col gap-3 mt-3 w-full">
                        <div>
                            <label className="font-semibold">Country *</label>
                            <select
                                className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-md"
                                {...register('country')}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSelectedCountry(val);
                                    setSelectedState("");
                                    setValue('country', val);
                                    setValue('state', "");
                                    setValue('city', "");
                                }}
                            >
                                <option value="">Select Country</option>
                                {Country.getAllCountries().map(c => (
                                    <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                                ))}
                            </select>
                            {errors.country && <p className="text-red-600 text-sm">{errors.country.message}</p>}
                        </div>

                        <div className="flex gap-3">
                            <div className="flex-1">
                                <label className="font-semibold">State *</label>
                                <select
                                    className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-md disabled:opacity-50"
                                    disabled={!selectedCountry}
                                    {...register('state')}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedState(val);
                                        setValue('state', val);
                                        setValue('city', "");
                                    }}
                                >
                                    <option value="">Select State</option>
                                    {selectedCountry && State.getStatesOfCountry(selectedCountry).map(s => (
                                        <option key={s.isoCode} value={s.isoCode}>{s.name}</option>
                                    ))}
                                </select>
                                {errors.state && <p className="text-red-600 text-sm">{errors.state.message}</p>}
                            </div>

                            <div className="flex-1">
                                <label className="font-semibold">City *</label>
                                <select
                                    className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-md disabled:opacity-50"
                                    disabled={!selectedState}
                                    {...register('city')}
                                >
                                    <option value="">Select City</option>
                                    {selectedCountry && selectedState && City.getCitiesOfState(selectedCountry, selectedState).map(c => (
                                        <option key={c.name} value={c.name}>{c.name}</option>
                                    ))}
                                </select>
                                {errors.city && <p className="text-red-600 text-sm">{errors.city.message}</p>}
                            </div>
                        </div>
                    </div>

                    <label htmlFor="address" className="mt-3 block font-semibold">Street Address *</label>
                    <input
                        type="text"
                        id='address'
                        placeholder='e.g. Flat 402, Sunshine Apartments'
                        className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-md"
                        {...register('address')}
                    />
                    {errors.address && <p className="text-red-600 text-sm">{errors.address.message}</p>}

                    {/* Landmark */}
                    <label htmlFor="landmark" className="mt-3 block font-semibold">Landmark *</label>
                    <input
                        type="text"
                        id='landmark'
                        placeholder='e.g. Near City Mall'
                        className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-md"
                        {...register('landmark')}
                    />
                    {errors.landmark && <p className="text-red-600 text-sm">{errors.landmark.message}</p>}

                    {/* Pincode */}
                    <label htmlFor="pincode">Pincode *</label>
                    <input
                        type="text"
                        id='pincode'
                        placeholder='Enter Your Pincode'
                        className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1"
                        {...register('pincode')}
                        minLength="6"
                        maxLength='6'
                    />
                    {errors.pincode && <p className="text-red-600 text-sm">{errors.pincode.message}</p>}

                    <button
                        type="submit"
                        className="mt-4 ring-2 ring-red-600 px-6 py-2 text-red-600 hover:bg-red-600 hover:text-white rounded-md"
                    >
                        Submit & Continue
                    </button>
                </form>
            </div>
        </div>
    )
}