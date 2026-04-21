import React from 'react'
const bgImage = "/bg.webp"
const fitPack = "/Fitpack.webp"
const rumble = "/Rumble.webp"
import { Clock3, HelpingHand, RefreshCcw } from 'lucide-react'
import Popular from './Popular'
import OurCollection from './OurCollection'
import BestSeller from './BestSeller'
import { useNavigate } from 'react-router-dom'

export default function Home() {
    const navigate = useNavigate()

    return (
        <>
            {/* slider section */}
        <div className='relative flex justify-center items-center w-full'>
            <img src={bgImage} alt="Main Banner" className="w-full h-auto object-cover" />
            <button className="absolute bottom-4 md:bottom-10 px-6 py-2 md:px-[40px] md:py-[10px] bg-red-700 rounded-3xl text-white hover:!text-red-700 hover:bg-white text-sm md:text-base font-semibold shadow-lg transition-colors" onClick={()=>navigate('/product/all')}>Shop Now</button>
        </div>

            {/* fitpack-rumble section */}
        <div className='flex flex-col md:flex-row justify-center container mx-auto px-4 gap-4 py-6 md:py-10'>
                <div className='overflow-hidden'>
                    <img src={fitPack} alt="FitPack" className='hover:scale-110 transition-all duration-700' />
                </div>
                <div className='overflow-hidden'>
                    <img src={rumble} alt="Rumble" className='hover:scale-110 transition-all duration-700' />
                </div>
            </div>

            {/*Our collection section */}
            <OurCollection />

            {/*icons section */}
        <div className='bg-[#d11e33] text-white py-12 md:py-[80px]'>
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-around text-center gap-8 md:gap-0 [&>*]:cursor-pointer">
                        <div className="flex flex-col items-center">
                            <RefreshCcw size={40} className='mb-4' />Hassle Free Returns
                        </div>
                        <div className="flex flex-col items-center">
                            <HelpingHand size={40} className='mb-4' />Cash On Delivery
                        </div>
                        <div className="flex flex-col items-center">
                            <Clock3 size={40} className='mb-4' />12 Months Warranty
                        </div>
                    </div>
                </div>
            </div>

            {/*best seller section */}
            <BestSeller />

            {/*popular section */}
            <Popular />

            {/* HomeGrown Indian Brand*/}
        <div className='bg-[#d11e33] text-white py-12 md:py-[80px]'>
            <div className="container mx-auto px-4">
                <div className='flex justify-center mb-8 md:mb-12'>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-wide">HOMEGROWN INDIAN BRAND</h2>
                </div>
                <div className="flex flex-col md:flex-row justify-around text-center gap-10 md:gap-0 [&>*]:cursor-pointer">
                        <div className="group/item flex flex-col items-center">
                            <span className='group-hover/item:text-black mb-2'>1M+</span>Happy Customer
                        </div>
                        <div className="group/item flex flex-col items-center">
                            <span className='group-hover/item:text-black mb-2'>500k+</span>Website Visitors every month
                        </div>
                        <div className="group/item flex flex-col items-center">
                            <span className='group-hover/item:text-black mb-2'>100+</span>Hyperfunctional designsS
                        </div>
                    </div>
                </div>
            </div>

        </>
    )
}
