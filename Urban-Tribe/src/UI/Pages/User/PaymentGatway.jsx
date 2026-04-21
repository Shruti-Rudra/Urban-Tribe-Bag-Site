import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useCookies } from "react-cookie";
import { createOrder } from "../../../Redux/Fetures/Order/Order";
import { refetch } from "../../../Redux/Fetures/Cart/Cart";
import { toast } from "react-toastify";

export default function PaymentGateway() {
    const [paymentMethod, setPaymentMethod] = useState("");
    const [cookies] = useCookies(["token"]);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const shippingAddress = useSelector((state) => state.orderSlice.shippingAddress);

    // Payment inputs
    const [upiId, setUpiId] = useState("");
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvv, setCvv] = useState("");
    const [cardHolder, setCardHolder] = useState("");

    // Format expiry MM/YY
    const formatExpiry = (value) => {
        value = value.replace(/\D/g, ""); // Allow only numbers
        if (value.length >= 3) {
            return value.slice(0, 2) + "/" + value.slice(2, 4);
        }
        return value;
    };

    const handlePayment = (e) => {
        e.preventDefault();

        if (!paymentMethod) {
            toast.error("Please select a payment method!");
            return;
        }

        if (!shippingAddress) {
            toast.error("Shipping address is missing. Please return to checkout.");
            return;
        }

        // Validation checks
        if (paymentMethod === "upi") {
            const upiRegex = /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{3,}$/;
            if (!upiRegex.test(upiId)) {
                toast.error("Please enter a valid UPI ID (e.g., name@bank)");
                return;
            }
        }

        if (paymentMethod === "card") {
            if (!/^\d{16}$/.test(cardNumber)) {
                toast.error("Card number must be exactly 16 digits!");
                return;
            }
            
            if (!/^\d{2}\/\d{2}$/.test(expiry)) {
                toast.error("Please enter expiry date in MM/YY format!");
                return;
            }
            const [month, year] = expiry.split('/');
            const currentYear = new Date().getFullYear() % 100;
            const currentMonth = new Date().getMonth() + 1;
            
            if (Number(month) < 1 || Number(month) > 12) {
                toast.error("Invalid expiry month!");
                return;
            }
            if (Number(year) < currentYear || (Number(year) === currentYear && Number(month) < currentMonth)) {
                toast.error("Card has expired!");
                return;
            }

            if (!/^\d{3}$/.test(cvv)) {
                toast.error("CVV must be exactly 3 digits!");
                return;
            }
            
            if (!cardHolder.trim() || /\d/.test(cardHolder)) {
                toast.error("Valid Card Holder Name is required (no numbers allowed)!");
                return;
            }
        }

        toast.info("Processing Demo Payment...");

        // Map address to backend format (consistent with new schema)
        const finalAddress = {
            street: shippingAddress.address,
            landmark: shippingAddress.landmark,
            city: shippingAddress.city,
            state: shippingAddress.state,
            country: shippingAddress.country,
            pinCode: shippingAddress.pincode
        };

        // Call backend API
        dispatch(createOrder({ 
            address: finalAddress, 
            paymentMethod, 
            token: cookies.token 
        })).then((res) => {
            if (res.payload?.status === 200) {
                toast.success("Payment Successful! Order confirmed.");
                // Reset all fields
                setPaymentMethod("");
                setUpiId("");
                setCardNumber("");
                setExpiry("");
                setCvv("");
                setCardHolder("");
                dispatch(refetch()); // Force clear cart in redux
                navigate("/");
            } else {
                toast.error(res.payload?.message || "Order creation failed.");
            }
        }).catch((err) => {
            toast.error("An unexpected error occurred.");
        });
    };

    return (
        <div className="flex justify-center items-center py-10 bg-gray-50">
            <div className="w-[450px] p-7 bg-white shadow-lg rounded-lg">

                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    Payment Gateway
                </h2>

                <form onSubmit={handlePayment}>
                    {/* Payment Options */}
                    <div className="mb-6">
                        <h3 className="font-medium text-lg mb-3 text-gray-700">Select Payment Method</h3>

                        {/* UPI */}
                        <label className="flex items-center gap-3 mb-3 cursor-pointer">
                            <input
                                type="radio"
                                name="payment"
                                value="upi"
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="checked:bg-red-600 checked:border-red-600 focus:outline-none focus:ring-0 focus:ring-offset-0 cursor-pointer"
                            />
                            <span className="text-gray-700">UPI / Google Pay</span>
                        </label>

                        {/* CARD */}
                        <label className="flex items-center gap-3 mb-3 cursor-pointer">
                            <input
                                type="radio"
                                name="payment"
                                value="card"
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="checked:bg-red-600 checked:border-red-600 focus:outline-none focus:ring-0 focus:ring-offset-0 cursor-pointer"
                            />
                            <span className="text-gray-700">Credit / Debit Card</span>
                        </label>

                        {/* CASH */}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="payment"
                                value="cod"
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                className="checked:bg-red-600 checked:border-red-600 focus:outline-none focus:ring-0 focus:ring-offset-0 cursor-pointer"
                            />
                            <span className="text-gray-700">Cash On Delivery</span>
                        </label>
                    </div>

                    {/* ---------------- UPI Input ---------------- */}
                    {
                        paymentMethod === "upi" && (
                            <div className="mb-4">
                                <label className="block mb-2 font-medium">
                                    Enter Your UPI ID
                                </label>
                                <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="example@upi"
                                    className="w-full px-3 py-2 border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-sm"
                                    required
                                />
                            </div>
                        )
                    }

                    {/* ---------------- CARD Inputs ---------------- */}
                    {
                        paymentMethod === "card" && (
                            <div className="mb-4 animate-fadeIn">
                                <label className="block mb-2 font-medium text-gray-700">
                                    Card Number
                                </label>
                                <input
                                    type="text"
                                    value={cardNumber}
                                    onChange={(e) =>
                                        setCardNumber(
                                            e.target.value.replace(/\D/g, "").slice(0, 16)
                                        )
                                    }
                                    maxLength="16"
                                    placeholder="1234 5678 9012 3456"
                                    className="w-full px-3 py-2 border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-sm"
                                    required
                                />

                                <div className="flex mt-3 gap-3">
                                    <div className="w-1/2">
                                        <label className="block mb-2 font-medium text-gray-700">
                                            Expiry
                                        </label>
                                        <input
                                            type="text"
                                            value={expiry}
                                            onChange={(e) =>
                                                setExpiry(formatExpiry(e.target.value))
                                            }
                                            placeholder="MM/YY"
                                            className="w-full px-3 py-2 border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-sm"
                                            required
                                        />
                                    </div>

                                    <div className="w-1/2">
                                        <label className="block mb-2 font-medium text-gray-700">
                                            CVV
                                        </label>
                                        <input
                                            type="password"
                                            value={cvv}
                                            onChange={(e) =>
                                                setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))
                                            }
                                            maxLength="3"
                                            placeholder="***"
                                            className="w-full px-3 py-2 border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-sm"
                                            required
                                        />
                                    </div>
                                </div>

                                <label className="block mb-2 mt-3 font-medium text-gray-700">
                                    Card Holder Name
                                </label>
                                <input
                                    type="text"
                                    value={cardHolder}
                                    onChange={(e) =>
                                        setCardHolder(e.target.value.replace(/[^a-zA-Z\s]/g, ""))
                                    }
                                    maxLength="16"
                                    placeholder="Enter Card Holder Name"
                                    className="w-full px-3 py-2 border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1 rounded-sm"
                                    required
                                />
                            </div>
                        )
                    }

                    {/* Button */}
                    <button
                        type="submit"
                        className="w-full bg-red-600 text-white py-3 rounded-md text-lg font-medium hover:bg-red-700 transition-all"
                    >
                        Pay Now
                    </button>
                </form>
            </div>
        </div>
    );
}