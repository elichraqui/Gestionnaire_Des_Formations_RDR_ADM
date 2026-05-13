import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import AdminNavbar from '../components/AdminNavbar';
import { getUsersAdmin, getAdminFilters, getAdminProfile, deleteUser } from '../services/api';

const UsersAdmin = () => {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filtersOptions, setFiltersOptions] = useState({ regions: [], cdcs: [], roles: [] });
    const [user, setUser] = useState(null);
    
    const [params, setParams] = useState({
        page: 1,
        search: '',
        role: '',
        region_id: '',
        cdc_id: '',
        etablissement_id: '',
        date_creation: '',
        sort: 'date_desc'
    });

    const [searchInput, setSearchInput] = useState('');

    useEffect(() => {
        setSearchInput(params.search);
    }, [params.search]);

    const roleLabels = {
        'admin': 'Admin',
        'responsable_formation': 'Responsable Formation',
        'responsable_cdc': 'Responsable CDC',
        'responsable_direction_regionale': 'Responsable DR',
        'formateur': 'Formateur'
    };

    const fetchFilters = async () => {
        try {
            const res = await getAdminFilters();
            setFiltersOptions(res.data);
        } catch (error) {
            console.error("Erreur filtres", error);
        }
    };

    const fetchProfile = async () => {
        try {
            const res = await getAdminProfile();
            setUser(res.data);
        } catch (error) {
            console.error("Erreur profil", error);
        }
    };

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getUsersAdmin(params);
            setUsers(res.data.data);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                total: res.data.total,
                from: res.data.from,
                to: res.data.to
            });
        } catch (error) {
            console.error("Erreur utilisateurs", error);
        } finally {
            setLoading(false);
        }
    }, [params]);

    useEffect(() => {
        fetchFilters();
        fetchProfile();
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleParamChange = (name, value) => {
        setParams(prev => ({ 
            ...prev, 
            [name]: value, 
            page: name === 'page' ? value : 1 
        }));
    };

    const handleReset = () => {
        setParams({
            page: 1,
            search: '',
            role: '',
            region_id: '',
            cdc_id: '',
            etablissement_id: '',
            date_creation: '',
            sort: 'date_desc'
        });
    };

    const [deleteModal, setDeleteModal] = useState({ isOpen: false, userId: null });

    const handleDelete = async () => {
        try {
            await deleteUser(deleteModal.userId);
            setDeleteModal({ isOpen: false, userId: null });
            fetchUsers();
        } catch (error) {
            console.error("Erreur lors de la suppression", error);
            alert("Une erreur est survenue lors de la suppression de l'utilisateur.");
        }
    };

    const getActiveFilters = () => {
        const active = [];
        if (params.search) active.push({ id: 'search', label: `Recherche: "${params.search}"`, key: 'search' });
        if (params.role) active.push({ id: 'role', label: `Rôle: ${roleLabels[params.role] || params.role}`, key: 'role' });
        if (params.region_id) {
            const region = filtersOptions.regions.find(r => r.id == params.region_id);
            active.push({ id: 'region', label: `Région: ${region?.region || params.region_id}`, key: 'region_id' });
        }
        if (params.cdc_id) {
            const cdc = filtersOptions.cdcs.find(c => c.id == params.cdc_id);
            active.push({ id: 'cdc', label: `CDC: ${cdc?.nom || params.cdc_id}`, key: 'cdc_id' });
        }
        if (params.etablissement_id) {
            let etabName = '';
            filtersOptions.cdcs.forEach(cdc => {
                const etab = cdc.etablissements.find(e => e.id == params.etablissement_id);
                if (etab) etabName = etab.nom;
            });
            active.push({ id: 'etab', label: `Établissement: ${etabName || params.etablissement_id}`, key: 'etablissement_id' });
        }
        if (params.date_creation) active.push({ id: 'date', label: `Créé le: ${params.date_creation}`, key: 'date_creation' });
        
        const sortLabels = {
            'name_asc': 'Nom (A-Z)',
            'name_desc': 'Nom (Z-A)',
            'date_desc': 'Plus récents',
            'date_asc': 'Plus anciens'
        };
        if (params.sort !== 'date_desc') {
            active.push({ id: 'sort', label: `Tri: ${sortLabels[params.sort]}`, key: 'sort', isSort: true });
        }

        return active;
    };

    const removeFilter = (key, isSort = false) => {
        if (isSort) {
            handleParamChange('sort', 'date_desc');
        } else {
            handleParamChange(key, '');
        }
    };

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <AdminSidebar />
            <main className="ml-64 flex-1">
                <AdminNavbar user={user} title="Gestion des utilisateurs" />
                
                <div className="grid grid-col-1 pt-24 pb-6 px-6 mx-auto space-y-6 animate-in fade-in duration-500">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1 max-w-2xl">
                            <form 
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleParamChange('search', searchInput);
                                }}
                                className="flex items-center gap-3"
                            >
                                <div className="relative flex-1 group">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#005aa3] transition-colors">
                                        search
                                    </span>
                                    <input
                                        type="text"
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                        placeholder="Rechercher par nom, prénom, email ou matricule..."
                                        className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-semibold shadow-sm focus:ring-4 focus:ring-[#005aa3]/10 focus:border-[#005aa3] transition-all outline-none"
                                    />
                                </div>
                                <button 
                                    type="submit"
                                    className="text-[#005aa3] bg-gray-100 px-6 py-2.5 rounded-2xl font-bold hover:text-white hover:bg-[#005aa3] border border-2 border-[#005aa3] transition-all active:scale-95"
                                >
                                    Rechercher
                                </button>
                            </form>
                        </div>
                        <Link to="/admin/users/add" className="bg-[#005aa3] text-white px-6 py-3.5 rounded-2xl flex items-center gap-2 font-bold hover:shadow-lg transition-all active:scale-95 whitespace-nowrap">
                            <span className="material-symbols-outlined">person_add</span>
                            Ajouter un utilisateur
                        </Link>
                    </div>

                    {/* Applied Filters Tags */}
                    {getActiveFilters().length > 0 && (
                        <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-2">Filtres appliqués :</span>
                            {getActiveFilters().map(filter => (
                                <div key={filter.id} className="flex items-center gap-1.5 bg-[#005aa3]/5 text-[#005aa3] px-2 py-0.5 rounded-lg border border-[#005aa3]/10">
                                    <span className="text-[11px] font-bold">{filter.label}</span>
                                    <button onClick={() => removeFilter(filter.key, filter.isSort)} className="hover:text-red-500 flex items-center">
                                        <span className="material-symbols-outlined text-xs font-bold">close</span>
                                    </button>
                                </div>
                            ))}
                            <button 
                                onClick={handleReset}
                                className="ml-auto text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-sm">restart_alt</span>
                                Réinitialiser
                            </button>
                        </div>
                    )}

                    {/* Filters Bar */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Rôle</label>
                            <select 
                                value={params.role}
                                onChange={(e) => handleParamChange('role', e.target.value)}
                                className="p-2 w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold focus:ring-[#005aa3] focus:border-[#005aa3] transition-all"
                            >
                                <option value="">Tous les rôles</option>
                                {filtersOptions.roles.map(r => (
                                    <option key={r.value} value={r.value}>{r.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Région</label>
                            <select 
                                value={params.region_id}
                                onChange={(e) => handleParamChange('region_id', e.target.value)}
                                className="p-2 w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold focus:ring-[#005aa3] focus:border-[#005aa3] transition-all"
                            >
                                <option value="">Toutes régions</option>
                                {filtersOptions.regions.map(reg => (
                                    <option key={reg.id} value={reg.id}>{reg.region}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">CDC / Établissement</label>
                            <select 
                                value={params.etablissement_id ? `etab_${params.etablissement_id}` : (params.cdc_id ? `cdc_${params.cdc_id}` : "")}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (!val) {
                                        setParams(prev => ({ ...prev, cdc_id: '', etablissement_id: '', page: 1 }));
                                    } else if (val.startsWith('cdc_')) {
                                        setParams(prev => ({ ...prev, cdc_id: val.replace('cdc_', ''), etablissement_id: '', page: 1 }));
                                    } else if (val.startsWith('etab_')) {
                                        setParams(prev => ({ ...prev, etablissement_id: val.replace('etab_', ''), cdc_id: '', page: 1 }));
                                    }
                                }}
                                className="p-2 w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold focus:ring-[#005aa3] focus:border-[#005aa3] transition-all"
                            >
                                <option value="">Tous</option>
                                {filtersOptions.cdcs.map(cdc => (
                                    <optgroup key={cdc.id} label={cdc.nom}>
                                        <option value={`cdc_${cdc.id}`}>Tout le CDC : {cdc.nom}</option>
                                        {cdc.etablissements.map(etab => (
                                            <option key={etab.id} value={`etab_${etab.id}`}>{etab.nom}</option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Date création</label>
                            <input 
                                type="date"
                                value={params.date_creation}
                                onChange={(e) => handleParamChange('date_creation', e.target.value)}
                                className="p-2 w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold focus:ring-[#005aa3] focus:border-[#005aa3] transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Trier par</label>
                            <select 
                                value={params.sort}
                                onChange={(e) => handleParamChange('sort', e.target.value)}
                                className="p-2 w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold focus:ring-[#005aa3] focus:border-[#005aa3] transition-all"
                            >
                                <option value="name_asc">Nom (A-Z)</option>
                                <option value="name_desc">Nom (Z-A)</option>
                                <option value="date_desc">Plus récents</option>
                                <option value="date_asc">Plus anciens</option>
                            </select>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative">
                        {loading && (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
                                <div className="w-10 h-10 border-4 border-[#005aa3] border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-6 py-3 text-[12px] font-black text-slate-600 uppercase tracking-widest">Matricule</th>
                                        <th className="px-6 py-3 text-[12px] font-black text-slate-600 uppercase tracking-widest">Utilisateur</th>
                                        <th className="px-6 py-3 text-[12px] font-black text-slate-600 uppercase tracking-widest">Email</th>
                                        <th className="px-6 py-3 text-[12px] font-black text-slate-600 uppercase tracking-widest">Rôle</th>
                                        <th className="px-6 py-3 text-[12px] font-black text-slate-600 uppercase tracking-widest">Création</th>
                                        <th className="px-6 py-3 text-[12px] font-black text-slate-600 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {users.length > 0 ? users.map((u) => (
                                        <tr key={u.id} className="hover:bg-slate-50/30 transition-colors group">
                                            <td className="px-6 py-3">
                                                <span className="text-xs font-black text-[#005aa3] bg-[#005aa3]/5 px-2 py-1 rounded-lg">{u.matricule}</span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <p className="font-bold text-slate-800 text-sm group-hover:text-[#005aa3] transition-colors uppercase">{u.nom} {u.prenom}</p>
                                            </td>
                                            <td className="px-6 py-3">
                                                <span className="text-sm font-semibold text-slate-500">{u.email}</span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-black tracking-tight ${
                                                    u.role === 'admin' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
                                                    u.role === 'responsable_direction_regionale' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                                                    u.role === 'responsable_cdc' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                                                    u.role === 'responsable_formation' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                                                    'bg-orange-100 text-orange-700 border border-orange-200'
                                                }`}>
                                                    {roleLabels[u.role] || u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-[12px] font-bold text-slate-400">
                                                {new Date(u.created_at).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link to={`/admin/users/${u.id}`} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-400 hover:text-[#005aa3] transition-all">
                                                        <span className="material-symbols-outlined text-lg">visibility</span>
                                                    </Link>
                                                    <Link to={`/admin/users/edit/${u.id}`} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-400 hover:text-[#005aa3] transition-all">
                                                        <span className="material-symbols-outlined text-lg">edit</span>
                                                    </Link>
                                                    <button 
                                                        onClick={() => setDeleteModal({ isOpen: true, userId: u.id })}
                                                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <span className="material-symbols-outlined text-lg">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="6" className="px-8 py-12 text-center text-slate-400 font-medium italic">
                                                Aucun utilisateur trouvé.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Pagination Section */}
                        {pagination && pagination.last_page > 1 && (
                            <div className="bg-slate-50/50 px-8 py-4 border-t border-slate-100 flex items-center justify-between">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Affichage de {pagination.from} à {pagination.to} sur {pagination.total} utilisateurs
                                </p>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => handleParamChange('page', params.page - 1)}
                                        disabled={params.page === 1}
                                        className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:text-[#005aa3] hover:border-[#005aa3] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                    >
                                        <span className="material-symbols-outlined text-lg">chevron_left</span>
                                    </button>
                                    
                                    {[...Array(pagination.last_page)].map((_, i) => (
                                        <button 
                                            key={i + 1}
                                            onClick={() => handleParamChange('page', i + 1)}
                                            className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${params.page === i + 1 ? 'bg-[#005aa3] text-white shadow-lg shadow-[#005aa3]/20' : 'bg-white border border-slate-200 text-slate-600 hover:border-[#005aa3] hover:text-[#005aa3]'}`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}

                                    <button 
                                        onClick={() => handleParamChange('page', params.page + 1)}
                                        disabled={params.page === pagination.last_page}
                                        className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:text-[#005aa3] hover:border-[#005aa3] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                    >
                                        <span className="material-symbols-outlined text-lg">chevron_right</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
 
            {/* Delete Confirmation Modal */}
            {deleteModal.isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setDeleteModal({ isOpen: false, userId: null })}></div>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="material-symbols-outlined text-red-500 text-4xl">delete_forever</span>
                            </div>
                            <h3 className="text-2xl font-black text-slate-800 mb-2">Confirmer la suppression</h3>
                            <p className="text-slate-500 font-medium">Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible et supprimera toutes les données associées.</p>
                        </div>
                        <div className="p-6 bg-slate-50 flex gap-3">
                            <button 
                                onClick={() => setDeleteModal({ isOpen: false, userId: null })}
                                className="flex-1 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all active:scale-95"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={handleDelete}
                                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200 hover:bg-red-700 transition-all active:scale-95"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UsersAdmin;
