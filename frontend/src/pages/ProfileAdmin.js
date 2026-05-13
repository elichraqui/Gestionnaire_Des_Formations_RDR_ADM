import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import AdminNavbar from '../components/AdminNavbar';
import { getAdminProfile, changeAdminPassword } from '../services/api';

const ProfileAdmin = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        password: '',
        password_confirmation: ''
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
                const response = await getAdminProfile();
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
            const response = await changeAdminPassword(passwordData);
            setMessage({ type: 'success', text: response.data.message });
            setPasswordData({
                current_password: '',
                password: '',
                password_confirmation: ''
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
            <div className="flex min-h-screen bg-[#faf8ff]">
                <AdminSidebar />
                <div className="flex-1 ml-64">
                    <AdminNavbar user={user} title="Mon Profil" />
                    <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#005aa3]"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <AdminSidebar activeItem="parametres" />
            <div className="flex-1 ml-64">
                <AdminNavbar user={user} title="Mon Profil" />
                
                <main className="pt-24 pb-12 px-8 flex justify-center overflow-y-auto animate-in fade-in duration-500">
                    <div className="w-full max-w-[800px] bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                        {/* Card Header */}
                        <div className="p-8 border-b border-slate-50 bg-slate-50/50">
                            <h2 className="text-2xl font-black text-[#005aa3] mb-1">Informations du compte</h2>
                            <p className="text-slate-500 font-medium">Gérez vos informations personnelles et la sécurité de votre compte administrateur.</p>
                        </div>

                        {/* Form Content */}
                        <div className="p-8 space-y-10">
                            {/* Section 1: Informations Personnel */}
                            <section>
                                <div className="flex items-center gap-3 text-[#005aa3] mb-6">
                                    <span className="material-symbols-outlined">person</span>
                                    <h3 className="font-bold text-lg uppercase tracking-wider text-sm">Informations personnelles</h3>
                                </div>
                                <div className="grid gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom et Prénom</label>
                                        <div className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-bold">
                                            {user?.nom} {user?.prenom}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Matricule</label>
                                            <div className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-bold">
                                                {user?.matricule}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Professionnel</label>
                                            <div className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-bold">
                                                {user?.email}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <hr className="border-slate-100" />

                            {/* Section 2: Sécurité */}
                            <section>
                                <div className="flex items-center gap-3 text-[#005aa3] mb-6">
                                    <span className="material-symbols-outlined">lock</span>
                                    <h3 className="font-bold text-lg uppercase tracking-wider text-sm">Sécurité & Mot de passe</h3>
                                </div>
                                
                                {message.text && (
                                    <div className={`mb-6 p-4 rounded-2xl text-sm font-bold animate-in fade-in slide-in-from-top-1 flex items-center gap-3 ${
                                        message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                                    }`}>
                                        <span className="material-symbols-outlined">
                                            {message.type === 'success' ? 'check_circle' : 'error'}
                                        </span>
                                        {message.text}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="current_password">Ancien mot de passe</label>
                                        <div className="relative group">
                                            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#005aa3] transition-colors">
                                                lock_open
                                            </span>
                                            <input 
                                                className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-4 focus:ring-[#005aa3]/10 focus:border-[#005aa3] transition-all outline-none" 
                                                id="current_password"
                                                name="current_password"
                                                type={showPasswords.current ? "text" : "password"}
                                                placeholder="Saisissez votre mot de passe actuel"
                                                value={passwordData.current_password}
                                                onChange={handleChange}
                                                required
                                            />
                                            <button 
                                                type="button"
                                                onClick={() => togglePasswordVisibility('current')}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-400 hover:text-[#005aa3] hover:bg-white rounded-lg transition-all"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">
                                                    {showPasswords.current ? "visibility_off" : "visibility"}
                                                </span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="password">Nouveau mot de passe</label>
                                            <div className="relative group">
                                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#005aa3] transition-colors">
                                                    key
                                                </span>
                                                <input 
                                                    className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-4 focus:ring-[#005aa3]/10 focus:border-[#005aa3] transition-all outline-none" 
                                                    id="password"
                                                    name="password"
                                                    type={showPasswords.new ? "text" : "password"}
                                                    placeholder="Nouveau mot de passe"
                                                    value={passwordData.password}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => togglePasswordVisibility('new')}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-400 hover:text-[#005aa3] hover:bg-white rounded-lg transition-all"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">
                                                        {showPasswords.new ? "visibility_off" : "visibility"}
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1" htmlFor="password_confirmation">Confirmer le mot de passe</label>
                                            <div className="relative group">
                                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#005aa3] transition-colors">
                                                    key
                                                </span>
                                                <input 
                                                    className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-4 focus:ring-[#005aa3]/10 focus:border-[#005aa3] transition-all outline-none" 
                                                    id="password_confirmation"
                                                    name="password_confirmation"
                                                    type={showPasswords.confirm ? "text" : "password"}
                                                    placeholder="Confirmer"
                                                    value={passwordData.password_confirmation}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => togglePasswordVisibility('confirm')}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-400 hover:text-[#005aa3] hover:bg-white rounded-lg transition-all"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">
                                                        {showPasswords.confirm ? "visibility_off" : "visibility"}
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 flex justify-end gap-4">
                                        <button 
                                            type="button"
                                            onClick={() => setPasswordData({ current_password: '', password: '', password_confirmation: '' })}
                                            className="px-8 py-3 bg-white text-slate-600 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                                        >
                                            Annuler
                                        </button>
                                        <button 
                                            type="submit"
                                            disabled={submitting}
                                            className="px-8 py-3 bg-[#005aa3] text-white rounded-xl font-bold shadow-lg shadow-[#005aa3]/20 hover:opacity-90 disabled:opacity-50 transition-all active:scale-95 flex items-center gap-2"
                                        >
                                            {submitting ? (
                                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                            ) : (
                                                <span className="material-symbols-outlined">save</span>
                                            )}
                                            {submitting ? "Mise à jour..." : "Mettre à jour le mot de passe"}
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

export default ProfileAdmin;
