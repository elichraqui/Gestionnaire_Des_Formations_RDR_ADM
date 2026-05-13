import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import RespDrSidebar from '../components/RespDrSidebar';
import RespDrNavbar from '../components/RespDrNavbar';
import { getAbsences, getFormationDetails, getProfile } from '../services/api';
import { exportAbsencesPDF } from '../utils/pdfGenerator';

const FormationAbsencesDR = () => {
    const { id } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    
    const [formation, setFormation] = useState(null);
    const [absencesData, setAbsencesData] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Filter states initialized from URL params
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [themeId, setThemeId] = useState(searchParams.get('theme_id') || '');
    const [date, setDate] = useState(searchParams.get('date') || '');
    const [sort, setSort] = useState(searchParams.get('sort') || 'default');

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [formationRes, userRes] = await Promise.all([
                    getFormationDetails(id),
                    getProfile()
                ]);
                setFormation(formationRes.data);
                setUser(userRes.data);
            } catch (error) {
                console.error("Erreur lors de la récupération des données initiales", error);
            }
        };
        fetchInitialData();
    }, [id]);

    useEffect(() => {
        setSearch(searchParams.get('search') || '');
        setThemeId(searchParams.get('theme_id') || '');
        setDate(searchParams.get('date') || '');
        setSort(searchParams.get('sort') || 'default');
    }, [searchParams]);

    useEffect(() => {
        const fetchAbsences = async () => {
            setLoading(true);
            try {
                const params = {
                    search: searchParams.get('search'),
                    theme_id: searchParams.get('theme_id'),
                    date: searchParams.get('date'),
                    sort: searchParams.get('sort'),
                    page: searchParams.get('page') || 1
                };
                const response = await getAbsences(id, params);
                setAbsencesData(response.data);
            } catch (error) {
                console.error("Erreur lors de la récupération des absences", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAbsences();
    }, [id, searchParams]);

    const handleFilterChange = (key, value) => {
        const newParams = new URLSearchParams(searchParams);
        if (value && value !== 'all' && value !== '') {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        newParams.set('page', '1'); // Reset to first page on filter change
        setSearchParams(newParams);
        
        // Update local state for immediate UI feedback if needed
        if (key === 'search') setSearch(value);
        if (key === 'theme_id') setThemeId(value);
        if (key === 'date') setDate(value);
        if (key === 'sort') setSort(value);
    };

    const handleReset = () => {
        setSearchParams({});
        setSearch('');
        setThemeId('');
        setDate('');
        setSort('default');
    };

    const handlePageChange = (newPage) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('page', newPage);
        setSearchParams(newParams);
    };

    const handleDownloadPDF = async () => {
        try {
            const params = {
                search: searchParams.get('search'),
                theme_id: searchParams.get('theme_id'),
                date: searchParams.get('date'),
                sort: searchParams.get('sort'),
                export: true
            };
            
            const response = await getAbsences(id, params);
            const allAbsences = response.data;

            exportAbsencesPDF(allAbsences, formation);
        } catch (error) {
            console.error("Erreur lors de la génération du PDF", error);
            alert("Une erreur est survenue lors de la génération du PDF.");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    };

    const activeFiltersCount = [
        searchParams.get('search'),
        searchParams.get('theme_id'),
        searchParams.get('date'),
        searchParams.get('sort') !== 'default' ? searchParams.get('sort') : null
    ].filter(Boolean).length;

    return (
        <div className="flex min-h-screen bg-[#faf8ff] font-display">
            <RespDrSidebar />
            
            <main className="flex-1 ml-64">
                <RespDrNavbar user={user} />

                <div className="p-6">
                    <div className="max-w-[1280px] mx-auto space-y-[32px]">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-[16px]">
                            <div>
                                <nav className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                                    <Link to="/resp-dr/formations" className="font-medium hover:text-[#005aa3]">Formations</Link>
                                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                                    <Link to={`/resp-dr/formations/${id}`} className="font-medium hover:text-[#005aa3] truncate max-w-[200px]">
                                        {formation?.titre || 'Détails'}
                                    </Link>
                                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                                    <span className="text-[#005aa3] font-medium">Absences</span>
                                </nav>
                                <h1 className="font-extrabold text-[32px] text-[#005aa3]">Liste des absences</h1>
                            </div>
                            <button 
                                onClick={handleDownloadPDF}
                                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#005aa3] text-white font-medium rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all"
                            >
                                <span className="material-symbols-outlined">download</span>
                                Télécharger en PDF
                            </button>
                        </div>

                        {/* Filters Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-50 space-y-6">
                                {/* Search Bar Row */}
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                                        <input 
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleFilterChange('search', search)}
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-[#005aa3]/20 focus:bg-white transition-all outline-none"
                                            placeholder="Rechercher par nom, prénom ou matricule..."
                                        />
                                    </div>
                                    <button 
                                        onClick={() => handleFilterChange('search', search)}
                                        className="px-4 py-2 border border-[#005aa3] text-[#005aa3] font-bold rounded-xl hover:bg-gray-100 transition-all flex items-center gap-2"
                                    >
                                        <span className="material-symbols-outlined text-sm">search</span>
                                        Rechercher
                                    </button>
                                </div>

                                {/* Active Filters Row */}
                                {activeFiltersCount > 0 && (
                                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-1">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="flex items-center gap-2 text-slate-800 shrink-0">
                                                <span className="material-symbols-outlined text-sm">filter_list</span>
                                                <span className="text-sm font-bold">Filtres appliqués</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {searchParams.get('search') && (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#005aa3]/5 text-[#005aa3] text-[12px] font-bold border border-[#005aa3]/10">
                                                        <span className="opacity-60">Recherche :</span> "{searchParams.get('search')}"
                                                        <button onClick={() => handleFilterChange('search', '')} className="flex items-center hover:text-red-500 hover:bg-gray-100 transition-colors rounded-full">
                                                            <span className="material-symbols-outlined text-[12px]">close</span>
                                                        </button>
                                                    </span>
                                                )}
                                                {searchParams.get('theme_id') && (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#005aa3]/5 text-[#005aa3] text-[12px] font-bold border border-[#005aa3]/10">
                                                        <span className="opacity-60">Thème :</span> {formation?.themes?.find(t => t.id.toString() === searchParams.get('theme_id'))?.titre}
                                                        <button onClick={() => handleFilterChange('theme_id', '')} className="flex items-center hover:text-red-500 hover:bg-gray-100 transition-colors rounded-full">
                                                            <span className="material-symbols-outlined text-[12px]">close</span>
                                                        </button>
                                                    </span>
                                                )}
                                                {searchParams.get('date') && (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#005aa3]/5 text-[#005aa3] text-[12px] font-bold border border-[#005aa3]/10">
                                                        <span className="opacity-60">Date :</span> {formatDate(searchParams.get('date'))}
                                                        <button onClick={() => handleFilterChange('date', '')} className="flex items-center hover:text-red-500 hover:bg-gray-100 transition-colors rounded-full">
                                                            <span className="material-symbols-outlined text-[12px]">close</span>
                                                        </button>
                                                    </span>
                                                )}
                                                {searchParams.get('sort') && searchParams.get('sort') !== 'default' && (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#005aa3]/5 text-[#005aa3] text-[12px] font-bold border border-[#005aa3]/10">
                                                        <span className="opacity-60">Tri :</span> {
                                                            sort === 'name_asc' ? 'Nom A-Z' : 
                                                            sort === 'name_desc' ? 'Nom Z-A' : 
                                                            sort === 'date_asc' ? 'Anciennes en premier' : ''
                                                        }
                                                        <button onClick={() => handleFilterChange('sort', 'default')} className="flex items-center hover:text-red-500 hover:bg-gray-100 transition-colors rounded-full">
                                                            <span className="material-symbols-outlined text-[12px]">close</span>
                                                        </button>
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <button 
                                            onClick={handleReset}
                                            className="text-xs font-bold text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl transition-all flex items-center gap-2 shrink-0 border border-transparent hover:border-red-100"
                                        >
                                            <span className="material-symbols-outlined text-sm">restart_alt</span>
                                            Réinitialiser
                                        </button>
                                    </div>
                                )}

                                {/* Secondary Filters Row */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Thème de formation</label>
                                        <select 
                                            value={themeId}
                                            onChange={(e) => handleFilterChange('theme_id', e.target.value)}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-[#005aa3]/20 transition-all appearance-none cursor-pointer outline-none"
                                        >
                                            <option value="">Tous les thèmes</option>
                                            {formation?.themes?.map(theme => (
                                                <option key={theme.id} value={theme.id}>{theme.titre}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date précise</label>
                                        <input 
                                            type="date"
                                            value={date}
                                            onChange={(e) => handleFilterChange('date', e.target.value)}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-[#005aa3]/20 transition-all cursor-pointer outline-none"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ordre d'affichage</label>
                                        <select 
                                            value={sort}
                                            onChange={(e) => handleFilterChange('sort', e.target.value)}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-[#005aa3]/20 transition-all appearance-none cursor-pointer outline-none"
                                        >
                                            <option value="default">Plus récentes</option>
                                            <option value="date_asc">Plus anciennes</option>
                                            <option value="name_asc">Nom (A-Z)</option>
                                            <option value="name_desc">Nom (Z-A)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Data Table */}
                            <div className="overflow-x-auto min-h-[400px]">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#005aa3]"></div>
                                        <p className="text-slate-500 font-medium italic">Chargement des absences...</p>
                                    </div>
                                ) : (
                                    <table className="w-full border-collapse text-left">
                                        <thead className="bg-slate-50/50 border-b border-slate-100">
                                            <tr>
                                                <th className="px-6 py-4 font-black text-slate-400 text-[10px] uppercase tracking-widest">Matricule</th>
                                                <th className="px-6 py-4 font-black text-slate-400 text-[10px] uppercase tracking-widest">Nom</th>
                                                <th className="px-6 py-4 font-black text-slate-400 text-[10px] uppercase tracking-widest">Prénom</th>
                                                <th className="px-6 py-4 font-black text-slate-400 text-[10px] uppercase tracking-widest">Thème</th>
                                                <th className="px-6 py-4 font-black text-slate-400 text-[10px] uppercase tracking-widest">Date d'absence</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {absencesData?.data?.map((absence) => (
                                                <tr key={absence.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-sm text-[#005aa3]">{absence.formateur?.utilisateur?.matricule}</td>
                                                    <td className="px-6 py-4 font-bold text-sm text-slate-700">{absence.formateur?.utilisateur?.nom}</td>
                                                    <td className="px-6 py-4 font-bold text-sm text-slate-700">{absence.formateur?.utilisateur?.prenom}</td>
                                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">{absence.theme?.titre}</td>
                                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">{formatDate(absence.date)}</td>
                                                </tr>
                                            ))}
                                            {absencesData?.data?.length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="px-6 py-20 text-center">
                                                        <div className="flex flex-col items-center gap-3">
                                                            <span className="material-symbols-outlined text-4xl text-slate-300">event_busy</span>
                                                            <p className="text-slate-500 font-medium italic">Aucune absence trouvée avec ces critères.</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            {/* Pagination */}
                            {absencesData && absencesData.total > 0 && (
                                <div className="px-6 py-4 flex items-center justify-between border-t border-slate-50 bg-slate-50/30">
                                    <span className="text-xs font-bold text-slate-500">
                                        Affichage de <span className="text-[#005aa3]">{absencesData.from}-{absencesData.to}</span> sur <span className="text-[#005aa3]">{absencesData.total}</span> résultats
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button 
                                            disabled={!absencesData.prev_page_url}
                                            onClick={() => handlePageChange(absencesData.current_page - 1)}
                                            className="px-3 py-1.5 text-xs font-bold rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-slate-600"
                                        >
                                            Précédent
                                        </button>
                                        <div className="flex items-center gap-1">
                                            {absencesData.links?.filter(l => !l.label.includes('Previous') && !l.label.includes('Next')).map((link, idx) => (
                                                <button
                                                    key={idx}
                                                    disabled={link.active || !link.url}
                                                    onClick={() => handlePageChange(link.label)}
                                                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                                                        link.active ? 'bg-[#005aa3] text-white shadow-md shadow-[#005aa3]/20' : 'hover:bg-slate-100 text-slate-600'
                                                    }`}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ))}
                                        </div>
                                        <button 
                                            disabled={!absencesData.next_page_url}
                                            onClick={() => handlePageChange(absencesData.current_page + 1)}
                                            className="px-3 py-1.5 text-xs font-bold rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-slate-600"
                                        >
                                            Suivant
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FormationAbsencesDR;
