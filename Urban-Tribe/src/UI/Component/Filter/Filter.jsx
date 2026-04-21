import React, { useState } from 'react'
import { Checkbox, Radio, Label } from 'flowbite-react'
import { AiFillCheckCircle, AiOutlineClose } from 'react-icons/ai'

// Display labels (shown in UI) vs values (sent to backend matching DB)
const categoriesOptions = [
    { label: 'RainProof', value: 'rainProof' },
    { label: 'Leather',   value: 'leather'   },
    { label: 'Laptop',    value: 'laptop'    },
]
const colorsOptions = [
    { value: 'red',    label: 'red' },
    { value: 'blue',   label: 'blue' },
    { value: 'green',  label: 'green' },
    { value: 'yellow', label: 'yellow' },
    { value: 'gray',   label: 'gray' },
    { value: 'black',  label: 'black' },
    { value: 'orange', label: 'orange' },
    { value: 'rust',   label: 'rust' },
    { value: 'brown',  label: 'brown' },
    { value: 'white',  label: 'white' },
]
const discountRangesOptions = ['0% To 20%', '21% To 40%', '41% To 60%', '61% To 80%', '81% To 100%']
const priceRangesOptions = [
    'Rs. 200 To Rs. 1500',
    'Rs. 1500 To Rs. 3000',
    'Rs. 3000 To Rs. 4500',
    'Rs. 4500 To Rs. 6000',
    'Rs. 6000 To Rs. 7500',
    'Rs. 7500 To Rs. 9000',
]

