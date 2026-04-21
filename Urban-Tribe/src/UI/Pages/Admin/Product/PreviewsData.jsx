import React from "react"
import { Modal } from "flowbite-react"
import ImageFallback from "../../../Component/ImageFallback"

export default function PreviewsData({ modal, setModal, previewData }) {
    let discountPercent = Number(previewData.discount?.replace("%", "")) || 0
    let discountPrice = (previewData.price * discountPercent) / 100

    const formattedPrice = (price) => price?.toLocaleString('en-IN')

    return (
        <Modal show={modal} size="5xl" onClose={() => setModal(false)} popup>
            <Modal.Header />
            <Modal.Body>
                <div className="flex flex-col md:flex-row">
                    <div className="w-full md:w-1/2 mr-3 overflow-hidden rounded-md h-[400px]">
                        <ImageFallback 
                            src={previewData?.images?.[0] || previewData?.thumbnail} 
                            className="w-full h-full object-cover" 
                            alt={previewData?.title} 
                        />
                    </div>
                    <div className="w-full md:w-1/2 text-start pl-0 md:pl-3 text-[#191919]">
                        <p>SKU: <span className="text-[#999999]">{previewData.id}</span></p>
                        <p>Availability: <span className="text-[#999999]">{previewData.availableStock} In Stock</span></p>
                        <h1 className="text-2xl mt-4">{previewData.title}</h1>
                        <div className="text-3xl flex gap-3 items-center font-semibold">
                            <span className="text-[#f8353e]">RS. {formattedPrice(previewData.price - discountPrice)}.00</span>
                            <span className="line-through">RS. {formattedPrice(previewData.price)}.00</span>
                        </div>
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    )
}