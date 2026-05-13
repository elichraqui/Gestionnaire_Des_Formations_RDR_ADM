import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const RespDrSidebar = () => {
    const location = useLocation();
    const { logout } = useAuth();
    const navigate = useNavigate();
    
    const isActive = (path) => {
        if (path === '/resp-dr/formations') {
            return location.pathname.startsWith('/resp-dr/formations') || location.pathname === '/resp-dr/formations';
        }
        return location.pathname === path;
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <aside className="fixed inset-y-0 left-0 w-64 bg-[#005aa3] text-white flex flex-col shadow-xl z-50">
            <div className="p-8 flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                    <span className="material-symbols-outlined text-white text-3xl">school</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight">Portail RDR</h1>
            </div>
            <nav className="flex-1 px-6 space-y-2 mt-4">
                <Link 
                    to="/resp-dr/dashboard" 
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/resp-dr/dashboard') ? 'bg-white/20 text-white shadow-sm' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}
                >
                    <span className="material-symbols-outlined">dashboard</span>
                    <span className="font-medium">Tableau de Bord</span>
                </Link>
                <Link 
                    to="/resp-dr/formations" 
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/resp-dr/formations') ? 'bg-white/20 text-white shadow-sm' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}
                >
                    <span className="material-symbols-outlined">school</span>
                    <span className="font-medium">Formations</span>
                </Link>
                <Link 
                    to="/resp-dr/profile" 
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/resp-dr/profile') ? 'bg-white/20 text-white shadow-sm' : 'hover:bg-white/10 text-white/80 hover:text-white'}`}
                >
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                    <span className="font-medium">Mon Profil</span>
                </Link>
            </nav>
            <div className="p-6 border-t border-white/10">
                <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                >
                    <span className="material-symbols-outlined">logout</span>
                    <span className="font-medium">Déconnexion</span>
                </button>
            </div>
        </aside>
    );
};

export default RespDrSidebar;
