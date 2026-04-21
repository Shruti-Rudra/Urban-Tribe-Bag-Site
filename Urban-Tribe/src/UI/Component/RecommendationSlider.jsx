import React, { useEffect, useState } from 'react';
import { useCookies } from 'react-cookie';
import { API } from '../Api/axiosConfig';
import Card from './Card/Card';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function RecommendationSlider() {
    const [recommendations, setRecommendations] = useState([]);
    const [cookies] = useCookies(["token"]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const headers = cookies?.token ? { Authorization: "Bearer " + cookies.token } : {};
                const { data } = await API.get("/product/recommendations", { headers });
                setRecommendations(data?.data || []);
            } catch (error) {
                console.log("Failed to fetch recommendations", error);
            }
        };
        fetchRecommendations();
    }, [cookies?.token]);

    const addProduct = async (productId) => {
        if (!cookies?.token) return navigate("/signin");
        try {
            await API.post("/cart/create/" + productId, null, {
                headers: { Authorization: "Bearer " + cookies.token },
            });
            toast.success("Product Added To Cart");
            // If they are on cart page, reload can be triggered by calling a prop, but here we keep it simple.
        } catch (error) {
            console.log("Error adding recommended product", error);
        }
    };

    if (recommendations.length === 0) return null;

    return (
        <div className="mt-16 w-full max-w-5xl mx-auto px-6 xl:px-0">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b-2 border-[#d11e33] pb-2 inline-block">
                {cookies?.token ? "Recommended for you" : "Similar Products"}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {recommendations.slice(0, 4).map((product, index) => (
                    <Card key={index} data={product} addProduct={addProduct} />
                ))}
            </div>
        </div>
    );
}
