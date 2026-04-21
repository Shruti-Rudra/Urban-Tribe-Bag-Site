import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API } from '../../../Api/axiosConfig';
import { useCookies } from 'react-cookie';
import { useDispatch } from 'react-redux';
import { fetchCart } from '../../../../Redux/Fetures/Cart/Cart';
import ImageFallback from '../../../Component/ImageFallback';
import { toast } from 'react-toastify';
import { Rating, Button } from 'flowbite-react';
import { CheckCircle, Truck, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function ProductDetail({ id: propId }) {
    const params = useParams();
    const id = propId || params.id || params.type;
    const navigate = useNavigate();
    const [cookies] = useCookies(["token"]);
    const dispatch = useDispatch();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [mainImage, setMainImage] = useState("");

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetchProduct = async () => {
            try {
                const { data } = await API.get(`/product/getProductById/${id}`);
                const productObj = data?.data;
                setProduct(productObj);
                // Robust Fallback: thumbnail -> images[0]
                setMainImage(productObj?.thumbnail || productObj?.images?.[0] || "");
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch product", err);
                toast.error("Product not found");
                navigate('/product/all');
            }
        };
        fetchProduct();
    }, [id, navigate]);

    const handleAddToCart = async () => {
        if (!cookies?.token) return navigate("/signin");
        try {
            await API.post("/cart/create/" + id, null, {
                headers: { Authorization: "Bearer " + cookies.token },
            });
            toast.success("Product Added To Cart");
            dispatch(fetchCart(cookies.token));
        } catch (error) {
            console.error(error);
            toast.error("Failed to add to cart");
        }
    };

    const handleBuyNow = async () => {
        await handleAddToCart();
        navigate("/addToCart/checkOut");
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
    );

    if (!product) return null;

    const discountPrice = (product.price * product.discountPercentage) / 100;
    const finalPrice = product.price - discountPrice;

    // Combine thumbnail and additional images for gallery
    // Combine thumbnail and additional images for gallery with robust filtering
    const gallerySource = [product?.thumbnail, ...(product?.images || [])];
    const gallery = gallerySource.filter((v, i, a) => v && a.indexOf(v) === i);

    return (
        <div className="container mx-auto px-4 py-8 md:py-12 bg-gray-50 min-h-screen">
            {/* Back Navigation */}
            <button 
                onClick={() => navigate(-1)} 
                className="flex items-center text-gray-600 hover:text-red-600 font-medium mb-6 transition"
            >
                <ArrowLeft className="w-5 h-5 mr-2" /> Back
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-8">
                    
                    {/* Left: Image Gallery */}
                    <div className="p-6 bg-gray-50">
                        {/* Main Image */}
                        <div className="aspect-[4/5] rounded-xl overflow-hidden mb-4 shadow-sm bg-white relative">
                            {product.discountPercentage > 0 && (
                                <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full z-10 shadow-md">
                                    {product.discountPercentage}% OFF
                                </span>
                            )}
                            <ImageFallback src={mainImage} className="w-full h-full object-contain p-4" alt={product.title} />
                        </div>
                        
                        {/* Thumbnail Row */}
                        {gallery.length > 1 && (
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {gallery.map((img, idx) => (
                                    <div 
                                        key={idx} 
                                        onClick={() => setMainImage(img)}
                                        className={`w-20 h-24 flex-shrink-0 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${mainImage === img ? 'border-red-600 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                                    >
                                        <ImageFallback src={img} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Product Details */}
                    <div className="p-6 md:p-10 flex flex-col justify-center">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-bold text-gray-400 tracking-wider uppercase">{product.brand}</span>
                            <div className="flex items-center bg-gray-100 rounded-full px-3 py-1">
                                <Rating size="md">
                                    <Rating.Star filled />
                                </Rating>
                                <span className="ml-1 text-sm font-bold text-gray-700">{product.rating}</span>
                            </div>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">{product.title}</h1>
                        
                        <p className="text-gray-600 text-base leading-relaxed mb-6">
                            {product.description}
                        </p>

                        {/* Pricing */}
                        <div className="flex items-end gap-3 mb-6">
                            <span className="text-4xl font-extrabold text-red-600">₹{finalPrice.toLocaleString()}</span>
                            {product.discountPercentage > 0 && (
                                <span className="text-lg text-gray-400 font-medium line-through mb-1">₹{product.price.toLocaleString()}</span>
                            )}
                        </div>

                        <hr className="border-gray-200 mb-6" />

                        {/* Status Tags */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="flex items-center text-sm font-medium text-gray-700">
                                <CheckCircle className={`w-5 h-5 mr-2 ${product.isAvailable ? 'text-green-500' : 'text-red-500'}`} />
                                {product.isAvailable ? 'In Stock' : 'Out of Stock'}
                            </div>
                            <div className="flex items-center text-sm font-medium text-gray-700">
                                <Truck className="w-5 h-5 mr-2 text-blue-500" />
                                Free Delivery
                            </div>
                            <div className="flex items-center text-sm font-medium text-gray-700">
                                <ShieldCheck className="w-5 h-5 mr-2 text-green-500" />
                                1 Year Warranty
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 mt-auto">
                            <Button 
                                disabled={!product.isAvailable}
                                onClick={handleAddToCart}
                                className="flex-1 bg-black text-white hover:bg-gray-800 transition-all font-bold py-2 shadow-md"
                            >
                                ADD TO CART
                            </Button>
                            <Button 
                                disabled={!product.isAvailable}
                                onClick={handleBuyNow}
                                className="flex-1 bg-red-600 text-white hover:!bg-red-700 focus:ring-4 focus:ring-red-300 transition-all font-bold py-2 shadow-lg shadow-red-500/30"
                            >
                                BUY NOW
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
