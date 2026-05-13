import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import AdminNavbar from '../components/AdminNavbar';
import { getUserDetails, getAdminProfile, deleteUser } from '../services/api';

const UserDetailsAdmin = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [userRes, adminRes] = await Promise.all([
                    getUserDetails(id),
                    getAdminProfile()
                ]);
                setUser(userRes.data);
                setAdmin(adminRes.data);
            } catch (error) {
                console.error("Erreur lors du chargement des données", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const handleDelete = async () => {
        try {
            await deleteUser(id);
            navigate('/admin/users');
        } catch (error) {
            console.error("Erreur suppression", error);
            alert("Une erreur est survenue lors de la suppression.");
        }
    };

    const roleLabels = {
        'admin': 'Administrateur',
        'responsable_formation': 'Responsable Formation',
        'responsable_cdc': 'Responsable CDC',
        'responsable_direction_regionale': 'Responsable DR',
        'formateur': 'Formateur'
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-[#faf8ff]">
                <AdminSidebar />
                <main className="ml-64 flex-1">
                    <AdminNavbar user={admin} />
                    <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                        <div className="w-12 h-12 border-4 border-[#005aa3] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </main>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex min-h-screen bg-[#faf8ff]">
                <AdminSidebar />
                <main className="ml-64 flex-1">
                    <AdminNavbar user={admin} />
                    <div className="p-8 text-center text-red-600 font-bold">Utilisateur non trouvé.</div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <AdminSidebar />
            <main className="ml-64 flex-1">
                <AdminNavbar user={admin} title="Gestion des utilisateurs" />
                
                <div className="pt-24 pb-12 px-8 max-w-[1280px] mx-auto space-y-8 animate-in fade-in duration-500">
                    {/* Header & Breadcrumbs */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <nav className="flex items-center gap-2 text-slate-500 mb-2">
                                <Link to="/admin/users" className="text-sm font-semibold hover:text-[#005aa3]">Utilisateurs</Link>
                                <span className="material-symbols-outlined text-sm">chevron_right</span>
                                <span className="text-sm font-semibold text-[#005aa3]">{user.matricule}</span>
                            </nav>
                            <h2 className="text-3xl font-black text-[#005aa3]">Détails de l'utilisateur</h2>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link to={`/admin/users/edit/${user.id}`} className="flex items-center gap-2 px-6 py-2.5 bg-[#005aa3] text-white rounded-xl font-bold shadow-lg shadow-blue-900/10 hover:opacity-90 transition-all active:scale-95">
                                <span className="material-symbols-outlined text-[20px]">edit</span>
                                Modifier
                            </Link>
                            <button 
                                onClick={() => setDeleteModalOpen(true)}
                                className="flex items-center gap-2 px-6 py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-600 hover:text-white transition-all active:scale-95"
                            >
                                <span className="material-symbols-outlined text-[20px]">delete</span>
                                Supprimer
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Info Sections */}
                        <div className="lg:col-span-12 space-y-8">
                            
                            {/* Personal Info Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                                <div className="px-8 py-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-[#005aa3]">
                                        <span className="material-symbols-outlined">person</span>
                                        <h3 className="font-bold text-lg">Informations personnelles</h3>
                                    </div>
                                    <span className="material-symbols-outlined text-slate-300" title="Données certifiées">verified_user</span>
                                </div>
                                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-1.5">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Matricule</label>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                            {user.matricule}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Professionnel</label>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                            {user.email}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom</label>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700 uppercase">
                                            {user.nom}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Prénom</label>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700 uppercase">
                                            {user.prenom}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Date de naissance</label>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                            {user.date_naissance ? new Date(user.date_naissance).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Non renseignée'}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Compte créé le</label>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                            {new Date(user.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Professional Info Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                                <div className="px-8 py-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-[#005aa3]">
                                        <span className="material-symbols-outlined">work</span>
                                        <h3 className="font-bold text-lg">Informations professionnelles</h3>
                                    </div>
                                    <span className="material-symbols-outlined text-slate-300">assignment_ind</span>
                                </div>
                                <div className="p-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-1.5">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Rôle principal</label>
                                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
                                                <span className={`w-2.5 h-2.5 rounded-full ${
                                                    user.role === 'admin' ? 'bg-purple-500' :
                                                    user.role === 'responsable_direction_regionale' ? 'bg-blue-500' :
                                                    user.role === 'responsable_cdc' ? 'bg-emerald-500' :
                                                    user.role === 'responsable_formation' ? 'bg-amber-500' :
                                                    'bg-orange-500'
                                                }`}></span>
                                                <span className="font-bold text-slate-700">{roleLabels[user.role]}</span>
                                            </div>
                                        </div>

                                        {/* Dynamic Content based on Role */}
                                        {user.role === 'responsable_direction_regionale' && user.responsable_dr && (
                                            <div className="space-y-1.5">
                                                <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Direction Régionale</label>
                                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                                    {user.responsable_dr.direction_regionale?.region || 'Non définie'}
                                                </div>
                                            </div>
                                        )}

                                        {user.role === 'responsable_cdc' && user.responsable_cdc && (
                                            <div className="space-y-1.5">
                                                <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">CDC Rattaché</label>
                                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                                    {user.responsable_cdc.cdc?.nom || 'Non défini'}
                                                </div>
                                            </div>
                                        )}

                                        {user.role === 'formateur' && user.formateur && (
                                            <>
                                                <div className="space-y-1.5">
                                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Direction Régionale</label>
                                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                                        {user.formateur.etablissement?.direction_regionale?.region || 'N/A'}
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">CDC de rattachement</label>
                                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                                        {user.formateur.etablissement?.cdc?.nom || 'N/A'}
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Établissement de rattachement</label>
                                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-bold text-slate-700">
                                                        {`${user.formateur.etablissement?.nom} - ` || 'Non défini'}
                                                        {user.formateur.etablissement?.ville ? user.formateur.etablissement.ville : ''}
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
 
            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setDeleteModalOpen(false)}></div>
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
                                onClick={() => setDeleteModalOpen(false)}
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

export default UserDetailsAdmin;
