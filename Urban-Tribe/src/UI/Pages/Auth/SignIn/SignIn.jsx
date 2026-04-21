import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BE_URL } from '../../../../Config';
import { toast } from 'react-toastify';
import { useCookies } from 'react-cookie';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// Yup schema for login form
const schema = yup.object().shape({
    email: yup
        .string()
        .email('Enter a valid email')
        .required('Email is required'),
    password: yup
        .string()
        .required('Password is required')
        .min(8, 'Password must be at least 8 characters')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(/[0-9]/, 'Password must contain at least one number')
        .matches(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
});

export default function SignIn() {
    const [showPassword, setShowPassword] = useState(false);
    const [cookie, setCookie] = useCookies([]);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(schema),
    });

    const loginHandler = (data) => {
        axios.post(BE_URL + '/user/signin', data)
            .then((res) => {
                toast.success('Login Successfully');
                setCookie('user', res.data.data);
                setCookie('token', res.data.token);
                navigate('/');
                window.scrollTo(0, 0);
            })
            .catch((err) => {
                toast.error('Something Went Wrong');
            });
    };

    const passwordShowHideHandler = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div>
            <h1 className='text-center p-10 font-medium text-3xl text-[#191919]'>ALREADY REGISTERED?</h1>
            <div className='container'>
                <div className='flex justify-center gap-3'>
                    {/* New Customer */}
                    <div className='border border-[#e9e7e7] w-[50%] px-[40px] py-[30px]'>
                        <h3 className='text-[#191919] text-2xl font-normal pb-3'>NEW CUSTOMER</h3>
                        <p className='text-[#777777] text-[13px] leading-5'>
                            By creating an account with our store, you will be able to move through the checkout process faster, store multiple shipping addresses, view and track your orders in your account and more.
                        </p>
                        <button type='button' className=" text-sm mt-3 transition-colors duration-500 hover:text-white border-2 border-[#d11e33] py-2 px-4 rounded-md hover:!bg-[#d11e33] !bg-white text-[#d11e33]" onClick={() => navigate("/signup")}>CREATE AN ACCOUNT</button>
                    </div>

                    {/* Login Form */}
                    <div className='border border-[#e9e7e7] px-[40px] py-[30px] ml-2 w-[50%] [&_input]:rounded-md [&_label]:font-semibold'>
                        <h3 className='text-[#191919] text-2xl font-normal pb-3'>LOGIN</h3>
                        <p className='text-sm text-[#777777]'>If you have an account with us, please log in.</p>

                        <form onSubmit={handleSubmit(loginHandler)} autoComplete='off'>
                            {/* Email */}
                            <label htmlFor="email" className='w-[100%] flex justify-between text-[#191919]'>
                                <span>Email *</span>
                                <span className='text-[#777777]'>* Required Fields</span>
                            </label>
                            <input
                                type="email"
                                id='email'
                                placeholder='Enter Your Email'
                                className="mb-1 mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1"
                                {...register("email")}
                            />
                            {errors.email && <p className="text-red-600 text-sm">{errors.email.message}</p>}

                            {/* Password */}
                            <label htmlFor="password">Password *</label>
                            <div className='relative mb-4'>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id='password'
                                    placeholder='Enter Your Password'
                                    className="mt-2 w-full border-none bg-[#f7f8fa] focus:!ring-[#d11e33] focus:ring-1"
                                    {...register("password")}
                                />
                                {showPassword ?
                                    <EyeOff className='absolute top-[32%] right-[3%] cursor-pointer hover:text-[#777777] text-[#d11e33]' onClick={passwordShowHideHandler} /> :
                                    <Eye className='absolute top-[32%] right-[3%] cursor-pointer hover:text-[#d11e33] text-[#777777]' onClick={passwordShowHideHandler} />
                                }
                            </div>
                            {errors.password && <p className="text-red-600 text-sm mb-2">{errors.password.message}</p>}

                            {/* Buttons */}
                            <div className="flex justify-between items-end">
                                <button type="submit" className=" text-sm transition-colors duration-500 hover:text-white border-2 border-[#d11e33] py-2 px-12 rounded-md hover:!bg-[#d11e33] !bg-white text-[#d11e33] me-4">
                                    Login
                                </button>
                                <p className="text-[#d11e33] cursor-pointer hover:text-[#191919] m-0" onClick={() => navigate('/otp-login')}>Lost your password?</p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}