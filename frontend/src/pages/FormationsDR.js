import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import RespDrSidebar from '../components/RespDrSidebar';
import RespDrNavbar from '../components/RespDrNavbar';
import { getFormations, getCdcs, getProfile, getFormationDetails, getAbsences } from '../services/api';
import { exportFormationPDF, exportAbsencesPDF } from '../utils/pdfGenerator';

const initialFilters = {
    search: '',
    cdc_id: '',
    status: '',
    date_debut: '',
    date_fin: '',
    sort: '',
    page: 1
};

const FormationsDR = () => {
    const [formations, setFormations] = useState([]);
    const [cdcs, setCdcs] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({});
    
    // Filtres
    const [filters, setFilters] = useState(initialFilters);
    const [showDownloadModal, setShowDownloadModal] = useState(false);
    const [selectedFormation, setSelectedFormation] = useState(null);
    const [exportLoading, setExportLoading] = useState(false);

    const handleDownloadDetails = async (formationId) => {
        setExportLoading(true);
        try {
            const response = await getFormationDetails(formationId);
            exportFormationPDF(response.data);
            setShowDownloadModal(false);
        } catch (error) {
            console.error("Erreur lors de l'exportation des détails", error);
            alert("Erreur lors de la génération du PDF");
        } finally {
            setExportLoading(false);
        }
    };

    const handleDownloadAbsences = async (formationId) => {
        setExportLoading(true);
        try {
            const formationRes = await getFormationDetails(formationId);
            const absencesRes = await getAbsences(formationId, { export: true });
            exportAbsencesPDF(absencesRes.data, formationRes.data);
            setShowDownloadModal(false);
        } catch (error) {
            console.error("Erreur lors de l'exportation des absences", error);
            alert("Erreur lors de la génération du PDF");
        } finally {
            setExportLoading(false);
        }
    };

    const fetchCdcs = async () => {
        try {
            const response = await getCdcs();
            setCdcs(response.data);
        } catch (error) {
            console.error("Erreur lors de la récupération des CDC", error);
        }
    };

    const fetchUserProfile = async () => {
        try {
            const response = await getProfile();
            setUser(response.data);
        } catch (error) {
            console.error("Erreur lors de la récupération du profil", error);
        }
    };

    const fetchFormations = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getFormations(filters);
            setFormations(response.data.data);
            setPagination({
                current_page: response.data.current_page,
                last_page: response.data.last_page,
                from: response.data.from,
                to: response.data.to,
                total: response.data.total,
                links: response.data.links
            });
        } catch (error) {
            console.error("Erreur lors de la récupération des formations", error);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchCdcs();
        fetchUserProfile();
    }, []);

    useEffect(() => {
        fetchFormations();
    }, [fetchFormations]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
    };

    const handleSearchChange = (value) => {
        setFilters(prev => ({ ...prev, search: value, page: 1 }));
    };

    const handlePageChange = (page) => {
        setFilters(prev => ({ ...prev, page }));
    };

    const resetFilters = () => {
        setFilters(initialFilters);
    };

    const removeFilter = (key) => {
        setFilters(prev => ({ ...prev, [key]: initialFilters[key], page: 1 }));
    };

    const getStatusColor = (status) => {
        const s = status?.toLowerCase();
        if (s === 'en cours' || s === 'en_cours') return 'bg-blue-100 text-blue-800';
        if (s === 'planifiée') return 'bg-amber-100 text-amber-800';
        if (s === 'terminée') return 'bg-emerald-100 text-emerald-800';
        return 'bg-gray-100 text-gray-800';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    // Déterminer les filtres actifs (excluant la pagination)
    const activeFiltersList = useMemo(() => {
        const list = [];
        if (filters.search) {
            list.push({ key: 'search', label: `Recherche: ${filters.search}` });
        }
        if (filters.cdc_id) {
            const cdc = cdcs.find(c => c.id === parseInt(filters.cdc_id));
            list.push({ key: 'cdc_id', label: `CDC: ${cdc?.nom || filters.cdc_id}` });
        }
        if (filters.status) {
            const statusLabel = filters.status === 'en_cours' ? 'En cours' : filters.status.charAt(0).toUpperCase() + filters.status.slice(1);
            list.push({ key: 'status', label: `Statut: ${statusLabel}` });
        }
        if (filters.date_debut) {
            list.push({ key: 'date_debut', label: `Avant le: ${formatDate(filters.date_debut)}` });
        }
        if (filters.date_fin) {
            list.push({ key: 'date_fin', label: `Après le: ${formatDate(filters.date_fin)}` });
        }
        if (filters.sort) {
            const sortLabels = {
                date_asc: 'Date croissante',
                date_desc: 'Date décroissante',
                themes_asc: 'Thèmes croissants',
                themes_desc: 'Thèmes décroissants',
                absence_asc: 'Absence croissante',
                absence_desc: 'Absence décroissante'
            };
            list.push({ key: 'sort', label: `Tri: ${sortLabels[filters.sort] || filters.sort}` });
        }
        return list;
    }, [filters, cdcs]);

    const isAnyFilterActive = activeFiltersList.length > 0;

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <RespDrSidebar />
            
            <main className="flex-1 ml-64">
                <RespDrNavbar user={user} />

                <div className="p-6">

                    <h1 className='text-3xl font-extrabold text-[#005aa3] mb-6'>Liste des Formations</h1>

                    <div className="bg-white rounded-lg shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1)] border border-gray-300 overflow-hidden">
                        {/* Filters Section */}
                        <div className="p-6 bg-gray-100">
                            
                            {/* NEW: Search Bar above filters */}
                            <div className="relative w-full max-w-2xl mb-6">
                                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                                <input
                                    className="w-full pl-12 pr-4 py-3 rounded-full border-gray-300 focus:ring-2 focus:ring-[#005aa3] focus:border-[#005aa3] bg-white transition-shadow shadow-sm text-sm"
                                    placeholder="Chercher une formation par son titre..."
                                    type="text"
                                    name="search"
                                    value={filters.search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                />
                            </div>

                            {isAnyFilterActive && (
                                <div className="flex flex-wrap items-center gap-3 mb-6 animate-in fade-in slide-in-from-top-1 border-t border-gray-200 pt-6">
                                    <p className="text-sm font-bold text-slate-700">Filtres appliqués :</p>
                                    <div className="flex flex-wrap items-center gap-2 flex-1">
                                        {activeFiltersList.map(item => (
                                            <div key={item.key} className="flex items-center gap-1.5 px-3 py-1 bg-white border border-gray-300 rounded-full shadow-sm text-xs font-semibold text-[#005aa3]">
                                                <span>{item.label}</span>
                                                <button
                                                    onClick={() => removeFilter(item.key)}
                                                    className="size-4 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-red-500"
                                                >
                                                    <span className="material-symbols-outlined text-[14px]">close</span>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        onClick={resetFilters}
                                        className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-sm">restart_alt</span>
                                        Réinitialiser
                                    </button>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-800">CDC</label>
                                    <select
                                        name="cdc_id"
                                        value={filters.cdc_id}
                                        onChange={handleFilterChange}
                                        className="w-full px-2 py-2 bg-white border border-gray-200 rounded focus:border-[#005aa3] focus:ring-1 focus:ring-[#005aa3] outline-none transition-all text-sm font-medium">
                                        <option value="">Tous les cdc</option>
                                        {cdcs.map(cdc => (
                                            <option key={cdc.id} value={cdc.id}>{cdc.nom}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-800">Statut</label>
                                    <select
                                        name="status"
                                        value={filters.status}
                                        onChange={handleFilterChange}
                                        className="w-full px-2 py-2 bg-white border border-gray-200 rounded focus:border-[#005aa3] focus:ring-1 focus:ring-[#005aa3] outline-none transition-all text-sm font-medium">
                                        <option value="">Tous les statuts</option>
                                        <option value="planifiée">Planifiée</option>
                                        <option value="en_cours">En cours</option>
                                        <option value="terminée">Terminée</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-800">Avant le</label>
                                    <input
                                        type="date"
                                        name="date_debut"
                                        value={filters.date_debut}
                                        onChange={handleFilterChange}
                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded focus:border-[#005aa3] focus:ring-1 focus:ring-[#005aa3] outline-none transition-all text-sm font-medium"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-800">Après le</label>
                                    <input
                                        type="date"
                                        name="date_fin"
                                        value={filters.date_fin}
                                        onChange={handleFilterChange}
                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded focus:border-[#005aa3] focus:ring-1 focus:ring-[#005aa3] outline-none transition-all text-sm font-medium"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-800">Trier</label>
                                    <select
                                        name="sort"
                                        value={filters.sort}
                                        onChange={handleFilterChange}
                                        className="w-full px-2 py-2 bg-white border border-gray-200 rounded focus:border-[#005aa3] focus:ring-1 focus:ring-[#005aa3] outline-none transition-all text-sm font-medium">
                                        <option value="">Tri par défaut</option>
                                        <option value="date_asc">Date début croissante</option>
                                        <option value="date_desc">Date début décroissante</option>
                                        <option value="themes_asc">Nbr thèmes croissant</option>
                                        <option value="themes_desc">Nbr thèmes décroissant</option>
                                        <option value="absence_asc">Absence croissante</option>
                                        <option value="absence_desc">Absence décroissante</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Table Content */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-200 text-gray-800 border-t border-b border-gray-300">
                                        <th className="pl-6 pr-2 py-4 font-semibold text-sm uppercase tracking-wide">Titre</th>
                                        <th className="px-6 py-4 font-semibold text-sm uppercase tracking-wide">Période</th>
                                        <th className="px-4 py-4 font-semibold text-sm uppercase tracking-wide text-center">Statut</th>
                                        <th className="pl-6 pr-2 py-4 font-semibold text-sm uppercase tracking-wide">CDC</th>
                                        <th className="px-4 py-4 font-semibold text-sm uppercase tracking-wide text-center">Thèmes</th>
                                        <th className="px-6 py-4 font-semibold text-sm uppercase tracking-wide text-center">Absence</th>
                                        <th className="px-6 py-4 font-semibold text-sm uppercase tracking-wide text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-10 text-center text-gray-500">Chargement...</td>
                                        </tr>
                                    ) : formations.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-10 text-center text-gray-500">Aucune formation trouvée.</td>
                                        </tr>
                                    ) : (
                                        formations.map(formation => (
                                            <tr key={formation.id} className="hover:bg-gray-100 transition-colors group">
                                                <td className="pl-6 pr-2 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold">{formation.titre}</span>
                                                        <span className="text-sm text-slate-500">ID: {formation.id}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm font-semibold">
                                                    <div className="flex flex-col">
                                                        <span>Du {formatDate(formation.date_debut)}</span>
                                                        <span>Au {formatDate(formation.date_fin)}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(formation.etat_visuel)}`}>
                                                        {formation.etat_visuel}
                                                    </span>
                                                </td>
                                                <td className="pl-6 pr-2 py-4">
                                                    <span className="text-sm font-semibold">
                                                        {formation.responsable_cdc?.cdc?.nom}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-sm font-semibold text-center">{formation.themes_count}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex flex-col items-center">
                                                        <span className={`text-sm font-bold ${formation.taux_absence > 20 ? 'text-red-600' : 'text-slate-700'}`}>
                                                            {formation.taux_absence}%
                                                        </span>
                                                        <div className="w-16 bg-gray-200 rounded-full h-1.5 mt-1">
                                                            <div 
                                                                className={`h-1.5 rounded-full ${formation.taux_absence > 20 ? 'bg-red-500' : 'bg-blue-500'}`} 
                                                                style={{ width: `${Math.min(formation.taux_absence, 100)}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="pr-6">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <Link 
                                                            to={`/resp-dr/formations/${formation.id}`}
                                                            className="w-8 h-8 flex items-center justify-center hover:bg-blue-100 text-[#005aa3] rounded-full transition-colors" 
                                                            title="Voir détails"
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">visibility</span>
                                                        </Link>
                                                        <button 
                                                            onClick={() => { setSelectedFormation(formation); setShowDownloadModal(true); }}
                                                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 text-gray-600 rounded-full transition-colors" 
                                                            title="Générer rapport"
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">description</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                            
                            {/* Pagination */}
                            <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200 bg-gray-50">
                                <p className="text-sm font-semibold text-slate-500">
                                    Affichage de {pagination.from || 0} à {pagination.to || 0} sur {pagination.total || 0} formations
                                </p>
                                <nav className="flex items-center gap-1">
                                    <button 
                                        disabled={pagination.current_page === 1}
                                        onClick={() => handlePageChange(pagination.current_page - 1)}
                                        className="px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50">
                                        Précédent
                                    </button>
                                    
                                    {[...Array(pagination.last_page || 0)].map((_, i) => (
                                        <button
                                            key={i + 1}
                                            onClick={() => handlePageChange(i + 1)}
                                            className={`px-3 py-1.5 text-sm font-bold rounded-lg transition-all ${pagination.current_page === i + 1 ? 'bg-[#005aa3] text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'}`}>
                                            {i + 1}
                                        </button>
                                    ))}

                                    <button 
                                        disabled={pagination.current_page === pagination.last_page}
                                        onClick={() => handlePageChange(pagination.current_page + 1)}
                                        className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50">
                                        Suivant
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Download Modal */}
                {showDownloadModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#005aa3]/10 flex items-center justify-center text-[#005aa3]">
                                        <span className="material-symbols-outlined">download_for_offline</span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Options de téléchargement</h3>
                                        <p className="text-xs text-slate-500 font-medium truncate max-w-[250px]">
                                            {selectedFormation?.titre}
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => !exportLoading && setShowDownloadModal(false)}
                                    className="text-slate-400 hover:text-slate-600 p-1"
                                >
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="p-6 space-y-4">
                                <button
                                    onClick={() => handleDownloadDetails(selectedFormation.id)}
                                    disabled={exportLoading}
                                    className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-slate-100 hover:border-[#005aa3] hover:bg-blue-50/30 transition-all group disabled:opacity-50"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#005aa3]">
                                            <span className="material-symbols-outlined">info</span>
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-slate-900">Détails de la formation</p>
                                            <p className="text-xs text-slate-500">Informations générales, thèmes et intervenants</p>
                                        </div>
                                    </div>
                                    <span className="material-symbols-outlined text-slate-300 group-hover:text-[#005aa3] transition-colors">chevron_right</span>
                                </button>

                                <button
                                    onClick={() => handleDownloadAbsences(selectedFormation.id)}
                                    disabled={exportLoading}
                                    className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-slate-100 hover:border-[#005aa3] hover:bg-blue-50/30 transition-all group disabled:opacity-50"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#005aa3]">
                                            <span className="material-symbols-outlined">person_off</span>
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-slate-900">Liste des absences</p>
                                            <p className="text-xs text-slate-500">Toutes les absences enregistrées durant cette formation</p>
                                        </div>
                                    </div>
                                    <span className="material-symbols-outlined text-slate-300 group-hover:text-[#005aa3] transition-colors">chevron_right</span>
                                </button>
                            </div>

                            {exportLoading && (
                                <div className="px-6 pb-6 text-center">
                                    <div className="flex items-center justify-center gap-2 text-[#005aa3] font-bold animate-pulse">
                                        <div className="w-4 h-4 border-2 border-[#005aa3] border-t-transparent rounded-full animate-spin"></div>
                                        Génération en cours...
                                    </div>
                                </div>
                            )}

                            <div className="p-4 bg-slate-50 text-center border-t border-gray-100">
                                <button 
                                    onClick={() => setShowDownloadModal(false)}
                                    disabled={exportLoading}
                                    className="text-sm font-bold text-slate-500 hover:text-slate-700 disabled:opacity-50"
                                >
                                    Annuler
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default FormationsDR;
