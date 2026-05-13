import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import RespDrSidebar from '../components/RespDrSidebar';
import RespDrNavbar from '../components/RespDrNavbar';
import { getFormationDetails, getProfile } from '../services/api';
import { exportFormationPDF } from '../utils/pdfGenerator';

const FormationDetailsDR = () => {
    const { id } = useParams();
    const [formation, setFormation] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [formationRes, userRes] = await Promise.all([
                    getFormationDetails(id),
                    getProfile()
                ]);
                setFormation(formationRes.data);
                setUser(userRes.data);
            } catch (error) {
                console.error("Erreur lors de la récupération des données", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleDownloadPDF = () => {
        exportFormationPDF(formation);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    const formatDuration = (start, end) => {
        if (!start || !end) return '';
        const startDate = new Date(start);
        const endDate = new Date(end);
        
        const diffTime = Math.abs(endDate - startDate);
        const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        
        if (totalDays < 30) {
            return `${totalDays} jour${totalDays > 1 ? 's' : ''}`;
        }
        
        const months = Math.floor(totalDays / 30);
        const remainingDays = totalDays % 30;
        
        if (remainingDays === 0) {
            return `${months} mois`;
        }
        
        return `${months} mois et ${remainingDays} jour${remainingDays > 1 ? 's' : ''}`;
    };

    const getStatusColor = (status) => {
        const s = status?.toLowerCase();
        if (s === 'en cours' || s === 'en_cours') return 'bg-blue-50 text-blue-900';
        if (s === 'planifiée') return 'bg-amber-50 text-amber-900';
        if (s === 'terminée') return 'bg-green-50 text-green-900';
        return 'bg-gray-50 text-gray-900';
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-[#faf8ff]">
                <RespDrSidebar />
                <main className="flex-1 ml-64">
                    <RespDrNavbar user={user} />
                    <div className="p-10 text-center">Chargement des détails...</div>
                </main>
            </div>
        );
    }

    if (!formation) {
        return (
            <div className="flex min-h-screen bg-[#faf8ff]">
                <RespDrSidebar />
                <main className="flex-1 ml-64">
                    <RespDrNavbar user={user} />
                    <div className="p-10 text-center text-red-600 font-bold">Formation non trouvée.</div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <RespDrSidebar />
            
            <main className="flex-1 ml-64">
                <RespDrNavbar user={user} />

                <div className="p-6 w-full">
                    {/* Header & Actions */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <nav className="flex items-center gap-2 text-slate-500 mb-2">
                                <Link to="/resp-dr/formations" className="text-sm font-semibold hover:text-[#005aa3]">Formations</Link>
                                <span className="material-symbols-outlined text-sm">chevron_right</span>
                                <span className="text-sm font-semibold text-[#005aa3] truncate max-w-[300px]">{formation.titre}</span>
                            </nav>
                            <h1 className="text-3xl font-extrabold text-[#005aa3]">Détails de la formation</h1>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link 
                                to={`/resp-dr/formations/${id}/absences`}
                                className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                            >
                                <span className="material-symbols-outlined">summarize</span>
                                Voir les absences
                            </Link>
                            <button 
                                onClick={handleDownloadPDF}
                                className="flex items-center gap-2 px-6 py-2.5 bg-[#005aa3] text-white rounded-lg font-semibold hover:bg-[#004a86] transition-colors shadow-md"
                            >
                                <span className="material-symbols-outlined">download</span>
                                Télécharger en PDF
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6">
                        {/* Section 1: Informations Générales */}
                        <div className="col-span-12 lg:col-span-8 space-y-6">
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-2xl font-bold text-[#005aa3]">Informations générales</h2>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(formation.etat_visuel)}`}>
                                        {formation.etat_visuel}
                                    </span>
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Titre de la formation</h3>
                                        <p className="text-lg font-bold text-slate-800">{formation.titre}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Description</h3>
                                        <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                            {formation.description || "Aucune description fournie."}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-1">Référence</h3>
                                            <span className="text-sm font-bold text-slate-700">ID {formation.id}</span>
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-1">Date début</h3>
                                            <div className="flex items-center gap-2 text-slate-700">
                                                <span className="material-symbols-outlined text-[#005aa3] text-lg">calendar_today</span>
                                                <span className="text-sm font-bold">{formatDate(formation.date_debut)}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-1">Date fin</h3>
                                            <div className="flex items-center gap-2 text-slate-700">
                                                <span className="material-symbols-outlined text-[#005aa3] text-lg">event_available</span>
                                                <span className="text-sm font-bold">{formatDate(formation.date_fin)}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-1">Thèmes</h3>
                                            <span className="text-sm font-bold text-slate-700">{formation.themes?.length || 0}</span>
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-1">Créée par</h3>
                                            <span className="text-sm font-bold text-slate-700">
                                                {formation.responsable_cdc?.utilisateur?.prenom} {formation.responsable_cdc?.utilisateur?.nom}
                                            </span>
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-1">Validée par</h3>
                                            <span className="text-sm font-bold text-slate-700">
                                                {formation.responsable_formation?.utilisateur?.prenom} {formation.responsable_formation?.utilisateur?.nom}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Thèmes de la formation */}
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                    <h2 className="text-xl font-bold text-[#005aa3]">Thèmes de la formation ({formation.themes?.length || 0})</h2>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {formation.themes?.map((theme) => (
                                        <div key={theme.id} className="p-6 hover:bg-slate-50 transition-colors group">
                                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-3">
                                                <Link 
                                                    to={`/resp-dr/formations/${id}/themes/${theme.id}`}
                                                    className="text-lg font-bold text-[#005aa3] hover:underline"
                                                >
                                                    {theme.titre}
                                                </Link>
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                                        <span className="material-symbols-outlined text-sm">schedule</span>
                                                        <span>{formatDate(theme.date_debut)} - {formatDate(theme.date_fin)}</span>
                                                    </div>
                                                    <span className={`px-2 py-0.5 rounded-lg text-xs font-bold uppercase ${getStatusColor(theme.etat_visuel)}`}>
                                                        {theme.etat_visuel}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-sm font-medium text-slate-600 mb-4 max-w-2xl">
                                                {theme.description || "Aucune description pour ce thème."}
                                            </p>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                                <div>
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Durée</p>
                                                    <span className="text-sm font-bold text-slate-700">{formatDuration(theme.date_debut, theme.date_fin)}</span>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Animateurs</p>
                                                    <span className="text-sm font-bold text-slate-700">{theme.animateurs_count}</span>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Participants</p>
                                                    <span className="text-sm font-bold text-slate-700">{theme.participants_count}</span>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Absences</p>
                                                    <span className="text-sm font-bold text-slate-700">
                                                        {theme.absences_count}
                                                    </span>
                                                </div>
                                                <div className="col-span-2">
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Centre de formation</p>
                                                    <span className="text-sm font-bold text-slate-700">{theme.centre_formation?.nom}</span>
                                                </div>
                                                <div className="col-span-2">
                                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Centre d'hébergement</p>
                                                    <span className="text-sm font-bold text-slate-700">{theme.centre_hebergement?.nom}</span>
                                                </div>
                                            </div>
                                            <div className="mt-4 flex justify-end">
                                                <Link 
                                                    to={`/resp-dr/formations/${id}/themes/${theme.id}`}
                                                    className="text-xs font-bold text-[#005aa3] rounded-full hover:bg-blue-50 px-3 py-1 flex items-center gap-1 transition-colors"
                                                >
                                                    Voir détails
                                                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Sidebar Column */}
                        <div className="col-span-12 lg:col-span-4 space-y-6">
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                <div className="p-4 border-b border-slate-100 bg-slate-50">
                                    <h2 className="text-sm font-bold text-[#005aa3] uppercase tracking-wider">
                                        Centre de Développement des Compétences
                                    </h2>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div>
                                        <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Nom & Ville</h3>
                                        <p className="text-sm font-bold text-slate-800">{formation.responsable_cdc?.cdc?.nom}</p>
                                        <p className="text-xs text-slate-500 mb-0.5">{formation.responsable_cdc?.cdc?.ville}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Domaine</h3>
                                        <p className="text-sm font-bold text-slate-800">{formation.responsable_cdc?.cdc?.domaine}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Cards */}
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { label: 'Durée', value: formatDuration(formation.date_debut, formation.date_fin), icon: 'schedule', color: 'text-blue-600', bg: 'bg-blue-50' },
                                    { label: 'Note', value: formation.note_moyenne, icon: 'star', color: 'text-amber-500', bg: 'bg-amber-50' },
                                    { label: 'Participants', value: formation.participants_count, icon: 'groups', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                                    { label: 'Animateurs', value: formation.animateurs_count, icon: 'record_voice_over', color: 'text-purple-600', bg: 'bg-purple-50' },
                                    { label: 'Absences', value: formation.absences_count, icon: 'person_off', color: 'text-red-600', bg: 'bg-red-50' },
                                    { label: 'Complétion', value: `${formation.taux_completion}%`, icon: 'task_alt', color: 'text-blue-700', bg: 'bg-blue-50' }
                                ].map((stat, idx) => (
                                    <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center justify-center text-center group">
                                        <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                            <span className="material-symbols-outlined text-2xl">{stat.icon}</span>
                                        </div>
                                        <span className="text-xl font-black text-slate-800 block mb-0.5">{stat.value}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FormationDetailsDR;
