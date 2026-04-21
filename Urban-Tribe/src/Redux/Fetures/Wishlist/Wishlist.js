import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { API } from "../../../UI/Api/axiosConfig"

export const fetchWishlist = createAsyncThunk("wishlist/fetch", (token) => {
    return API.get("/wishlist/getByUserId", {
        headers: {
            Authorization: "Bearer " + token,
        },
    }).then((res) => {
        // Return only the product array
        return res?.data?.wishlist || [];
    }).catch((err) => {
        console.error("Fetch wishlist error:", err);
        return [];
    })
});

export const toggleWishlist = createAsyncThunk("wishlist/toggle", ({ productId, token }) => {
    console.log("Dispatching toggle for product:", productId);
    return API.post(`/wishlist/toggle/${productId}`, null, {
        headers: {
            Authorization: "Bearer " + token,
        },
    }).then((res) => {
        // Return only the product array
        return res?.data?.wishlist || [];
    }).catch((err) => {
        console.error("Toggle wishlist error:", err);
        throw err;
    })
});

const wishlistSlice = createSlice({
    name: "wishlist",
    initialState: { 
        items: [],  // Full product objects for the Wishlist page
        ids: [],    // ID strings for the heart state on cards
        isRefresh: false 
    },
    reducers: {
        refetchWishlist: (state) => {
            state.isRefresh = !state.isRefresh
        },
    },
    extraReducers: (builder) => {
        builder.addCase(fetchWishlist.fulfilled, (state, { payload }) => {
            state.items = payload || [];
            state.ids = (payload || []).map(p => p._id);
        });
        builder.addCase(toggleWishlist.fulfilled, (state, { payload }) => {
            state.items = payload || [];
            state.ids = (payload || []).map(p => p._id);
            console.log("Updated wishlist IDs in store:", state.ids);
        });
    }
})

export default wishlistSlice.reducer
export const { refetchWishlist } = wishlistSlice.actions
