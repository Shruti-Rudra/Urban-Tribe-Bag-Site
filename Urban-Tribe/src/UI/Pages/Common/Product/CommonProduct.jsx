import React, { useEffect, useState } from 'react'
import { Select } from "flowbite-react"
const allProductBg = "/allProductBg.webp"
import Card from '../../../Component/Card/Card'
import { Grid3x3GapFill, GridFill } from 'react-bootstrap-icons'
import { API } from '../../../Api/axiosConfig'
import Filter from '../../../Component/Filter/Filter'
import { FilterIcon } from 'lucide-react'
import { useCookies } from 'react-cookie'
import { toast } from 'react-toastify'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'

export default function CommonProduct() {
    let [filter, setFilter] = useState({})
    let [gridCols, setGridCols] = useState("grid grid-cols-3")
    let [activeGrid, setActiveGrid] = useState("3")
    let [product, setProduct] = useState([])
    const navigate = useNavigate()
    const { type } = useParams()
    const [searchParams] = useSearchParams()
    const searchParam = searchParams.get("search")

    const [cookies] = useCookies(["token"])

    const [isOpen, setIsOpen] = useState(false)

    const toggleFilter = () => setIsOpen(!isOpen)

    useEffect(() => {
        const newFilter = {};
        if (type && type !== "all" && type !== "undefined") {
            newFilter.mainCategory = type;
        }
        if (searchParam && searchParam !== "undefined") {
            newFilter.search = searchParam;
        }
        // Clean up any undefined values
        Object.keys(newFilter).forEach(key => {
            if (newFilter[key] === undefined || newFilter[key] === "undefined") {
                delete newFilter[key];
            }
        });
        setFilter(newFilter);
    }, [type, searchParam])

    const handleApplyFilters = (newFilters) => {
        setFilter(prev => {
            const baseFilter = prev.mainCategory ? { mainCategory: prev.mainCategory } : {};
            return { ...baseFilter, ...newFilters };
        });
        setIsOpen(false);
    };

    useEffect(() => {
        (async function getData() {
            try {
                let { data } = await API?.get("/product/getAll", {
                    params: filter
                })
                console.log("🚀 ~ getData ~ params:", filter)
                setProduct(data?.data)
            } catch (error) {
                console.log("---------error--------->", error)
            }
        })()
    }, [filter])

    // Product Added to Cart
    const addProduct = async (productId) => {
        if (!cookies?.token) return navigate("/signin")
        try {
            let { data } = await API?.post("/cart/create/" + productId, null, {
                headers: {
                    Authorization: "Bearer " + cookies.token,
                },
            })
            toast.success("Product Added To Cart")
        } catch (error) {
            console.log("-----------error-------------->", error)
        }
    }

    return (
        <>
            <img src={allProductBg} alt="" />
            <div className='container-fluid'>
                <h1 className='text-center text-2xl mt-5 m-0'>All Products</h1>
                <div className='text-center text-sm text-[#777777] mt-2 font-medium'>{product?.length || 0} Products Found</div>
                <div className='flex justify-between items-center pr-5 my-5 text-[#777777] [&_svg]:!cursor-pointer'>
                    <div className='ps-3'>
                        <div onClick={toggleFilter} className='flex cursor-pointer justify-start text-[#d11e33] hover:text-[#191919]'>
                            <FilterIcon />
                            <span>Filter</span>
                        </div>
                    </div>
                    <div className='flex items-center gap-3'>
                        <Select required role='button'>
                            <option>Better Price</option>
                            <option>Price: High to Low</option>
                            <option>Price: Low to High</option>
                            <option>Customer Rating</option>
                        </Select>
                        <GridFill
                            className={`${activeGrid === "2" ? "text-[#d11e33]" : "text-[#777777]"} hover:!text-[#d11e33]`}
                            onClick={() => {
                                setGridCols("grid grid-cols-2")
                                setActiveGrid("2")
                            }}
                        />
                        <Grid3x3GapFill
                            className={`${activeGrid === "3" ? "text-[#d11e33]" : "text-[#777777]"} hover:!text-[#d11e33]`}
                            onClick={() => {
                                setGridCols("grid grid-cols-3")
                                setActiveGrid("3")
                            }}
                        />
                        <div
                            className={`flex text-[8px] ${activeGrid === "4" ? "text-[#d11e33]" : "text-[#777777]"} hover:!text-[#d11e33]`}
                            onClick={() => {
                                setGridCols("grid grid-cols-4")
                                setActiveGrid("4")
                            }}
                        >
                            <div>
                                <GridFill />
                                <GridFill />
                            </div>
                            <div>
                                <GridFill />
                                <GridFill />
                            </div>
                        </div>
                    </div>
                </div>
                <div className={gridCols}>
                    {
                        product?.length > 0 ? (
                            product.map((item, index) => (
                                <Card key={index} data={item} addProduct={addProduct} />
                            ))
                        ) : (
                            <div className='col-span-full text-center text-lg font-semibold py-16 text-gray-500'>No products match your filters</div>
                        )
                    }
                </div>
                <div className='text-center mt-14'>
                    <div className='!border-2 !border-[#d11e33] py-2.5 rounded-md w-[20%] text-[#d11e33] m-auto'>No More Product</div>
                </div>
            </div>

            <Filter isOpen={isOpen} toggleFilter={toggleFilter} onApplyFilter={handleApplyFilters} />
        </>
    )
}
