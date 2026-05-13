import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const RespDrNavbar = ({ user }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    // Calcul des initiales
    const initials = user ? `${user.nom?.[0] || ''}${user.prenom?.[0] || ''}`.toUpperCase() : '??';

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <header
            className="sticky top-0 h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-40">
            {/* Title instead of search */}
            <div className="flex-1">
                <h1 className="text-xl font-extrabold text-[#005aa3] tracking-tight leading-tight">
                    Portail de gestion régionale des formations
                </h1>
                {user?.responsable_dr?.direction_regionale?.region && (
                    <p className="text-sm font-bold text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">location_on</span>
                        Région : <span className="text-[#005aa3]">{user.responsable_dr.direction_regionale.region}</span>
                    </p>
                )}
            </div>
            
            <div className="flex items-center gap-6">
                <button
                    onClick={handleLogout}
                    className="relative flex justify-center items-center p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    title="Déconnexion"
                >
                    <span className="material-symbols-outlined">logout</span>
                </button>
                <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
                    <div className="text-right">
                        <p className="text-sm font-bold text-slate-800 leading-none">
                            {user ? `${user.prenom} ${user.nom}` : 'Chargement...'}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Responsable DR</p>
                    </div>
                    <div className="size-10 rounded-full bg-[#005aa3] border-2 border-[#005aa3]/20 flex items-center justify-center text-white font-bold">
                        {initials}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default RespDrNavbar;
