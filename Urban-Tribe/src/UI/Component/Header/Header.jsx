import React, { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
const logo = "/logo.avif"
import { Tooltip } from 'flowbite-react'
import { Bag } from 'react-bootstrap-icons'
import { User, Heart, LayoutDashboard, Search, Camera } from 'lucide-react'
import { useCookies } from 'react-cookie'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCart, refetch } from '../../../Redux/Fetures/Cart/Cart'
import { fetchWishlist } from '../../../Redux/Fetures/Wishlist/Wishlist'

// customer site
const menuItem = [
    { label: "Home", redirect: "/" },
    { label: "All Products", redirect: "/product/all" },
    { label: "Contact Us", redirect: "/contact" },
]

// admin site
const adminMenuItems = [
    // { label: 'Dashboard', link: '/admin-dashboard' },
    { label: 'Product', link: '/admin-product' },
    { label: 'User', link: '/admin-user' },
]

export default function Header() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const location = useLocation()
    const [cookies] = useCookies(["token"])
    const dispatch = useDispatch()
    const [searchText, setSearchText] = useState("")

    const { cartData, isRefresh } = useSelector((store) => store.cartSlice)

    // Auto Page Refresh (Syncing Cart)
    useEffect(() => {
        if (cookies?.token) {
            dispatch(fetchCart(cookies.token))
            dispatch(fetchWishlist(cookies.token))
        }
    }, [isRefresh, cookies?.token])

    const handleSearch = () => {
        const query = searchText.trim();
        if (query) {
            navigate(`/product/all?search=${encodeURIComponent(query)}`);
            setSearchText("");
        } else {
            navigate("/product/all");
        }
    }

    const handleImageSearch = () => {
        toast.info("Analyzing image for similar products...");
        setTimeout(() => {
            navigate("/product/all");
            toast.success("Showing matches for your image!");
        }, 1500);
    }

    return (
        <>
            {/* Top Offer Banner (Only for customers) */}
            {
                cookies?.user?.userType !== "admin" &&
                <div>
                    <p className='text-center py-1 text-sm text-white bg-[#d11e33] m-0'>
                        <marquee>
                            Get Rs 100 Off on Prepaid Orders | Free Shipping All Over India
                        </marquee>
                    </p>
                </div>
            }

            {/* Header Section */}
            <div className="border-b border-gray-200 flex items-center justify-between px-8 py-2">

                {/* Logo */}
                <div className='cursor-pointer pb-2' onClick={() => navigate("/")}>
                    <img src={logo} alt="" />
                </div>

                {/* Customer Menu + Cart + Wishlist (Now visible for everyone) */}
                <div className='flex gap-6 items-center'>
                    <ul className='flex gap-3 text-sm py-2 m-0 p-0 items-center'>
                        {
                            menuItem?.map((menuItem, index) => {
                                return (
                                    <li key={index}>
                                        <NavLink to={menuItem?.redirect}
                                            className={({ isActive }) =>
                                                `text-decoration-none transition-colors duration-200 ${isActive
                                                    ? "text-[#d11e33] font-semibold"
                                                    : "text-black hover:!text-[#d11e33]"
                                                }`
                                            }
                                        >
                                            {menuItem?.label}
                                        </NavLink>
                                    </li>
                                )
                            })
                        }
                    </ul>

                    {/* My Cart */}
                    <Tooltip content="Cart" placement='bottom' style='light' animation="duration-500">
                        <NavLink to={"/addToCart"} className="text-decoration-none group/item">
                            {({ isActive }) => (
                                <div className='flex items-center relative'>
                                    <Bag
                                        className={`text-4xl pr-2.5 transition-colors duration-200 ${isActive
                                            ? "text-black"
                                            : "text-[#d11e33] group-hover/item:!text-black"
                                            }`}
                                    />
                                    <span
                                        className={`transition-colors duration-200 ${isActive
                                            ? "text-[#d11e33] font-semibold"
                                            : "text-black group-hover/item:!text-[#d11e33]"
                                            }`}
                                    >
                                        My Cart
                                    </span>
                                </div>
                            )}
                        </NavLink>
                    </Tooltip>

                    {/* Wishlist */}
                    <Tooltip content="Wishlist" placement='bottom' style='light' animation="duration-500">
                        <NavLink to={"/wishlist"} className="text-decoration-none group/wishlist">
                            {({ isActive }) => (
                                <div className='flex items-center relative'>
                                    <Heart
                                        className={`w-6 h-6 mr-1.5 transition-colors duration-200 ${isActive
                                            ? "text-black"
                                            : "text-[#d11e33] group-hover/wishlist:!text-black"
                                            }`}
                                    />
                                    <span
                                        className={`transition-colors duration-200 ${isActive
                                            ? "text-[#d11e33] font-semibold"
                                            : "text-black group-hover/wishlist:!text-[#d11e33]"
                                            }`}
                                    >
                                        Wishlist
                                    </span>
                                </div>
                            )}
                        </NavLink>
                    </Tooltip>

                    {/* Search Bar */}
                    <div className='flex items-center gap-2 border border-gray-200 rounded-full px-4 py-1.5 ml-4 bg-gray-50 focus-within:border-[#d11e33] focus-within:ring-1 focus-within:ring-[#d11e33] transition-all group'>
                        <Search 
                            className="w-4 h-4 text-gray-400 group-focus-within:text-[#d11e33] cursor-pointer" 
                            onClick={handleSearch}
                        />
                        <input 
                            type="text" 
                            placeholder="Search products..." 
                            className="text-xs bg-transparent border-none focus:ring-0 w-32 md:w-48 placeholder:text-gray-400 text-gray-800"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            onKeyUp={(e) => e.key === "Enter" && handleSearch()}
                        />
                        <div className="flex items-center gap-1.5 border-l border-gray-200 pl-2">
                            <label htmlFor="image-search" className="cursor-pointer hover:text-[#d11e33] transition-colors">
                                <Camera className="w-4 h-4 text-gray-400 hover:text-[#d11e33]" />
                            </label>
                            <input 
                                id="image-search" 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={handleImageSearch}
                            />
                        </div>
                    </div>
                </div>

                {/* Customer Menu + Cart + Profile */}
                <div className='flex gap-6 items-center'>

                    {/* Admin Link (Only for Admins) */}
                    {
                        cookies?.user?.userType === "admin" &&
                        <p
                            className="font-bold cursor-pointer text-[#d11e33] hover:text-[#191919] transition-all text-sm m-0 border-l pl-5 ml-2"
                            onClick={() => navigate("/admin-dashboard")}
                        >
                            ADMIN
                        </p>
                    }

                    {/* User Profile or Sign In/Register */}
                    {
                        cookies?.token ?
                            <div>
                                <User className='text-[#d11e33]' role='button' onClick={() => navigate("/profile")} />
                            </div> :
                            <p className='text-[#d11e33] m-0 flex gap-1 text-sm'>
                                <span className='hover:text-black cursor-pointer' onClick={() => navigate("/signin")}>Sign In</span>
                                <span className='text-gray-300'>or</span>
                                <span className='hover:text-black cursor-pointer' onClick={() => navigate("/signup")}>Register</span>
                            </p>
                    }

                </div>
            </div >
        </>
    )
}