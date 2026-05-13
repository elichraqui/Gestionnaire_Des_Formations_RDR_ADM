import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const LoginPage = () => {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Si déjà connecté, rediriger
    if (user) {
        if (user.role === 'admin') return <Navigate to="/admin/users" />;
        if (user.role === 'responsable_direction_regionale') return <Navigate to="/resp-dr/dashboard" />;
    }

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const loggedUser = await login(credentials);
            if (loggedUser.role === 'admin') navigate('/admin/users');
            else navigate('/resp-dr/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Identifiants incorrects');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#faf8ff] p-4 relative overflow-hidden">
            {/* Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#005aa3]/5 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-[#00874d]/5 rounded-full blur-3xl animate-pulse delay-1000"></div>

            <div className="w-full max-w-md relative animate-in fade-in zoom-in duration-500">
                <div className="bg-white rounded-[2rem] shadow-2xl shadow-slate-200/50 p-8 border border-slate-100">
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-[#005aa3] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#005aa3]/20 rotate-3 hover:rotate-0 transition-transform">
                            <span className="material-symbols-outlined text-white text-4xl">domain_verification</span>
                        </div>
                        <h1 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Bienvenue</h1>
                        <p className="text-slate-500 font-medium">Gestionnaire des Formations - Connectez-vous à votre portail</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3 animate-in shake duration-300">
                            <span className="material-symbols-outlined">error</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Email professionnel</label>
                            <div className="relative group">
                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#005aa3] transition-colors">
                                    mail
                                </span>
                                <input 
                                    type="email"
                                    name="email"
                                    required
                                    value={credentials.email}
                                    onChange={handleChange}
                                    placeholder="exemple@ofppt.ma"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-[#005aa3]/10 focus:border-[#005aa3] transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Mot de passe</label>
                            <div className="relative group">
                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#005aa3] transition-colors">
                                    lock
                                </span>
                                <input 
                                    type="password"
                                    name="password"
                                    required
                                    value={credentials.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-[#005aa3]/10 focus:border-[#005aa3] transition-all outline-none"
                                />
                            </div>
                        </div>

                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#005aa3] text-white py-4 rounded-2xl font-black shadow-xl shadow-[#005aa3]/20 hover:shadow-2xl hover:translate-y-[-2px] active:translate-y-[0px] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:translate-y-0"
                        >
                            {loading ? (
                                <span className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></span>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined">login</span>
                                    SE CONNECTER
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-50 text-center">
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Plateforme Interne OFPPT</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