export default function Filter({ isOpen, toggleFilter, onApplyFilter }) {
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedColors, setSelectedColors] = useState([]);
    const [selectedDiscount, setSelectedDiscount] = useState("");
    const [selectedPrices, setSelectedPrices] = useState([]);

    const handleCategoryChange = (val) => {
        setSelectedCategories(prev => prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]);
    };

    const handleColorChange = (val) => {
        setSelectedColors(prev => prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]);
    };

    const handlePriceChange = (val) => {
        setSelectedPrices(prev => prev.includes(val) ? prev.filter(p => p !== val) : [...prev, val]);
    };

    const handleClearFilters = () => {
        setSelectedCategories([]);
        setSelectedColors([]);
        setSelectedDiscount("");
        setSelectedPrices([]);
        if (onApplyFilter) {
            onApplyFilter({});
        }
    };

    const handleApplyFilters = () => {
        const filters = {};
        if (selectedCategories.length > 0) {
            filters.category = selectedCategories;
        }
        if (selectedColors.length > 0) {
            filters.color = selectedColors;
        }
        if (selectedDiscount) {
            const nums = selectedDiscount.match(/\d+/g);
            if (nums && nums.length >= 2) {
                filters.discountPercentage = { gt: Number(nums[0]), lt: Number(nums[1]) };
            }
        }
        if (selectedPrices.length > 0) {
            let min = Infinity;
            let max = -Infinity;
            selectedPrices.forEach(p => {
                const nums = p.match(/\d+/g);
                if (nums && nums.length >= 2) {
                    min = Math.min(min, Number(nums[0]));
                    max = Math.max(max, Number(nums[1]));
                }
            });
            if (min !== Infinity && max !== -Infinity) {
                filters.price = { gt: min, lt: max };
            }
        }

        if (onApplyFilter) {
            onApplyFilter(filters);
        }
    };

    const activeFiltersCount = selectedCategories.length + selectedColors.length + (selectedDiscount ? 1 : 0) + selectedPrices.length;

    return (
        <>
            {isOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black bg-opacity-50" 
                    onClick={toggleFilter}
                ></div>
            )}
            <div 
                className={`fixed top-0 left-0 z-50 h-full w-80 bg-white shadow-lg transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} overflow-hidden flex flex-col`}
            >
                <div>
                    <div className="text-black bg-[#e7e7e7] h-[60px] flex items-center overflow-hidden whitespace-nowrap">
                        <marquee>
                            Great choice! Add 2 or more products for bundle discounts. No coupon required
                        </marquee>
                    </div>
                </div>
                
                <div className="flex items-center justify-between px-4 py-3 border-b-2 border-gray-100 shrink-0">
                    <h5 className="font-medium text-lg m-0">Filters {activeFiltersCount > 0 && <span className="text-sm text-[#d11e33]">({activeFiltersCount})</span>}</h5>
                    <div className="flex items-center gap-3">
                        <button onClick={handleClearFilters} className="text-sm text-[#d11e33] hover:underline">
                            Clear
                        </button>
                        <button onClick={toggleFilter} className="text-gray-500 hover:text-black">
                            <AiOutlineClose size={24} />
                        </button>
                    </div>
                </div>
                
                <div className="p-4 flex-1 overflow-y-auto">
                    {/* Render Categories */}
                    <div>
                        <strong className='font-semibold'>CATEGORIES</strong>
                        <div className='flex gap-2 flex-col mt-3 border-b-2 pb-6 border-[#00000014]'>
                            {
                                categoriesOptions?.map((category, index) => (
                                    <div key={index} className="flex items-center gap-2 px-4">
                                        <Checkbox 
                                            className="focus:ring-0" 
                                            id={`category-${index}`} 
                                            checked={selectedCategories.includes(category.value)}
                                            onChange={() => handleCategoryChange(category.value)}
                                        />
                                        <Label htmlFor={`category-${index}`} className="m-0 cursor-pointer">{category.label}</Label>
                                    </div>
                                ))
                            }
                        </div>
                    </div>

                    {/* Render Colors */}
                    <div>
                        <div className='pt-3'>
                            <strong className='font-semibold'>COLORS</strong>
                        </div>
                        <div className='flex gap-2 flex-col mt-3 border-b-2 pb-6 border-[#00000014]'>
                            {
                                colorsOptions?.map((color, index) => (
                                    <div key={index} className='flex gap-3 items-center px-4'>
                                        <Checkbox 
                                            className="focus:ring-0" 
                                            id={`color-${index}`} 
                                            checked={selectedColors.includes(color.value)}
                                            onChange={() => handleColorChange(color.value)}
                                        />
                                        <Label htmlFor={`color-${index}`} className="flex items-center gap-2 m-0 cursor-pointer">
                                            <AiFillCheckCircle color={color?.label} size={18} className='border rounded-full' />
                                            {color?.value}
                                        </Label>
                                    </div>
                                ))
                            }
                        </div>
                    </div>

                    {/* Render Discount Range */}
                    <div>
                        <div className='pt-3'>
                            <strong className='font-semibold'>DISCOUNT PRICE</strong>
                        </div>
                        <div className='flex gap-2 flex-col mt-3 border-b-2 pb-6 border-[#00000014]'>
                            {
                                discountRangesOptions?.map((range, index) => (
                                    <div key={index} className="flex items-center gap-2 px-4">
                                        <Radio 
                                            name='discountOption' 
                                            className="focus:ring-0" 
                                            id={`discount-${index}`} 
                                            checked={selectedDiscount === range}
                                            onChange={() => setSelectedDiscount(range)}
                                        />
                                        <Label htmlFor={`discount-${index}`} className="m-0 cursor-pointer">{range}</Label>
                                    </div>
                                ))
                            }
                        </div>
                    </div>

                    {/* Render Price Range */}
                    <div>
                        <div className='pt-3'>
                            <strong className='font-semibold'>PRICE</strong>
                        </div>
                        <div className='flex gap-2 flex-col mt-3'>
                            {
                                priceRangesOptions?.map((range, index) => (
                                    <div key={index} className="flex items-center gap-2 px-4">
                                        <Checkbox 
                                            className="focus:ring-0" 
                                            id={`price-${index}`} 
                                            checked={selectedPrices.includes(range)}
                                            onChange={() => handlePriceChange(range)}
                                        />
                                        <Label htmlFor={`price-${index}`} className="m-0 cursor-pointer">{range}</Label>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t-2 border-gray-100 shrink-0 bg-white">
                    <button 
                        onClick={handleApplyFilters}
                        className="w-full bg-[#d11e33] text-white py-2 rounded-md font-medium hover:bg-[#b01729] transition-colors"
                    >
                        APPLY FILTER
                    </button>
                    <button 
                        onClick={handleClearFilters}
                        className="w-full bg-white text-gray-700 border border-gray-300 py-2 rounded-md font-medium hover:bg-gray-50 transition-colors mt-2"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>
        </>
    )
}
