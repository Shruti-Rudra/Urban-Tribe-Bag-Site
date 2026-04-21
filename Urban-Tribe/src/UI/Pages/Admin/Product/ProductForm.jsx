import { useEffect, useState } from "react"
import { Button, Checkbox, Label, Modal, TextInput } from "flowbite-react"
import Select from "react-select"
import axios from "axios"
import { useCookies } from "react-cookie"
import { BE_URL } from "../../../../Config"
import { toast } from "react-toastify"
import { intialState } from "../../../../Utils/intialState"
import { colorOptions, mainCategoryOptions } from "../../../../Utils/Constants"

// ── Validation ────────────────────────────────────────────────
function validateProduct(product, isEdit) {
    if (!product.title?.trim()) return "Title is required.";
    if (!product.description?.trim()) return "Description is required.";
    if (!product.price || isNaN(Number(product.price)) || Number(product.price) <= 0)
        return "Price must be a positive number.";
    if (!product.thumbnail?.trim()) return "Thumbnail URL is required.";
    if (!product.mainCategory) return "Main Category is required.";
    if (!isEdit && !product.thumbnail?.startsWith("http"))
        return "Thumbnail must be a valid URL (starting with http/https).";
    return null; // no errors
}

export default function ProductForm({ modal, toggle, updatedData, refetch }) {
    const [product, setProduct] = useState(updatedData)
    const [errors, setErrors] = useState({})
    const [cookies] = useCookies(["token"])

    const isEdit = Object.keys(updatedData).length > 0

    useEffect(() => {
        if (isEdit) {
            setProduct(updatedData)
        } else {
            setProduct(intialState)
        }
        setErrors({})
    }, [updatedData])

    const validateField = (field, value) => {
        const newErrors = { ...errors }
        switch (field) {
            case "title":
                if (!value?.trim()) newErrors.title = "Title is required"
                else delete newErrors.title
                break
            case "price":
                if (!value || isNaN(Number(value)) || Number(value) <= 0)
                    newErrors.price = "Enter a valid price"
                else delete newErrors.price
                break
            case "thumbnail":
                if (!value?.trim()) newErrors.thumbnail = "Thumbnail URL is required"
                else if (!value.startsWith("http")) newErrors.thumbnail = "Must start with http/https"
                else delete newErrors.thumbnail
                break
            default: break
        }
        setErrors(newErrors)
    }

    const handleField = (field, value) => {
        setProduct(prev => ({ ...prev, [field]: value }))
        validateField(field, value)
    }

    const checkboxHandler = (value, isChecked) => {
        if (isChecked) {
            setProduct({ ...product, size: [...(product?.size || []), value] })
        } else {
            setProduct({ ...product, size: (product?.size || []).filter(e => e !== value) })
        }
    }

    const handleSubmit = (isUpdate) => {
        if (!cookies.token) { toast.error("Please login first"); return }

        const err = validateProduct(product, isUpdate)
        if (err) { toast.error(err); return }

        // Ensure images is always an array
        const payload = {
            ...product,
            price: Number(product.price),
            discountPercentage: Number(product.discountPercentage) || 0,
            availableStock: Number(product.availableStock) || 0,
            images: Array.isArray(product.images)
                ? product.images
                : product.images
                    ? product.images.split(",").map(s => s.trim()).filter(Boolean)
                    : [product.thumbnail],
        }

        const method = isUpdate ? "put" : "post"
        const url = isUpdate
            ? `${BE_URL}/product/update/${product._id}`
            : `${BE_URL}/product/create`

        axios({ method, url, data: payload, headers: { Authorization: "Bearer " + cookies.token } })
            .then(() => {
                toast.success(isUpdate ? "Product updated!" : "Product added!")
                toggle()
                refetch()
                if (!isUpdate) setProduct(intialState)
            })
            .catch(err => {
                const msg = err.response?.data?.message || "Something went wrong"
                toast.error(msg)
            })
    }

    return (
        <>
            <div className="flex justify-end mr-8">
                <Button
                    className="focus:ring-0 mx-2 my-3 bg-[#d11e33] text-white hover:!text-[#d11e33] hover:!bg-white hover:!border-[#d11e33]"
                    onClick={() => toggle()}
                >
                    Add Product
                </Button>
            </div>

            <Modal dismissible show={modal} size="xl" onClose={toggle}>
                <Modal.Header className="p-3">
                    {isEdit ? "Edit Product" : "Add New Product"}
                </Modal.Header>
                <Modal.Body>
                    <div className="space-y-4">

                        {/* Title */}
                        <div>
                            <Label htmlFor="title" value="Title *" />
                            <TextInput
                                id="title"
                                placeholder="e.g. Urban Tribe Backpack"
                                value={product?.title || ""}
                                color={errors.title ? "failure" : "gray"}
                                helperText={errors.title}
                                onChange={e => handleField("title", e.target.value)}
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <Label htmlFor="desc" value="Description *" />
                            <TextInput
                                id="desc"
                                placeholder="Short product description"
                                value={product?.description || ""}
                                onChange={e => handleField("description", e.target.value)}
                            />
                        </div>

                        {/* Size */}
                        <div>
                            <Label value="Size" />
                            <div className="flex gap-4 mt-1">
                                {["S", "M", "L", "XL"].map(s => (
                                    <div key={s} className="flex items-center gap-2">
                                        <Checkbox
                                            id={`size-${s}`}
                                            onChange={e => checkboxHandler(s, e.target.checked)}
                                            checked={(product?.size || []).includes(s)}
                                            className="focus:ring-0"
                                        />
                                        <Label htmlFor={`size-${s}`}>{s}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Color */}
                        <div>
                            <Label value="Color" />
                            <Select
                                options={colorOptions}
                                placeholder="Select colors"
                                isMulti
                                onChange={e => setProduct({ ...product, color: e?.map(o => o.value) })}
                                value={(product?.color || []).map(e => ({ value: e, label: e }))}
                            />
                        </div>

                        {/* Main Category */}
                        <div>
                            <Label value="Main Category *" />
                            <Select
                                options={mainCategoryOptions}
                                placeholder="Select category"
                                onChange={e => setProduct({ ...product, mainCategory: e?.value })}
                                value={product?.mainCategory ? { value: product.mainCategory, label: product.mainCategory } : null}
                            />
                            {errors.mainCategory && <p className="text-red-500 text-xs mt-1">{errors.mainCategory}</p>}
                        </div>

                        {/* Price */}
                        <div>
                            <Label htmlFor="price" value="Price (₹) *" />
                            <TextInput
                                id="price"
                                type="number"
                                min="1"
                                placeholder="e.g. 999"
                                value={product?.price || ""}
                                color={errors.price ? "failure" : "gray"}
                                helperText={errors.price}
                                onChange={e => handleField("price", e.target.value)}
                            />
                        </div>

                        {/* Discount */}
                        <div>
                            <Label htmlFor="discount" value="Discount (%)" />
                            <TextInput
                                id="discount"
                                type="number"
                                min="0"
                                max="90"
                                placeholder="e.g. 15"
                                value={product?.discountPercentage || ""}
                                onChange={e => setProduct({ ...product, discountPercentage: e.target.value })}
                            />
                        </div>

                        {/* Thumbnail URL */}
                        <div>
                            <Label htmlFor="thumbnail" value="Thumbnail URL *" />
                            <TextInput
                                id="thumbnail"
                                type="url"
                                placeholder="https://example.com/image.jpg"
                                value={product?.thumbnail || ""}
                                color={errors.thumbnail ? "failure" : "gray"}
                                helperText={errors.thumbnail || "This is the main product image shown in listings"}
                                onChange={e => handleField("thumbnail", e.target.value)}
                            />
                            {product?.thumbnail?.startsWith("http") && (
                                <img
                                    src={product.thumbnail}
                                    alt="preview"
                                    className="mt-2 h-20 w-20 object-cover rounded-lg border border-gray-200"
                                    onError={e => e.target.style.display = "none"}
                                />
                            )}
                        </div>

                        {/* Additional Images */}
                        <div>
                            <Label htmlFor="images" value="Additional Images (comma-separated URLs)" />
                            <TextInput
                                id="images"
                                type="text"
                                placeholder="https://img1.com, https://img2.com"
                                value={
                                    Array.isArray(product?.images)
                                        ? product.images.join(", ")
                                        : product?.images || ""
                                }
                                onChange={e => setProduct({ ...product, images: e.target.value })}
                            />
                            <p className="text-xs text-gray-400 mt-1">Shown in product detail view</p>
                        </div>

                        {/* Stock */}
                        <div>
                            <Label htmlFor="stock" value="Available Stock" />
                            <TextInput
                                id="stock"
                                type="number"
                                min="0"
                                placeholder="e.g. 50"
                                value={product?.availableStock || ""}
                                onChange={e => setProduct({ ...product, availableStock: e.target.value })}
                            />
                        </div>

                        {/* Submit Button */}
                        <Button
                            className="focus:ring-0 bg-[#d11e33] text-white hover:!text-[#d11e33] hover:!bg-white hover:!border-[#d11e33] w-full mt-2"
                            onClick={() => handleSubmit(isEdit)}
                        >
                            {isEdit ? "UPDATE PRODUCT" : "ADD PRODUCT"}
                        </Button>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    )
}
