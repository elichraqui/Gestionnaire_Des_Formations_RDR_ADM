import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import RespDrSidebar from '../components/RespDrSidebar';
import RespDrNavbar from '../components/RespDrNavbar';
import { getThemeDetails, getProfile } from '../services/api';

const ThemeDetailsDR = () => {
    const { formationId, themeId } = useParams();
    const [theme, setTheme] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('animateurs'); // 'animateurs' or 'participants'
    const [searchTerm, setSearchTerm] = useState('');
    const [currentReviewIndex, setCurrentReviewIndex] = useState(0);

    useEffect(() => {
        const fetchThemeData = async () => {
            try {
                const [themeRes, userRes] = await Promise.all([
                    getThemeDetails(formationId, themeId),
                    getProfile()
                ]);
                setTheme(themeRes.data);
                setUser(userRes.data);
                setLoading(false);
            } catch (error) {
                console.error("Erreur lors de la récupération des détails du thème:", error);
                setLoading(false);
            }
        };
        fetchThemeData();
    }, [formationId, themeId]);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-slate-50">
                <RespDrSidebar />
                <div className="flex-1 ml-64">
                    <RespDrNavbar user={user} />
                    <div className="flex items-center justify-center h-[calc(100vh-80px)]">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#005aa3]"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!theme) {
        return (
            <div className="flex min-h-screen bg-slate-50">
                <RespDrSidebar />
                <div className="flex-1 ml-64">
                    <RespDrNavbar user={user} />
                    <div className="p-8 text-center">Thème non trouvé.</div>
                </div>
            </div>
        );
    }

    const currentList = activeTab === 'animateurs' ? theme.animations : theme.participations;
    const filteredList = currentList?.filter(item => {
        const user = item.formateur?.utilisateur;
        const search = searchTerm.toLowerCase();
        return (
            user?.nom?.toLowerCase().includes(search) ||
            user?.prenom?.toLowerCase().includes(search) ||
            user?.matricule?.toLowerCase().includes(search) ||
            item.formateur?.etablissement?.nom?.toLowerCase().includes(search)
        );
    });

    return (
        <div className="flex min-h-screen bg-[#faf8ff] font-display">
            <RespDrSidebar />
            
            <main className="flex-1 ml-64">
                <RespDrNavbar user={user} />

                <div className="p-[24px] flex flex-col gap-[24px] max-w-[1280px] mx-auto w-full">
                    {/* Breadcrumb & Header */}
                    <div className="flex flex-col gap-[8px]">
                        <nav className="flex items-center gap-[8px] text-sm text-[#444651]">
                            <Link className="hover:text-[#005aa3] transition-colors" to="/resp-dr/formations">Formations</Link>
                            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                            <Link className="hover:text-[#005aa3] transition-colors" to={`/resp-dr/formations/${formationId}`}>
                                {theme.formation?.titre}
                            </Link>
                            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                            <span className="text-[#1a1b21]">{theme.titre}</span>
                        </nav>
                        
                        <div className="flex items-center justify-between mt-[8px]">
                            <h1 className="font-extrabold text-[32px] text-[#005aa3]">Détails du thème</h1>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-[24px]">
                        {/* Left Column */}
                        <div className="col-span-8 flex flex-col gap-[24px]">
                            {/* General Info Card */}
                            <section className="bg-white rounded-xl shadow-sm border border-[#e9e7ef] overflow-hidden">
                                <div className="p-[24px] border-b border-[#eeedf4]">
                                    <h2 className="font-semibold text-[20px] text-[#005aa3] flex items-center gap-[12px]">
                                        <span className="material-symbols-outlined">info</span>
                                        Informations générales
                                    </h2>
                                </div>
                                <div className="p-[24px] grid grid-cols-2 gap-[24px]">
                                    <div className="col-span-2">
                                        <p className="text-sm text-[#444651] uppercase tracking-wider mb-[4px]">Titre du thème</p>
                                        <p className="text-[18px] font-semibold text-[#005aa3]">{theme.titre}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <p className="text-sm text-[#444651] uppercase tracking-wider mb-[4px]">Description</p>
                                        <p className="text-[16px] text-[#555f70] leading-relaxed">
                                            {theme.description || "Aucune description disponible pour ce thème."}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#444651] uppercase tracking-wider mb-[4px]">Date de début</p>
                                        <div className="flex items-center gap-[12px]">
                                            <span className="material-symbols-outlined text-slate-400">calendar_today</span>
                                            <span className="text-[14px] font-medium">{formatDate(theme.date_debut)}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#444651] uppercase tracking-wider mb-[4px]">Date de fin</p>
                                        <div className="flex items-center gap-[12px]">
                                            <span className="material-symbols-outlined text-slate-400">event</span>
                                            <span className="text-[16px] font-medium">{formatDate(theme.date_fin)}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#444651] uppercase tracking-wider mb-[4px]">Animateurs</p>
                                        <div className="flex items-center gap-[12px]">
                                            <span className="material-symbols-outlined text-slate-400">school</span>
                                            <span className="text-[16px] font-medium">{theme.animateurs_count}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#444651] uppercase tracking-wider mb-[4px]">Participants</p>
                                        <div className="flex items-center gap-[12px]">
                                            <span className="material-symbols-outlined text-slate-400">groups</span>
                                            <span className="text-[16px] font-medium">{theme.participants_count}</span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Feedback Carousel */}
                            <section className="bg-white rounded-xl shadow-sm border border-[#e3e1e9] p-[24px] flex flex-col gap-[16px]">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-medium text-[#444651] uppercase tracking-wider">Avis des participants</h3>
                                    {theme.evaluations?.length > 1 && (
                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => setCurrentReviewIndex(prev => (prev > 0 ? prev - 1 : theme.evaluations.length - 1))}
                                                className="size-[20px] hover:bg-[#eeedf4] rounded-full transition-colors text-[#555f70]"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                                            </button>
                                            <span className="text-[14px] font-bold text-[#555f70] self-center">
                                                {currentReviewIndex + 1}/{theme.evaluations.length}
                                            </span>
                                            <button 
                                                onClick={() => setCurrentReviewIndex(prev => (prev < theme.evaluations.length - 1 ? prev + 1 : 0))}
                                                className="size-[20px] hover:bg-[#eeedf4] rounded-full transition-colors text-[#555f70]"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {theme.evaluations && theme.evaluations.length > 0 ? (
                                    <>
                                        <div className="flex gap-1 text-[#f39461]">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i} className={`material-symbols-outlined text-[18px]`}
                                                    style={{ fontVariationSettings: i < theme.evaluations[currentReviewIndex].note ? "'FILL' 1" : "'FILL' 0" }}>
                                                    star
                                                </span>
                                            ))}
                                        </div>
                                        <p className="italic text-sm text-[#555f70] line-clamp-3 min-h-[40px]">
                                            "{theme.evaluations[currentReviewIndex].commentaire}"
                                        </p>
                                        <div className="flex items-center gap-[12px]">
                                            <div className="w-6 h-6 rounded-full bg-[#eeedf4] text-[#555f70] flex items-center justify-center text-[10px] font-bold">
                                                {theme.evaluations[currentReviewIndex].formateur?.utilisateur?.prenom?.charAt(0)}
                                                {theme.evaluations[currentReviewIndex].formateur?.utilisateur?.nom?.charAt(0)}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[12px] font-bold">
                                                    {theme.evaluations[currentReviewIndex].formateur?.utilisateur?.prenom} {theme.evaluations[currentReviewIndex].formateur?.utilisateur?.nom}
                                                </span>
                                                <span className="text-[10px] text-[#555f70]">Participant</span>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-sm text-slate-400 italic">Aucun avis reçu pour le moment.</p>
                                )}
                            </section>
                        </div>

                        {/* Right Column */}
                        <div className="col-span-4 flex flex-col gap-[24px]">
                            {/* Logistics Card */}
                            <section className="bg-white rounded-xl shadow-sm border border-[#e9e7ef] overflow-hidden">
                                <div className="p-[24px] border-b border-[#eeedf4]">
                                    <h2 className="font-medium text-[20px] text-[#1a1b21] flex items-center gap-[12px]">
                                        <span className="material-symbols-outlined text-[#005aa3]">location_on</span>
                                        Logistique & Localisation
                                    </h2>
                                </div>
                                <div className="p-[24px] flex flex-col gap-[24px]">
                                    <div className="flex items-start gap-[16px]">
                                        <div className="w-10 h-10 rounded-lg bg-[#eeedf4] flex items-center justify-center flex-shrink-0">
                                            <span className="material-symbols-outlined text-[#005aa3]">meeting_room</span>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Centre de formation</p>
                                            <p className="text-sm font-bold text-slate-800">{theme.centre_formation?.nom}</p>
                                            <p className="text-xs text-slate-500">{theme.centre_formation?.adresse}, {theme.centre_formation?.ville}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-[16px]">
                                        <div className="w-10 h-10 rounded-lg bg-[#eeedf4] flex items-center justify-center flex-shrink-0">
                                            <span className="material-symbols-outlined text-[#005aa3]">hotel</span>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Centre d’hébergement</p>
                                            <p className="text-sm font-bold text-slate-800">{theme.centre_hebergement?.nom}</p>
                                            <p className="text-xs text-slate-500">{theme.centre_hebergement?.adresse}, {theme.centre_hebergement?.ville}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Indicators Card */}
                            <section className="bg-white rounded-xl shadow-sm border border-[#e9e7ef] overflow-hidden">
                                <div className="p-[24px] border-b border-[#eeedf4]">
                                    <h2 className="font-semibold text-[20px] text-[#1a1b21] flex items-center gap-[12px]">
                                        <span className="material-symbols-outlined text-[#005aa3]">analytics</span>
                                        Indicateurs
                                    </h2>
                                </div>
                                <div className="p-[24px] grid grid-cols-2 gap-[16px]">
                                    <div className="bg-[#ffdad6]/30 p-[16px] rounded-lg flex flex-col gap-[8px] border border-[#ba1a1a]/10">
                                        <div className="flex items-center gap-[8px] text-[#ba1a1a]">
                                            <span className="material-symbols-outlined text-[20px]">warning</span>
                                            <span className="text-sm font-semibold">Absences</span>
                                        </div>
                                        <span className="text-[24px] font-bold text-[#ba1a1a]">{theme.absences_count}</span>
                                    </div>
                                    <div className="bg-[#d6e0f4]/30 p-[16px] rounded-lg flex flex-col gap-[8px] border border-[#1e3a8a]/10">
                                        <div className="flex items-center gap-[8px] text-[#1e3a8a]">
                                            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                            <span className="text-sm font-semibold">Note</span>
                                        </div>
                                        <span className="text-[24px] font-bold text-[#1e3a8a]">{theme.note_moyenne}/5</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Tabs Section */}
                        <section className="col-span-12 bg-white rounded-xl shadow-sm border border-[#e9e7ef] overflow-hidden flex flex-col min-h-[500px]">
                            <div className="bg-[#f4f3fa] px-[24px] flex border-b border-[#eeedf4]">
                                <button 
                                    onClick={() => setActiveTab('animateurs')}
                                    className={`px-[24px] py-[16px] font-medium transition-all border-b-2 ${activeTab === 'animateurs' ? 'border-[#005aa3] text-[#005aa3]' : 'border-transparent text-[#444651] hover:text-[#005aa3]'}`}
                                >
                                    Formateurs Animateurs
                                </button>
                                <button 
                                    onClick={() => setActiveTab('participants')}
                                    className={`px-[24px] py-[16px] font-medium transition-all border-b-2 ${activeTab === 'participants' ? 'border-[#005aa3] text-[#005aa3]' : 'border-transparent text-[#444651] hover:text-[#005aa3]'}`}
                                >
                                    Formateurs Participants
                                </button>
                            </div>
                            
                            <div className="p-[24px] flex flex-col gap-[24px]">
                                <div className="flex items-center justify-between">
                                    <div className="relative w-64">
                                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#444651] text-[20px]">search</span>
                                        <input 
                                            type="text"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-[#faf8ff] border border-[#c5c5d3] rounded-lg pl-10 pr-4 py-2 text-[14px] focus:ring-[#005aa3] focus:border-[#005aa3]" 
                                            placeholder="Rechercher..." 
                                        />
                                    </div>
                                </div>
                                
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-[#eeedf4] text-sm text-[#444651] uppercase tracking-wider">
                                                <th className="px-[16px] py-[12px] font-medium">Matricule</th>
                                                <th className="px-[16px] py-[12px] font-medium">Nom & Prénom</th>
                                                <th className="px-[16px] py-[12px] font-medium">Email</th>
                                                <th className="px-[16px] py-[12px] font-medium">Établissement</th>
                                                <th className="px-[16px] py-[12px] font-medium">Ville</th>
                                                <th className="px-[16px] py-[12px] font-medium">CDC</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-[14px] divide-y divide-slate-100">
                                            {filteredList?.map((item) => (
                                                <tr key={item.id} className="hover:bg-[#f4f3fa] transition-colors">
                                                    <td className="px-[16px] py-[16px] font-medium text-[#005aa3]">
                                                        {item.formateur?.utilisateur?.matricule}
                                                    </td>
                                                    <td className="px-[16px] py-[16px]">
                                                        <span className="font-medium text-slate-800">
                                                            {item.formateur?.utilisateur?.prenom} {item.formateur?.utilisateur?.nom}
                                                        </span>
                                                    </td>
                                                    <td className="px-[16px] py-[16px] text-[#555f70]">
                                                        {item.formateur?.utilisateur?.email}
                                                    </td>
                                                    <td className="px-[16px] py-[16px] text-slate-700">
                                                        {item.formateur?.etablissement?.nom}
                                                    </td>
                                                    <td className="px-[16px] py-[16px] text-slate-700">
                                                        {item.formateur?.etablissement?.ville || item.formateur?.etablissement?.cdc?.ville}
                                                    </td>
                                                    <td className="px-[16px] py-[16px] text-slate-700">
                                                        {item.formateur?.etablissement?.cdc?.nom}
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredList?.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="px-6 py-10 text-center text-slate-400 italic">
                                                        Aucun résultat trouvé pour "{searchTerm}".
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ThemeDetailsDR;
