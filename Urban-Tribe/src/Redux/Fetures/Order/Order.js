import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const createOrder = createAsyncThunk("order/createOrder", async ({ address, paymentMethod, token }, { rejectWithValue }) => {
    try {
        const response = await axios({
            method: "post",
            url: "http://localhost:9999/order/create",
            data: { address, paymentMethod },
            headers: {
                authorization: "Bearer " + token
            }
        });
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
});

export const fetchUserOrders = createAsyncThunk("order/fetchUserOrders", async (token, { rejectWithValue }) => {
    try {
        // Note: We might need a specific "get my orders" endpoint if getAll is admin only
        // For now, assuming current API structure or placeholders
        const response = await axios({
            method: "get",
            url: "http://localhost:9999/order/getAll", // Might need adjustment for specific user
            headers: {
                authorization: "Bearer " + token
            }
        });
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
});

const orderSlice = createSlice({
    name: "order",
    initialState: {
        orders: [],
        currentOrder: null,
        loading: false,
        error: null,
        shippingAddress: null
    },
    reducers: {
        setShippingAddress: (state, action) => {
            state.shippingAddress = action.payload;
        },
        clearOrderError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(createOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.currentOrder = action.payload.data;
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { setShippingAddress, clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;
