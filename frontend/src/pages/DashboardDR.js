import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RespDrSidebar from '../components/RespDrSidebar';
import RespDrNavbar from '../components/RespDrNavbar';
import { getDashboardData, getProfile } from '../services/api';

const DashboardDR = () => {
    const [data, setData] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [dashboardRes, profileRes] = await Promise.all([
                    getDashboardData(),
                    getProfile()
                ]);
                setData(dashboardRes.data);
                setUser(profileRes.data);
            } catch (error) {
                console.error("Erreur lors de la récupération des données du tableau de bord", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-screen bg-[#faf8ff]">
                <RespDrSidebar />
                <main className="flex-1 ml-64">
                    <RespDrNavbar user={user} />
                    <div className="p-8 flex items-center justify-center h-[calc(100vh-80px)]">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-4 border-[#005aa3] border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-slate-500 font-bold">Chargement des statistiques...</p>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    const { stats, chart, formateurs, analytics, upcoming } = data || {};

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <RespDrSidebar />
            
            <main className="flex-1 ml-64">
                <RespDrNavbar user={user} />

                <div className="p-6 space-y-8 animate-in fade-in duration-500">

                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Total Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between group hover:shadow-md transition-all border-b-4 border-b-[#005aa3]">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-slate-400 font-medium uppercase text-xs tracking-widest">Total Formations</span>
                                <div className="flex itmes-center p-2 bg-[#005aa3]/10 rounded-xl text-[#005aa3] group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined">history_edu</span>
                                </div>
                            </div>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-800">{stats?.total || 0}</h3>
                                <span className="text-xs text-slate-400 font-bold bg-slate-50 px-2 py-1 rounded-lg">Cette année</span>
                            </div>
                        </div>

                        {/* En Cours Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between group hover:shadow-md transition-all border-b-4 border-b-orange-400">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-slate-400 font-medium uppercase text-xs tracking-widest">En cours</span>
                                <div className="flex itmes-center p-2 bg-orange-50 rounded-xl text-orange-500 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined">pending</span>
                                </div>
                            </div>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-800">{stats?.en_cours || 0}</h3>
                            </div>
                        </div>

                        {/* Terminées Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between group hover:shadow-md transition-all border-b-4 border-b-emerald-500">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-slate-400 font-medium uppercase text-xs tracking-widest">Terminées</span>
                                <div className="flex itmes-center p-2 bg-emerald-50 rounded-xl text-emerald-600 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined">verified</span>
                                </div>
                            </div>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-emerald-600">{stats?.terminees || 0}</h3>
                                <span className="text-xs text-slate-400 font-bold bg-slate-50 px-2 py-1 rounded-lg">Cette année</span>
                            </div>
                        </div>

                        {/* Planifiées Card */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between group hover:shadow-md transition-all border-b-4 border-b-slate-400">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-slate-400 font-medium uppercase text-xs tracking-widest">Planifiées</span>
                                <div className="flex itmes-center p-2 bg-slate-50 rounded-xl text-slate-500 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined">calendar_month</span>
                                </div>
                            </div>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-slate-800">{stats?.planifiees || 0}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Charts & Secondary Stats */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Monthly Chart */}
                        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center justify-between mb-10">
                                <h3 className="text-lg font-bold text-slate-800">Nombre de formations par mois</h3>
                                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                                    <span className="text-xs font-bold text-slate-500">6 derniers mois</span>
                                </div>
                            </div>
                            <div className="h-64 flex items-end justify-between px-4 pb-2 border-b-2 border-slate-100 relative">
                                {chart?.map((item, idx) => {
                                    // Logic to determine height percentage relative to max value
                                    const maxVal = Math.max(...chart.map(c => c.value), 1);
                                    const heightPercent = (item.value / maxVal) * 100;
                                    
                                    return (
                                        <div key={idx} className="flex flex-col items-center gap-3 w-full group">
                                            <div className="relative w-12 flex flex-col justify-end h-56">
                                                {/* Tooltip on hover */}
                                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                    {item.value} formations
                                                </div>
                                                <div 
                                                    className={`w-full rounded-t-lg transition-all duration-700 ease-out cursor-pointer ${idx === 4 ? 'bg-[#005aa3]' : 'bg-[#005aa3]/20 hover:bg-[#005aa3]/40'}`}
                                                    style={{ height: `${Math.max(heightPercent, 5)}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-[10px] font-black text-slate-400 tracking-tighter uppercase">{item.name}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Side Stats */}
                        <div className="space-y-6">
                            {/* Formateurs Stats */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                <h3 className="text-md font-bold mb-4 text-[#005aa3] flex items-center gap-2">
                                    <span className="material-symbols-outlined text-lg">group</span>
                                    Formateurs
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex items-center p-4 border border-slate-50 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                        <p className="flex-1 text-xs font-bold text-slate-500 uppercase tracking-wider">Animateurs</p>
                                        <p className="font-black text-xl text-slate-800">{formateurs?.animateurs || 0}</p>
                                    </div>
                                    <div className="flex items-center p-4 border border-slate-50 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                        <p className="flex-1 text-xs font-bold text-slate-500 uppercase tracking-wider">Participants</p>
                                        <p className="font-black text-xl text-slate-800">{formateurs?.participants || 0}</p>
                                    </div>
                                </div>
                                <h3 className="text-md font-bold mt-6 mb-4 text-[#005aa3] flex items-center gap-2">
                                    <span className="material-symbols-outlined text-lg">analytics</span>
                                    Analytiques
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-2">
                                        <span className="text-sm font-bold text-slate-600">Absences de l'année</span>
                                        <span className="text-lg font-black text-red-500">{analytics?.absences || 0}</span>
                                    </div>
                                    <div className="flex items-center justify-between p-2">
                                        <span className="text-sm font-bold text-slate-600">Taux de Satisfaction</span>
                                        <div className="flex flex-col items-end">
                                            <span className="text-lg font-black text-slate-800">{analytics?.satisfaction || 0}/5</span>
                                            <div className="flex gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <span key={i} className={`material-symbols-outlined text-[12px] ${i < Math.floor(analytics?.satisfaction || 0) ? 'text-yellow-400' : 'text-slate-200'}`} style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Table */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                            <div>
                                <h4 className="text-lg font-bold text-slate-800">Formations en cours et à venir</h4>
                                <p className="text-xs text-slate-500 font-medium">Les sessions les plus proches chronologiquement</p>
                            </div>
                            <Link to="/resp-dr/formations" className="px-4 py-2 text-[#005aa3] text-sm font-bold hover:bg-[#005aa3]/5 rounded-xl transition-all">
                                Voir tout
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Formation</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">CDC Porteur</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Début</th>
                                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Statut</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {upcoming?.length > 0 ? upcoming.map((f) => (
                                        <tr key={f.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-8 py-5">
                                                <p className="font-bold text-slate-800 text-sm group-hover:text-[#005aa3] transition-colors">{f.titre}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase">ID: {f.id}</p>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-2">
                                                    <div className="size-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                        <span className="material-symbols-outlined text-sm">home_work</span>
                                                    </div>
                                                    <span className="text-sm font-semibold text-slate-600">{f.cdc}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className="text-sm font-bold text-slate-700">{f.date_debut}</span>
                                            </td>
                                            <td className="px-8 py-5 text-center">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${
                                                    f.status === 'En cours' 
                                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                                    : 'bg-blue-50 text-[#005aa3] border border-blue-100'
                                                }`}>
                                                    {f.status}
                                                </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="px-8 py-10 text-center text-slate-400 font-bold italic">
                                                Aucune formation à venir pour le moment.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DashboardDR;
