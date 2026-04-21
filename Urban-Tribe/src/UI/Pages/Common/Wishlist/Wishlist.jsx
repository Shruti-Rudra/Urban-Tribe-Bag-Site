import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useCookies } from 'react-cookie';
import { useNavigate } from 'react-router-dom';
import { Bag, Trash } from 'react-bootstrap-icons';
import { fetchWishlist, toggleWishlist } from '../../../../Redux/Fetures/Wishlist/Wishlist';
import { fetchCart } from '../../../../Redux/Fetures/Cart/Cart';
import { API } from '../../../Api/axiosConfig';
import { toast } from 'react-toastify';
import ImageFallback from '../../../Component/ImageFallback';

export default function Wishlist() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [cookies] = useCookies(['token']);
    const { items } = useSelector((store) => store.wishlistSlice);

    useEffect(() => {
        if (!cookies?.token) {
            navigate('/signin');
        } else {
            dispatch(fetchWishlist(cookies.token));
        }
    }, [cookies?.token, dispatch, navigate]);

    const removeFromWishlist = (productId) => {
        dispatch(toggleWishlist({ productId, token: cookies.token }));
        toast.info("Removed from wishlist");
    };

    const addToCart = async (productId) => {
        try {
            await API.post("/cart/create/" + productId, null, {
                headers: { Authorization: "Bearer " + cookies.token },
            });
            toast.success("Added to Cart");
            dispatch(fetchCart(cookies.token));
        } catch (error) {
            console.error(error);
            toast.error("Failed to add to cart");
        }
    };

    return (
        <div className="container mx-auto px-4 py-12 min-h-screen">
            <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
                My Wishlist <span className="text-sm font-normal text-gray-400">({items.length} items)</span>
            </h1>

            {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-dashed border-gray-200">
                    <img src="/default-product.png" alt="Empty Wishlist" className="w-48 opacity-20 mb-6" />
                    <p className="text-xl text-gray-500 font-medium mb-4">Your wishlist is empty</p>
                    <button 
                        onClick={() => navigate('/product/all')}
                        className="bg-[#d11e33] text-white px-8 py-2 rounded-full font-bold hover:bg-black transition-colors"
                    >
                        Browse Products
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {items.map((product) => (
                        <div key={product._id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col group">
                            {/* Product Image */}
                            <div 
                                className="relative aspect-[4/5] cursor-pointer overflow-hidden"
                                onClick={() => navigate('/product/' + product._id)}
                            >
                                <ImageFallback 
                                    src={product.thumbnail || product.images?.[0]} 
                                    alt={product.title} 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                />
                                {product.discountPercentage > 0 && (
                                    <span className="absolute top-3 left-3 bg-[#d11e33] text-white text-[10px] font-bold px-2 py-1 rounded-full">
                                        -{product.discountPercentage}% OFF
                                    </span>
                                )}
                            </div>

                            {/* Product Info */}
                            <div className="p-4 flex flex-col flex-grow">
                                <h3 
                                    className="text-gray-800 font-bold text-sm mb-2 line-clamp-1 cursor-pointer hover:text-[#d11e33]"
                                    onClick={() => navigate('/product/' + product._id)}
                                >
                                    {product.title}
                                </h3>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-[#d11e33] font-bold">₹{product.price - (product.price * product.discountPercentage / 100)}</span>
                                    {product.discountPercentage > 0 && (
                                        <span className="text-gray-400 text-xs line-through">₹{product.price}</span>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 mt-auto">
                                    <button 
                                        onClick={() => addToCart(product._id)}
                                        className="flex-grow bg-black text-white text-[11px] font-bold py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors"
                                    >
                                        <Bag size={14} /> ADD TO CART
                                    </button>
                                    <button 
                                        onClick={() => removeFromWishlist(product._id)}
                                        className="w-10 bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 py-2 rounded-lg flex items-center justify-center transition-colors"
                                        title="Remove from Wishlist"
                                    >
                                        <Trash size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
