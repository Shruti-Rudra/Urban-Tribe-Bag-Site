import React from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { CookiesProvider } from 'react-cookie'
import Header from '../UI/Component/Header/Header'
import Home from '../UI/Pages/Common/Home/Home'
import Footers from '../UI/Component/Footer/Footer'
import SignUp from '../UI/Pages/Auth/SignUp/SignUp'
import SignIn from '../UI/Pages/Auth/SignIn/SignIn'
import SignInOTP from '../UI/Pages/Auth/SignIn/SignInOTP'
import Profile from '../UI/Pages/Common/Profile/Profile'
import Product from '../UI/Pages/Admin/Product/Product'
import DashBoard from '../UI/Pages/Admin/DashBoard/DashBoard'
import User from '../UI/Pages/Admin/User/User'
import Order from '../UI/Pages/Admin/Order/Order'
import AdminRevenue from '../UI/Pages/Admin/Revenue/AdminRevenue'
import AdminContact from '../UI/Pages/Admin/Contact/AdminContact'
import CommonProduct from '../UI/Pages/Common/Product/CommonProduct'
import ProductRouterWrapper from '../UI/Component/ProductRouterWrapper'
import ProtectedRoute from '../UI/Component/ProtectedRoute'
import { Provider } from 'react-redux'
import { store } from '../Redux/APP/Store'
import Cart from '../UI/Pages/User/Cart/Cart'
import ContactUs from '../UI/Pages/Common/ContactUs/ContactUs'
import CheckOutPage from '../UI/Pages/User/Cart/CheckOutPage'
import PaymentGatway from '../UI/Pages/User/PaymentGatway'
import Wishlist from '../UI/Pages/Common/Wishlist/Wishlist'
import AdminLayout from '../UI/Component/AdminLayout'

// Layout wrapper for general pages
const PageLayout = ({ children }) => {
    const location = useLocation();
    const isAdmin = location.pathname.startsWith('/admin');
    
    return (
        <>
            <Header />
            {children}
            {!isAdmin && <Footers />}
        </>
    );
}

export default function Router() {
    return (
        <Provider store={store}>
            <CookiesProvider defaultSetOptions={{ path: "/" }}>
                <BrowserRouter>
                    <PageLayout>
                        <Routes>
                            {/* Common */}
                            <Route path='/' Component={Home} />
                            <Route path='/profile' element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                            <Route path='/product/:type' element={<ProductRouterWrapper />} />
                            <Route path='/contact' Component={ContactUs} />
                            <Route path='/wishlist' element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />

                            {/* User */}
                            <Route path='/addToCart' Component={Cart} />
                            <Route path='/addToCart/checkOut' element={<ProtectedRoute><CheckOutPage /></ProtectedRoute>} />
                            <Route path='/paymentGatway' element={<ProtectedRoute><PaymentGatway /></ProtectedRoute>} />

                            {/* Auth */}
                            <Route path='/signin' Component={SignIn} />
                            <Route path='/signup' Component={SignUp} />
                            <Route path='/otp-login' Component={SignInOTP} />

                            {/* Admin */}
                            <Route path='/admin-dashboard' element={<ProtectedRoute adminOnly={true}><AdminLayout><DashBoard /></AdminLayout></ProtectedRoute>} />
                            <Route path='/admin-product' element={<ProtectedRoute adminOnly={true}><AdminLayout><Product /></AdminLayout></ProtectedRoute>} />
                            <Route path='/admin-users' element={<ProtectedRoute adminOnly={true}><AdminLayout><User /></AdminLayout></ProtectedRoute>} />
                            <Route path='/admin-orders' element={<ProtectedRoute adminOnly={true}><AdminLayout><Order /></AdminLayout></ProtectedRoute>} />
                            <Route path='/admin-revenue' element={<ProtectedRoute adminOnly={true}><AdminLayout><AdminRevenue /></AdminLayout></ProtectedRoute>} />
                            <Route path='/admin-contact' element={<ProtectedRoute adminOnly={true}><AdminLayout><AdminContact /></AdminLayout></ProtectedRoute>} />
                        </Routes>
                    </PageLayout>
                </BrowserRouter>
            </CookiesProvider>
        </Provider>
    )
}
