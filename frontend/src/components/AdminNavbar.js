import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const AdminNavbar = ({ user, title }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const initials = user ? `${user.nom?.[0] || ''}${user.prenom?.[0] || ''}`.toUpperCase() : 'AD';

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header
            className="fixed top-0 right-0 w-[calc(100%-16rem)] z-40 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6">
            <div className="flex items-center flex-1">
                <h1 className="text-xl font-black text-slate-800">{title}</h1>
            </div>
            
            <div className="flex items-center gap-4">
                <button 
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-red-500 transition-all"
                    title="Déconnexion"
                >
                    <span className="material-symbols-outlined">logout</span>
                </button>
                <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-slate-800 leading-none">
                            {user ? `${user.nom} ${user.prenom}` : 'Administrateur'}
                        </p>
                        <p className="text-xs text-[#005aa3] font-bold mt-1">Administrateur</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#005aa3]/10 border-2 border-[#005aa3]/20 flex items-center justify-center text-[#005aa3] font-bold">
                        {initials}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default AdminNavbar;
