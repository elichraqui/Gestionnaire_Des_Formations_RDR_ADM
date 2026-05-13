import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import AdminNavbar from '../components/AdminNavbar';
import { getUserDetails, updateUser, getCreationOptions, getAdminProfile } from '../services/api';

const EditUserAdmin = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [admin, setAdmin] = useState(null);
    const [creationOptions, setCreationOptions] = useState({ regions: [], cdcs: [], cdcs_with_etablissements: [] });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});

    // État spécifique pour le filtrage CDC -> Établissement (Formateur)
    const [selectedCdcId, setSelectedCdcId] = useState('');

    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        password: '',
        role: '',
        date_naissance: '',
        cdc_id: '',
        direction_regionale_id: '',
        etablissement_id: ''
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adminRes, optionsRes, userRes] = await Promise.all([
                    getAdminProfile(),
                    getCreationOptions(),
                    getUserDetails(id)
                ]);
                
                setAdmin(adminRes.data);
                setCreationOptions(optionsRes.data);
                
                const user = userRes.data;
                const mappedData = {
                    nom: user.nom,
                    prenom: user.prenom,
                    email: user.email,
                    password: '', // On ne pré-remplit pas le mot de passe
                    role: user.role,
                    date_naissance: user.date_naissance || '',
                    cdc_id: user.responsable_cdc?.cdc_id || '',
                    direction_regionale_id: user.responsable_dr?.direction_regionale_id || '',
                    etablissement_id: user.formateur?.etablissement_id || ''
                };
                
                setFormData(mappedData);

                // Si c'est un formateur, on tente de retrouver son CDC pour le filtre séquentiel
                if (user.role === 'formateur' && user.formateur?.etablissement?.cdc_id) {
                    setSelectedCdcId(user.formateur.etablissement.cdc_id);
                }

            } catch (error) {
                console.error("Erreur chargement données", error);
                alert("Impossible de charger les informations de l'utilisateur.");
                navigate('/admin/users');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErrors({});

        try {
            await updateUser(id, formData);
            navigate('/admin/users');
        } catch (error) {
            if (error.response && error.response.status === 422) {
                setErrors(error.response.data.errors);
            } else {
                alert("Une erreur est survenue lors de la mise à jour.");
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-[#faf8ff] items-center justify-center">
                <div className="w-12 h-12 border-4 border-[#005aa3] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#faf8ff]">
            <AdminSidebar />
            <main className="ml-64 flex-1">
                <AdminNavbar user={admin} title="Gestion des utilisateurs" />

                <div className="pt-24 pb-12 px-8 max-w-[1000px] mx-auto space-y-8 animate-in fade-in duration-500">
                    <div>
                        <h2 className="text-3xl font-black text-[#005aa3]">Modifier l'utilisateur</h2>
                        <p className="text-slate-500 font-medium mt-1">Mettez à jour les informations de <span className="text-[#005aa3] font-bold">{formData.nom} {formData.prenom}</span>.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section: Informations de base */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
                            <div className="flex items-center gap-3 text-[#005aa3] mb-2">
                                <span className="material-symbols-outlined">person</span>
                                <h3 className="font-bold text-lg">Informations de base</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Professionnel</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.email ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Nouveau mot de passe (optionnel)</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Laisser vide pour ne pas changer"
                                        className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.password ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                    />
                                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password[0]}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom</label>
                                    <input
                                        type="text"
                                        name="nom"
                                        value={formData.nom}
                                        onChange={handleChange}
                                        className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.nom ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                    />
                                    {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom[0]}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Prénom</label>
                                    <input
                                        type="text"
                                        name="prenom"
                                        value={formData.prenom}
                                        onChange={handleChange}
                                        className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.prenom ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                    />
                                    {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom[0]}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Date de naissance</label>
                                    <input
                                        type="date"
                                        name="date_naissance"
                                        value={formData.date_naissance}
                                        onChange={handleChange}
                                        className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.date_naissance ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                    />
                                    {errors.date_naissance && <p className="text-red-500 text-xs mt-1">{errors.date_naissance[0]}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Section: Rôle et Affectation */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
                            <div className="flex items-center gap-3 text-[#005aa3] mb-2">
                                <span className="material-symbols-outlined">badge</span>
                                <h3 className="font-bold text-lg">Rôle et Affectation</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 opacity-60">
                                    <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Rôle (Non modifiable)</label>
                                    <select
                                        name="role"
                                        value={formData.role}
                                        disabled
                                        className="w-full bg-slate-100 border-slate-200 rounded-xl text-sm font-bold p-3 cursor-not-allowed"
                                    >
                                        <option value="admin">Administrateur</option>
                                        <option value="responsable_formation">Responsable Formation</option>
                                        <option value="responsable_cdc">Responsable CDC</option>
                                        <option value="responsable_direction_regionale">Responsable DR</option>
                                        <option value="formateur">Formateur</option>
                                    </select>
                                </div>

                                {/* Dynamic Fields based on Role */}
                                {formData.role === 'responsable_cdc' && (
                                    <div className="space-y-2 animate-in slide-in-from-left duration-300">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">CDC de rattachement</label>
                                        <select
                                            name="cdc_id"
                                            value={formData.cdc_id}
                                            onChange={handleChange}
                                            className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.cdc_id ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                        >
                                            <option value="">Sélectionnez un CDC</option>
                                            {creationOptions.cdcs.map(cdc => (
                                                <option key={cdc.id} value={cdc.id}>{cdc.nom}</option>
                                            ))}
                                        </select>
                                        {errors.cdc_id && <p className="text-red-500 text-xs mt-1">Le CDC est requis.</p>}
                                    </div>
                                )}

                                {formData.role === 'responsable_direction_regionale' && (
                                    <div className="space-y-2 animate-in slide-in-from-left duration-300">
                                        <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Direction Régionale</label>
                                        <select
                                            name="direction_regionale_id"
                                            value={formData.direction_regionale_id}
                                            onChange={handleChange}
                                            className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.direction_regionale_id ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                        >
                                            <option value="">Sélectionnez une DR</option>
                                            {creationOptions.regions.map(reg => (
                                                <option key={reg.id} value={reg.id}>{reg.region}</option>
                                            ))}
                                        </select>
                                        {errors.direction_regionale_id && <p className="text-red-500 text-xs mt-1">La Direction Régionale est requise.</p>}
                                    </div>
                                )}

                                {formData.role === 'formateur' && (
                                    <>
                                        <div className="space-y-2 animate-in slide-in-from-left duration-300">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Choisir un CDC</label>
                                            <select
                                                value={selectedCdcId}
                                                onChange={(e) => {
                                                    setSelectedCdcId(e.target.value);
                                                    setFormData(prev => ({ ...prev, etablissement_id: '' }));
                                                }}
                                                className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all"
                                            >
                                                <option value="">Tous les CDC</option>
                                                {creationOptions.cdcs_with_etablissements.map(cdc => (
                                                    <option key={cdc.id} value={cdc.id}>{cdc.nom}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2 animate-in slide-in-from-left duration-300">
                                            <label className="text-[12px] font-black text-slate-400 uppercase tracking-widest ml-1">Établissement</label>
                                            <select
                                                name="etablissement_id"
                                                value={formData.etablissement_id}
                                                onChange={handleChange}
                                                className={`w-full bg-slate-50 border-slate-100 rounded-xl text-sm font-semibold p-3 focus:ring-[#005aa3] focus:border-[#005aa3] transition-all ${errors.etablissement_id ? 'border-red-500 ring-1 ring-red-500' : ''}`}
                                            >
                                                <option value="">Sélectionnez un établissement</option>
                                                {creationOptions.cdcs_with_etablissements
                                                    .filter(cdc => !selectedCdcId || cdc.id == selectedCdcId)
                                                    .map(cdc => (
                                                        <optgroup key={cdc.id} label={cdc.nom}>
                                                            {cdc.etablissements.map(etab => (
                                                                <option key={etab.id} value={etab.id}>{etab.nom} - {etab.ville}</option>
                                                            ))}
                                                        </optgroup>
                                                    ))
                                                }
                                            </select>
                                            {errors.etablissement_id && <p className="text-red-500 text-xs mt-1">L'établissement est requis.</p>}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/admin/users')}
                                className="px-8 py-3 bg-white text-slate-600 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-8 py-3 bg-[#005aa3] text-white rounded-xl font-bold shadow-lg shadow-blue-900/10 hover:opacity-90 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
                            >
                                {saving ? (
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                ) : (
                                    <span className="material-symbols-outlined">save</span>
                                )}
                                Mettre à jour
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default EditUserAdmin;
