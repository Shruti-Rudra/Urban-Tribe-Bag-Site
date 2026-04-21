import React, { useEffect, useState } from 'react'
import Slider from "react-slick"
import "slick-carousel/slick/slick.css"
import "slick-carousel/slick/slick-theme.css"
import { useCookies } from 'react-cookie'
import { useNavigate } from 'react-router-dom'
import { API } from '../../../Api/axiosConfig'
import PreviewsData from '../../Admin/Product/PreviewsData'
import { toast } from 'react-toastify'
import Card from '../../../Component/Card/Card'

export default function BestSeller() {
    const [cookies] = useCookies(["token"])
    const navigate = useNavigate()
    const [modal, setModal] = useState(false)
    const [previewData, setPreviewData] = useState(null)
    const [products, setProducts] = useState([])

    // Fetch products from API (limit 10)
    useEffect(() => {
        (async function getProducts() {
            try {
                const { data } = await API.get("/product/getAll", {
                    params: { limit: 10 }
                })
                setProducts(data?.data || [])
            } catch (error) {
                console.error("Error fetching products:", error)
            }
        })()
    }, [])

    // Add product to cart
    const addProduct = async (productId) => {
        if (!cookies?.token) return navigate("/signin")
        try {
            await API.post(`/cart/create/${productId}`, null, {
                headers: { Authorization: "Bearer " + cookies.token }
            })
            toast.success("Product Added To Cart")
        } catch (error) {
            console.error("Error adding product:", error)
            toast.error("Failed to add product")
        }
    }

    // Open preview modal
    const handlePreview = (data) => {
        setPreviewData(data)
        setModal(true)
    }

    const settings = {
        dots: false,
        arrows: true,
        infinite: true,
        speed: 500,
        autoplay: true,
        autoplaySpeed: 2000,
        pauseOnHover: true,
        slidesToShow: 4,
        slidesToScroll: 1,
        responsive: [
            { breakpoint: 1024, settings: { slidesToShow: 2, slidesToScroll: 1, infinite: true, dots: true } },
            { breakpoint: 600, settings: { slidesToShow: 2, slidesToScroll: 1, initialSlide: 2 } },
            { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1 } },
        ],
    }

    return (
        <div className='container'>
            <h2 className='font-normal my-4 hover:text-[#d11e33] cursor-pointer w-25'>BEST SELLER</h2>
            <div className="w-full h-fit">
                <Slider {...settings}>
                    {
                        products?.map((item, index) => (
                            <Card key={index} data={item} addProduct={addProduct} onPreview={handlePreview} />
                        ))
                    }
                </Slider>
            </div>

            {/* Preview Modal */}
            {
                previewData && (
                    <PreviewsData
                        modal={modal}
                        setModal={setModal}
                        previewData={previewData}
                    />
                )
            }
        </div>
    )
}