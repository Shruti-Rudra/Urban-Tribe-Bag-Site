import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchCart } from '../../../../Redux/Fetures/Cart/Cart'
import { useCookies } from 'react-cookie'
import { API } from '../../../Api/axiosConfig'
import { toast } from 'react-toastify'
import { Button } from 'flowbite-react'
import { ShoppingCart } from 'lucide-react'
import ImageFallback from '../../../Component/ImageFallback'
import RecommendationSlider from '../../../Component/RecommendationSlider'

export default function Cart() {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    let [cookies] = useCookies()
    const { cartData, cartId, subtotal, total, shipping } = useSelector((store) => store?.cartSlice)

    useEffect(() => {
        dispatch(fetchCart(cookies?.token))
    }, [dispatch, cookies?.token])

    // Add Product to Cart
    const addProduct = async (productId) => {
        if (!cookies?.token) return navigate("/signin")
        try {
            let { data } = await API?.post("/cart/create/" + productId, null, {
                headers: {
                    Authorization: "Bearer " + cookies.token,
                },
            })
            toast.success("Product Added To Cart")
            dispatch(fetchCart(cookies?.token))
        } catch (error) {
            console.log("-----------error-------------->", error)
            toast.error("Failed to add product to cart")
        }
    }

    // Remove Product to Cart
    const removeProduct = async (productId, count) => {
        let isRemove = false
        if (count === 1) isRemove = true
        if (!cookies?.token) return navigate("/signin")
        try {
            let { data } = await API?.put(`/cart/update/`, { _id: cartId, productId: productId, isRemove: isRemove }, {
                headers: {
                    Authorization: "Bearer " + cookies.token,
                },
            })
            toast.success("Product Removed From Cart")
            dispatch(fetchCart(cookies?.token))
        } catch (error) {
            console.log("-----------error-------------->", error)
            toast.error("Failed to remove product from cart")
        }
    }

    // Remove Product to All Cart
    const removeProductCart = async (productId) => {
        if (!cookies?.token) return navigate("/signin")
        try {
            let { data } = await API?.put(`/cart/update/`, { _id: cartId, productId: productId, isRemove: true }, {
                headers: {
                    Authorization: "Bearer " + cookies.token,
                },
            })
            toast.success("Product Removed From Cart")
            dispatch(fetchCart(cookies?.token))
        } catch (error) {
            console.log("-----------error-------------->", error)
            toast.error("Failed to remove product from cart")
        }
    }

    const clearCart = async () => {
        if (!cookies?.token) return navigate("/signin")
        try {
            let { data } = await API?.delete(`/cart/delete/` + cartId, {
                headers: {
                    Authorization: "Bearer " + cookies.token,
                },
            })
            toast.success("Cart Cleared Successfully")
            dispatch(fetchCart(cookies?.token))
        } catch (error) {
            console.log("-----------error-------------->", error)
            toast.error("Failed to clear cart")
        }
    }

    return (
        <>
            <div className="bg-gray-100 pt-20 pb-5">
                {
                    cartData?.length > 0 ?
                        <>
                            <h1 className="mb-10 text-center text-2xl font-bold">Cart Items</h1>
                            <div className="mx-auto max-w-5xl justify-center px-6 md:flex md:space-x-6 xl:px-0">
                                <div className="rounded-lg md:w-2/3">
                                    {
                                        cartData?.map((cart) => {
                                            return (
                                                <div key={cart?._id} className="justify-between mb-6 rounded-lg bg-white p-6 shadow-md sm:flex sm:justify-start">
                                                    <ImageFallback 
                                                        src={cart?.productId?.thumbnail || cart?.productId?.images?.[0]} 
                                                        alt="product-image" 
                                                        className="w-full rounded-lg sm:w-40" 
                                                    />
                                                    <div className="sm:ml-4 sm:flex sm:w-full sm:justify-between">
                                                        <div className="mt-5 sm:mt-0">
                                                            <h2 className="text-lg font-bold text-gray-900">{cart?.productId?.title}</h2>
                                                            <p className="mt-1 text-xs text-gray-700">₹ {cart?.productId?.price}</p>
                                                        </div>
                                                        <div className="mt-4 flex justify-between sm:space-y-6 sm:mt-0 sm:block sm:space-x-6">
                                                            <div className="flex items-center border-gray-100">
                                                                <span onClick={() => removeProduct(cart?.productId?._id, cart?.count)} className="cursor-pointer rounded-l bg-gray-100 py-1 px-3.5 duration-100 hover:bg-blue-500 hover:text-blue-50"> - </span>
                                                                <p className="h-8 w-8 border m-0 bg-white text-center text-xs outline-none" type="number" value="2" min="1">{cart?.count}</p>
                                                                <span onClick={() => addProduct(cart?.productId?._id)} className="cursor-pointer rounded-r bg-gray-100 py-1 px-3 duration-100 hover:bg-blue-500 hover:text-blue-50"> + </span>
                                                            </div>
                                                            <div className="flex items-center space-x-4">
                                                                <p className="text-sm m-0">₹ {cart?.count * cart?.productId?.price}</p>
                                                                <svg onClick={() => removeProductCart(cart?.productId?._id)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-5 w-5 cursor-pointer duration-150 hover:text-red-500">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                                </svg>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    }
                                </div>

                                {/* Sub total */}
                                <div className="mt-6 h-full rounded-lg border bg-white p-6 shadow-md md:mt-0 md:w-1/3">
                                    <div className="mb-2 flex justify-between">
                                        <p className="text-gray-700">Subtotal</p>
                                        <p className="text-gray-700">₹ {subtotal.toFixed(2)}</p>
                                    </div>
                                    <div className="flex justify-between items-center mb-2">
                                        <p className="text-gray-700">Shipping</p>
                                        {shipping === 0 ? (
                                            <p className="text-green-600 font-bold uppercase text-sm">₹0 (Free - 1st Order)</p>
                                        ) : shipping === 50 ? (
                                            <p className="text-blue-600 font-bold text-sm">₹50 (50% Off - 2nd Order)</p>
                                        ) : (
                                            <p className="text-gray-700">₹ {shipping.toFixed(2)} <span className="text-xs text-gray-400 block text-right">(Standard)</span></p>
                                        )}
                                    </div>
                                    <hr className="my-4" />
                                    <div className="flex justify-between">
                                        <p className="text-lg font-bold">Total</p>
                                        <div className="">
                                            <p className="mb-1 text-lg font-bold">₹ {total.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <button
                                        className="mt-6 w-full rounded-md bg-blue-500 py-1.5 font-medium text-white hover:bg-blue-600 transition"
                                        onClick={() => navigate('/addToCart/checkOut')}
                                    >
                                        Check out
                                    </button>
                                    <button
                                        onClick={() => clearCart()}
                                        className="mt-3 w-full rounded-md bg-blue-500 py-1.5 font-medium text-blue-50 hover:bg-blue-600"
                                    >
                                        Clear Cart
                                    </button>
                                </div>
                            </div>
                        </> :
                        <div className='flex flex-col items-center justify-center py-20 px-4'>
                            <div className="bg-gray-100 p-8 rounded-full mb-6 border-4 border-white shadow-sm transition-transform hover:scale-105 duration-300">
                                <ShoppingCart size={80} className='text-gray-300' />
                            </div>
                            <h2 className='text-2xl font-bold text-gray-800 tracking-tight mb-2'>Your cart is feeling lonely.</h2>
                            <p className='text-gray-500 mb-8 max-w-md text-center'>You have no items in your shopping cart. Let's go buy something awesome and fill it up!</p>
                            <button 
                                className='px-8 py-3 rounded-full bg-[#d11e33] text-white font-medium hover:bg-black transition-colors duration-300 shadow-md hover:shadow-lg' 
                                onClick={() => navigate("/product/all")}
                            >
                                Continue Shopping
                            </button>
                        </div>
                }
            </div>
            
            {/* AI Recommendation Feature */}
            <RecommendationSlider />
        </>
    )
}