import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useCookies } from "react-cookie";
import axios from "axios";
import { toast } from "react-toastify";
import { BE_URL } from "../../../../Config";

// Yup schema
const schema = yup.object().shape({
    name: yup
        .string()
        .matches(/^[A-Za-z\s]+$/, "Name should contain only letters and spaces")
        .required("Name is required"),
    email: yup
        .string()
        .email("Enter a valid email")
        .required("Email is required"),
    number: yup
        .string()
        .matches(/^[6-9][0-9]{9}$/, 'Mobile number must be 10 digits starting with 6,7,8,9')
        .required('Mobile number is required'),
    message: yup
        .string()
        .required("Message is required")
        .max(500, "Message cannot exceed 500 characters"),
});

export default function ContactUs() {
    const [cookies] = useCookies(["user"]);
    const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        if (cookies.user) {
            setValue("name", cookies.user.name || "");
            setValue("email", cookies.user.email || "");
            setValue("number", cookies.user.number || "");
        }
    }, [cookies.user, setValue]);

    const onSubmit = async (data) => {
        try {
            const payload = {
                ...data,
                userId: cookies.user?._id || null
            };
            const response = await axios.post(`${BE_URL}/contact/create`, payload);
            if (response.data.status === 200) {
                toast.success("Message sent successfully! We will get back to you soon.");
                reset();
                // Refill auto-filled fields if logged in
                if (cookies.user) {
                    setValue("name", cookies.user.name);
                    setValue("email", cookies.user.email);
                    setValue("number", cookies.user.number);
                }
            } else {
                toast.error(response.data.message || "Failed to send message");
            }
        } catch (error) {
            console.error("API ERROR:", error.response || error);
            toast.error(error.response?.data?.message || "Something went wrong. Please try again.");
        }
    };

    return (
        <div className="py-8 flex items-center flex-col">
            <div className="[&_input]:rounded-md [&_label]:font-semibold flex flex-col items-start border w-[90%] max-w-2xl px-8 text-sm py-9 rounded-2xl shadow-sm bg-white">
                <h1 className="font-bold text-3xl text-[#191919] m-auto mb-8 tracking-tight">CONTACT <span className="text-[#d11e33]">US</span></h1>

                <form autoComplete="off" className="w-full" onSubmit={handleSubmit(onSubmit)}>
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                        {/* Name */}
                        <div className="flex-1">
                            <label htmlFor="name" className="text-gray-700 mb-1 block uppercase text-[11px] tracking-wider font-bold">Name *</label>
                            <input
                                type="text"
                                id="name"
                                placeholder="Enter Your Name"
                                className="w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 py-3 px-4 transition-all"
                                {...register("name")}
                            />
                            {errors.name && <p className="text-red-600 text-[10px] mt-1 font-bold">{errors.name.message}</p>}
                        </div>

                        {/* Email */}
                        <div className="flex-1">
                            <label htmlFor="email" className="text-gray-700 mb-1 block uppercase text-[11px] tracking-wider font-bold">Email *</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="Enter Your Email"
                                className="w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 py-3 px-4 transition-all"
                                {...register("email")}
                            />
                            {errors.email && <p className="text-red-600 text-[10px] mt-1 font-bold">{errors.email.message}</p>}
                        </div>
                    </div>

                    {/* Mobile Number */}
                    <div className="mb-4">
                        <label htmlFor="number" className="text-gray-700 mb-1 block uppercase text-[11px] tracking-wider font-bold">Mobile Number *</label>
                        <input
                            type="text"
                            id="number"
                            placeholder="Enter Your Mobile Number"
                            className="w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 py-3 px-4 transition-all"
                            maxLength='10'
                            {...register("number")}
                        />
                        {errors.number && <p className="text-red-600 text-[10px] mt-1 font-bold">{errors.number.message}</p>}
                    </div>

                    {/* Message */}
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-1">
                            <label htmlFor="message" className="text-gray-700 uppercase text-[11px] tracking-wider font-bold">Message *</label>
                            <span className="text-[10px] text-gray-400 font-bold">max 500 characters</span>
                        </div>
                        <textarea
                            id="message"
                            placeholder="Enter Your Message"
                            className="w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 min-h-[150px] rounded-[5px] py-3 px-4 transition-all"
                            {...register("message")}
                            maxLength={500}
                        />
                        {errors.message && <p className="text-red-600 text-[10px] mt-1 font-bold">{errors.message.message}</p>}
                    </div>

                    <div className="mt-6">
                        <button
                            type="submit"
                            className="w-full md:w-auto px-10 py-3 bg-[#d11e33] text-white hover:bg-black font-bold rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95"
                        >
                            SUBMIT MESSAGE
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
