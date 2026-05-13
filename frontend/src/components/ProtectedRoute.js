import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#faf8ff]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#005aa3]"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Rediriger vers la page d'accueil de l'utilisateur s'il n'a pas le bon rôle
        if (user.role === 'admin') return <Navigate to="/admin/users" replace />;
        if (user.role === 'responsable_direction_regionale') return <Navigate to="/resp-dr/dashboard" replace />;
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
