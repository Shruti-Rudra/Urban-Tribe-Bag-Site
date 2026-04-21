import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BE_URL } from '../../../../Config';
import { toast } from 'react-toastify';
import { useCookies } from 'react-cookie';

export default function SignInOTP() {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
    const [isExpired, setIsExpired] = useState(false);
    const timerRef = useRef(null);
    
    const [cookie, setCookie] = useCookies([]);
    const navigate = useNavigate();

    // Timer Logic
    useEffect(() => {
        if (step === 2 && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            clearInterval(timerRef.current);
            setIsExpired(true);
        }
        return () => clearInterval(timerRef.current);
    }, [step, timeLeft]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSendOTP = async (e) => {
        if (e) e.preventDefault();
        if (!email) return toast.error("Please enter a valid email");
        
        setLoading(true);
        try {
            const res = await axios.post(`${BE_URL}/user/sendLoginOtp`, { email });
            toast.success(res.data.message || "OTP Sent to your email");
            setStep(2);
            setTimeLeft(300);
            setIsExpired(false);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        if (!otp || otp.length !== 6) return toast.error("Please enter a valid 6-digit OTP");

        setLoading(true);
        try {
            const res = await axios.post(`${BE_URL}/user/verifyLoginOtp`, { email, otp });
            toast.success('Login Successfully');
            setCookie('user', res.data.data);
            setCookie('token', res.data.token);
            navigate('/');
            window.scrollTo(0, 0);
        } catch (err) {
            toast.error(err.response?.data?.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] bg-gray-50 py-12 px-4">
            <h1 className='text-center pb-8 font-medium text-3xl text-[#191919]'>SECURE OTP LOGIN</h1>
            
            <div className="bg-white border border-[#e9e7e7] p-8 rounded-lg shadow-sm w-full max-w-md [&_label]:font-semibold">
                
                {step === 1 ? (
                    <>
                        <h3 className='text-[#191919] text-xl font-normal pb-2'>Step 1: Identity Verification</h3>
                        <p className='text-sm text-[#777777] mb-6'>Enter your registered email to receive a secure 6-digit PIN.</p>
                        
                        <form onSubmit={handleSendOTP} autoComplete='off'>
                            <label htmlFor="email" className='text-[#191919] block mb-2'>Email Address *</label>
                            <input
                                type="email"
                                id='email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder='Enter Your Email'
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-[#d11e33] focus:border-[#d11e33] mb-6"
                                required
                            />
                            
                            <button 
                                type="submit" 
                                disabled={loading}
                                className={`w-full font-bold transition-colors duration-500 hover:text-white border-2 border-[#d11e33] py-2 rounded-md ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:!bg-[#d11e33]'} !bg-white text-[#d11e33]`}
                            >
                                {loading ? "SENDING..." : "SEND SECURE OTP"}
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <h3 className='text-[#191919] text-xl font-normal pb-2'>Step 2: Authentication</h3>
                        <p className='text-sm text-[#777777] mb-4'>Enter the 6-digit code sent to <strong className="text-black">{email}</strong>.</p>
                        
                        {/* Timer & Progress Bar */}
                        <div className="mb-6">
                            <div className="flex justify-between items-end mb-2">
                                <span className={`text-xs font-bold uppercase tracking-wider ${isExpired ? 'text-red-500' : 'text-gray-400'}`}>
                                    {isExpired ? "OTP EXPIRED" : "TIME REMAINING"}
                                </span>
                                <span className={`font-mono font-bold ${isExpired ? 'text-red-500' : 'text-[#d11e33]'}`}>
                                    {formatTime(timeLeft)}
                                </span>
                            </div>
                            <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-1000 ${isExpired ? 'bg-red-500' : 'bg-[#d11e33]'}`}
                                    style={{ width: `${(timeLeft / 300) * 100}%` }}
                                ></div>
                            </div>
                            {isExpired && (
                                <p className="text-[10px] text-red-500 mt-1 font-semibold italic">
                                    Your OTP has expired. Please request a new one.
                                </p>
                            )}
                        </div>

                        <form onSubmit={handleVerifyOTP} autoComplete='off'>
                            <label htmlFor="otp" className='text-[#191919] block mb-2'>6-Digit Code *</label>
                            <input
                                type="text"
                                id='otp'
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength={6}
                                disabled={isExpired}
                                placeholder='------'
                                className={`w-full text-center tracking-widest text-lg font-bold border border-gray-300 rounded-md p-2 focus:ring-[#d11e33] focus:border-[#d11e33] mb-6 ${isExpired ? 'bg-gray-50 opacity-50 cursor-not-allowed' : ''}`}
                                required
                            />
                            
                            <button 
                                type="submit" 
                                disabled={loading || isExpired}
                                className={`w-full font-bold transition-colors duration-500 hover:text-white border-2 border-[#d11e33] py-2 rounded-md ${loading || isExpired ? 'opacity-50 cursor-not-allowed' : 'hover:!bg-[#d11e33]'} !bg-[#d11e33] text-white`}
                            >
                                {loading ? "VERIFYING..." : "LOGIN TO ACCOUNT"}
                            </button>
                        </form>
                        
                        <div className="flex flex-col items-center gap-3 mt-6">
                            {isExpired ? (
                                <button 
                                    onClick={() => handleSendOTP()}
                                    className="text-[#d11e33] font-bold text-sm hover:underline flex items-center gap-1"
                                >
                                    🔄 RESEND NEW OTP
                                </button>
                            ) : (
                                <p 
                                    className="text-center text-sm text-[#777777] hover:text-[#d11e33] cursor-pointer"
                                    onClick={() => setStep(1)}
                                >
                                    Not receiving the code? Change email
                                </p>
                            )}
                        </div>
                    </>
                )}
            </div>
            
            <p className="mt-8 text-sm text-gray-500 cursor-pointer hover:text-black underline" onClick={() => navigate('/signin')}>
                Return to standard login
            </p>
        </div>
    );
}
