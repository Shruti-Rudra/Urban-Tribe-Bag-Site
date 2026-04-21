import { configureStore } from "@reduxjs/toolkit"
import cartSlice from '../Fetures/Cart/Cart'
import orderSlice from '../Fetures/Order/Order'
import wishlistSlice from '../Fetures/Wishlist/Wishlist'

export const store = configureStore({
    reducer: {
        cartSlice,
        orderSlice,
        wishlistSlice
    }
})