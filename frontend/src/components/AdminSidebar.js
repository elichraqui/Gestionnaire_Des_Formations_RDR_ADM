import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const AdminSidebar = () => {
    const location = useLocation();
    const { logout } = useAuth();
    const navigate = useNavigate();
    
    const isActive = (path) => {
        return location.pathname === path;
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <aside className="h-screen w-64 fixed left-0 top-0 bg-[#005aa3] shadow-sm z-50 flex flex-col p-6 space-y-1">
            <div className="mb-8 px-4 py-2">
                <h1 className="text-xl font-bold text-white">Portail Admin</h1>
                <p className="text-xs text-white opacity-80">Gestion des utilisateurs</p>
            </div>
            <nav className="flex-1 space-y-1">
                <Link 
                    to="/admin/users" 
                    className={`flex items-center gap-3 px-6 py-3 rounded-lg text-sm font-semibold transition-all ${isActive('/admin/users') ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                >
                    <span className="material-symbols-outlined">group</span>
                    Utilisateurs
                </Link>
                <Link 
                    to="/admin/profile" 
                    className={`flex items-center gap-3 px-6 py-3 rounded-lg text-sm font-semibold transition-all ${isActive('/admin/profile') ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                >
                    <span className="material-symbols-outlined">account_circle</span>
                    Mon Profil
                </Link>
            </nav>
            <button 
                onClick={handleLogout}
                className="flex items-center gap-6 px-4 py-3 text-white/80 hover:bg-white/10 hover:text-white rounded-lg text-sm font-semibold transition-all mt-auto border-t border-white/10 pt-4"
            >
                <span className="material-symbols-outlined">logout</span>
                Déconnexion
            </button>
        </aside>
    );
};

export default AdminSidebar;
