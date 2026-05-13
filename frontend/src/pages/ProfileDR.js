import React, { useState, useEffect } from 'react';
import RespDrSidebar from '../components/RespDrSidebar';
import RespDrNavbar from '../components/RespDrNavbar';
import { getProfile, changePassword } from '../services/api';

const ProfileDR = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await getProfile();
                setUser(response.data);
            } catch (error) {
                console.error("Erreur lors de la récupération du profil", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        setSubmitting(true);

        try {
            const response = await changePassword(passwordData);
            setMessage({ type: 'success', text: response.data.message });
            setPasswordData({
                current_password: '',
                new_password: '',
                new_password_confirmation: ''
            });
        } catch (error) {
            const errorMsg = error.response?.data?.message || "Une erreur est survenue lors de la modification du mot de passe.";
            setMessage({ type: 'error', text: errorMsg });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-slate-50">
                <RespDrSidebar />
                <div className="flex-1 ml-64">
                    <RespDrNavbar />
                    <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#005aa3]"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            <RespDrSidebar activeItem="parametres" />
            <div className="flex-1 ml-64">
                <RespDrNavbar user={user} />
                
                <main className="p-8 flex justify-center overflow-y-auto">
                    <div className="w-full max-w-[700px] bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
                        {/* Card Header */}
                        <div className="p-8 border-b border-slate-100">
                            <h1 className="text-2xl font-extrabold text-[#005aa3] mb-1">Mon Profil</h1>
                            <p className="text-slate-500 text-sm">Gérez vos informations et votre sécurité.</p>
                        </div>

                        {/* Form Content */}
                        <div className="p-8 space-y-8">
                            {/* Section 1: Informations Personnel */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-900 tracking-wider mb-6 uppercase">Informations personnelles</h3>
                                <div className="grid gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nom et Prénom</label>
                                        <div className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-sm font-medium">
                                            {user?.nom} {user?.prenom}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Matricule</label>
                                            <div className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-sm font-medium">
                                                {user?.matricule}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Email</label>
                                            <div className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-sm font-medium">
                                                {user?.email}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <hr className="border-slate-100" />

                            {/* Section 2: Sécurité */}
                            <section>
                                <h3 className="text-sm font-bold text-slate-900 tracking-wider mb-6 uppercase">Sécurité</h3>
                                
                                {message.text && (
                                    <div className={`mb-6 p-4 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-top-1 ${
                                        message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                                    }`}>
                                        {message.text}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide" htmlFor="current_password">Ancien mot de passe</label>
                                        <div className="relative">
                                            <input 
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#005aa3]/20 focus:border-[#005aa3] transition-all outline-none" 
                                                id="current_password"
                                                name="current_password"
                                                type={showPasswords.current ? "text" : "password"}
                                                placeholder="••••••••"
                                                value={passwordData.current_password}
                                                onChange={handleChange}
                                                required
                                            />
                                            <button 
                                                type="button"
                                                onClick={() => togglePasswordVisibility('current')}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#005aa3] transition-colors"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">
                                                    {showPasswords.current ? "visibility_off" : "visibility"}
                                                </span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide" htmlFor="new_password">Nouveau mot de passe</label>
                                            <div className="relative">
                                                <input 
                                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#005aa3]/20 focus:border-[#005aa3] transition-all outline-none" 
                                                    id="new_password"
                                                    name="new_password"
                                                    type={showPasswords.new ? "text" : "password"}
                                                    placeholder="••••••••"
                                                    value={passwordData.new_password}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => togglePasswordVisibility('new')}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#005aa3] transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">
                                                        {showPasswords.new ? "visibility_off" : "visibility"}
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide" htmlFor="new_password_confirmation">Confirmer le mot de passe</label>
                                            <div className="relative">
                                                <input 
                                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#005aa3]/20 focus:border-[#005aa3] transition-all outline-none" 
                                                    id="new_password_confirmation"
                                                    name="new_password_confirmation"
                                                    type={showPasswords.confirm ? "text" : "password"}
                                                    placeholder="••••••••"
                                                    value={passwordData.new_password_confirmation}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => togglePasswordVisibility('confirm')}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#005aa3] transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">
                                                        {showPasswords.confirm ? "visibility_off" : "visibility"}
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions Row within the form container but styled like the footer */}
                                    <div className="pt-8 flex justify-end gap-4">
                                        <button 
                                            type="button"
                                            onClick={() => setPasswordData({ current_password: '', new_password: '', new_password_confirmation: '' })}
                                            className="px-6 py-2.5 text-sm font-bold text-slate-400 hover:text-slate-700 transition-colors"
                                        >
                                            Annuler
                                        </button>
                                        <button 
                                            type="submit"
                                            disabled={submitting}
                                            className="px-6 py-2.5 bg-[#00874d] hover:bg-opacity-90 disabled:opacity-50 text-white rounded-lg flex items-center gap-2 text-sm font-bold shadow-lg shadow-green-900/10 transition-all active:scale-95"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">
                                                {submitting ? "sync" : "lock"}
                                            </span>
                                            {submitting ? "Modification..." : "Modifier le mot de passe"}
                                        </button>
                                    </div>
                                </form>
                            </section>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default ProfileDR;
