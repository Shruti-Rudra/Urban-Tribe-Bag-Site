import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCookies } from 'react-cookie';
import { jwtDecode } from 'jwt-decode';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const [cookies] = useCookies(['token']);
    const token = cookies.token;
    const location = useLocation();

    if (!token) {
        console.warn('ProtectedRoute: No token found, redirecting to signin');
        return <Navigate to="/signin" replace state={{ from: location }} />;
    }

    try {
        const decoded = jwtDecode(token);
        
        // Check if token is expired
        const currentTime = Date.now() / 1000;
        if (decoded.exp && decoded.exp < currentTime) {
            console.warn('ProtectedRoute: Token expired');
            return <Navigate to="/signin" replace />;
        }

        // If it's an admin-only route, check userType
        if (adminOnly && decoded.userType !== 'admin') {
            console.error('ProtectedRoute: Admin access required, but user is:', decoded.userType);
            return <Navigate to="/" replace />;
        }

        return children;
    } catch (error) {
        console.error('ProtectedRoute: Token decoding failed', error);
        return <Navigate to="/signin" replace />;
    }
};

export default ProtectedRoute;
