import { faEye, faHeart as farHeart } from "@fortawesome/free-regular-svg-icons"
import { faHeart as fasHeart } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { Rating } from "flowbite-react"
import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Bag } from "react-bootstrap-icons"
import { useCookies } from "react-cookie"
import { useDispatch, useSelector } from "react-redux"
import { toggleWishlist } from "../../../Redux/Fetures/Wishlist/Wishlist"
import PreviewData from "../../Pages/Admin/Product/PreviewData"
import ImageFallback from "../ImageFallback"

export default function Card({ data, addProduct }) {
    const [modal, setModal] = useState(false)
    const [previewData, setPreviewData] = useState({})
    const navigate = useNavigate()
    const [cookies] = useCookies(["token"])
    const dispatch = useDispatch()
    const { ids } = useSelector((store) => store.wishlistSlice)

    const isLiked = ids?.includes(data?._id)

    const toggleLike = (e) => {
        e.stopPropagation()
        console.log("Clicked product:", data?._id);
        
        if (!cookies?.token) {
            navigate("/signin")
            return
        }
        dispatch(toggleWishlist({ productId: data?._id, token: cookies?.token }))
    }

    const previewHandler = (data) => {
        setModal(true)
        setPreviewData(data)
    }

    let discountPrice = (data?.price * data?.discountPercentage) / 100

    return (
        <>
            <div className="card-premium h-full group m-3 p-2">
                <div 
                    className="relative aspect-[3/4] overflow-hidden rounded-xl cursor-pointer"
                    onClick={() => navigate('/product/' + data?._id)}
                >
                    <ImageFallback 
                        src={data?.thumbnail || data?.images?.[0]} 
                        alt={data?.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        onError={(e) => e.target.src = "/default-product.png"}
                    />
                    
                    {/* Hover Image Overlay */}
                    {data?.images?.[0] && (
                         <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                            <ImageFallback 
                                src={data?.images?.[0]} 
                                alt={data?.title} 
                                className="w-full h-full object-cover" 
                                onError={(e) => e.target.src = "/default-product.png"}                            />
                         </div>
                    )}

                    <p className="bg-[#d11e33] absolute p-0.5 text-[10px] px-2 font-bold top-3 left-3 rounded-full text-white shadow-lg">
                        -{data?.discountPercentage}% OFF
                    </p>
                    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                        {/* Eye icon - hover only */}
                        <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-white/90 backdrop-blur-sm hover:!bg-[#d11e33] hover:text-white border border-gray-100 h-10 w-10 flex items-center justify-center rounded-full cursor-pointer shadow-md transition-colors" onClick={(e) => { e.stopPropagation(); previewHandler(data); }}>
                            <FontAwesomeIcon icon={faEye} />
                        </div>
                        {/* Heart icon - always visible */}
                        <div 
                            className={`bg-white/90 backdrop-blur-sm border border-gray-100 h-10 w-10 flex items-center justify-center rounded-full cursor-pointer shadow-md transition-all ${isLiked ? 'text-[#d11e33]' : 'text-gray-400 hover:text-[#d11e33]'}`}
                            onClick={toggleLike}
                        >
                            <FontAwesomeIcon icon={isLiked ? fasHeart : farHeart} />
                        </div>
                    </div>
                </div>
                <div className="pt-4 pb-2 px-1 flex flex-col items-center flex-grow">
                    <div className="flex items-center space-x-1 mb-2">
                        <Rating size="sm">
                            {[1, 2, 3, 4, 5].map((rating, index) => (
                                <Rating.Star key={index} filled={rating <= Math.round(data?.rating)} />
                            ))}
                        </Rating>
                        <span className="text-[10px] text-gray-400 font-medium">({data?.rating})</span>
                    </div>
                    
                    <h3 
                        className="text-gray-800 text-sm font-bold text-center line-clamp-1 hover:text-[#d11e33] transition-colors cursor-pointer mb-1 leading-tight px-2"
                        onClick={() => navigate('/product/' + data?._id)}
                    >
                        {data?.title}
                    </h3>

                    <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-[#d11e33] font-extrabold text-base">₹{(data?.price - discountPrice).toLocaleString()}</span>
                        {data?.discountPercentage > 0 && (
                            <span className="text-gray-400 text-xs line-through">₹{data?.price.toLocaleString()}</span>
                        )}
                    </div>
                    
                    <button 
                        onClick={() => addProduct(data?._id)} 
                        className="w-full btn-primary bg-[#d11e33] text-white py-2 rounded-xl text-[11px] font-bold group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
                    >
                        <Bag size={14} />
                        ADD TO CART
                    </button>
                </div>
            </div>
            <PreviewData setModal={setModal} modal={modal} previewData={previewData} />
        </>
    )
}