import React from 'react';
import { useParams } from 'react-router-dom';
import CommonProduct from '../Pages/Common/Product/CommonProduct';
import ProductDetail from '../Pages/Common/Product/ProductDetail';

export default function ProductRouterWrapper() {
    const { type } = useParams();
    
    // Check if the param is a valid 24-character MongoDB ObjectId
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(type);
    
    if (isMongoId) {
        return <ProductDetail id={type} />;
    } else {
        return <CommonProduct type={type} />;
    }
}
