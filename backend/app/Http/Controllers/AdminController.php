<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    /**
     * Récupère la liste des utilisateurs avec recherche, filtrage, tri et pagination.
     */
    public function getUsers(Request $request)
    {
        $query = User::query()->where('id', '!=', $request->user()->id);

        // 1. Recherche par nom, prénom, email ou matricule
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('matricule', 'like', "%{$search}%");
            });
        }

        // 2. Filtrage par Rôle
        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        // 3. Filtrage par Région (via Direction Régionale)
        if ($request->filled('region_id')) {
            $regionId = $request->region_id;
            $query->where(function($q) use ($regionId) {
                // Pour les Responsables DR
                $q->whereHas('responsableDr', function($q2) use ($regionId) {
                    $q2->where('direction_regionale_id', $regionId);
                })
                // Pour les Formateurs (via établissement)
                ->orWhereHas('formateur.etablissement', function($q2) use ($regionId) {
                    $q2->where('direction_regionale_id', $regionId);
                });
            });
        }

        // 4. Filtrage par CDC
        if ($request->filled('cdc_id')) {
            $cdcId = $request->cdc_id;
            $query->where(function($q) use ($cdcId) {
                // Pour les Responsables CDC
                $q->whereHas('responsableCdc', function($q2) use ($cdcId) {
                    $q2->where('cdc_id', $cdcId);
                })
                // Pour les Formateurs (via établissement)
                ->orWhereHas('formateur.etablissement', function($q2) use ($cdcId) {
                    $q2->where('cdc_id', $cdcId);
                });
            });
        }

        // 4b. Filtrage par Établissement
        if ($request->filled('etablissement_id')) {
            $etabId = $request->etablissement_id;
            $query->whereHas('formateur', function($q) use ($etabId) {
                $q->where('etablissement_id', $etabId);
            });
        }

        // 5. Filtrage par Date de Création
        if ($request->filled('date_creation')) {
            $query->whereDate('created_at', $request->date_creation);
        }

        // 6. Tri
        $sort = $request->get('sort', 'name_asc');
        switch ($sort) {
            case 'name_asc':
                $query->orderBy('nom', 'asc')->orderBy('prenom', 'asc');
                break;
            case 'name_desc':
                $query->orderBy('nom', 'desc')->orderBy('prenom', 'desc');
                break;
            case 'date_asc':
                $query->orderBy('created_at', 'asc');
                break;
            case 'date_desc':
                $query->orderBy('created_at', 'desc');
                break;
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }

        // 7. Pagination (10 utilisateurs par page)
        $users = $query->paginate(10);

        return response()->json($users);
    }

    /**
     * Récupère les détails d'un utilisateur spécifique.
     */
    public function getUserDetails($id)
    {
        $user = \App\Models\User::findOrFail($id);

        switch ($user->role) {
            case 'responsable_cdc':
                $user->load('responsableCdc.cdc');
                break;
            case 'responsable_direction_regionale':
                $user->load('responsableDr.directionRegionale');
                break;
            case 'formateur':
                $user->load(['formateur.etablissement.directionRegionale', 'formateur.etablissement.cdc']);
                break;
            // Pour admin et responsable_formation, pas de données supplémentaires requises
        }

        return response()->json($user);
    }

    /**
     * Récupère les options de filtrage (Régions, CDCs).
     */
    public function getFilterOptions()
    {
        return response()->json([
            'regions' => \App\Models\DirectionRegionale::all(),
            'cdcs' => \App\Models\Cdc::with('etablissements:id,nom,cdc_id')->get(),
            'roles' => [
                ['value' => 'admin', 'label' => 'Administrateur'],
                ['value' => 'responsable_formation', 'label' => 'Responsable Formation'],
                ['value' => 'responsable_cdc', 'label' => 'Responsable CDC'],
                ['value' => 'responsable_direction_regionale', 'label' => 'Responsable DR'],
                ['value' => 'formateur', 'label' => 'Formateur']
            ]
        ]);
    }
    /**
     * Récupère le profil de l'administrateur connecté.
     */
    public function getProfile(Request $request)
    {
        return response()->json($request->user());
    }
    /**
     * Crée un nouvel utilisateur.
     */
    public function store(Request $request)
    {
        // Nettoyer les données (transformer les chaînes vides en null)
        $data = array_map(function($value) {
            return $value === '' ? null : $value;
        }, $request->all());

        $validated = \Illuminate\Support\Facades\Validator::make($data, [
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
            'role' => 'required|string|in:admin,responsable_formation,responsable_cdc,responsable_direction_regionale,formateur',
            'date_naissance' => 'required|date', // Rendu obligatoire car non-nullable en DB
            'cdc_id' => 'nullable|required_if:role,responsable_cdc|exists:cdcs,id',
            'direction_regionale_id' => 'nullable|required_if:role,responsable_direction_regionale|exists:direction_regionales,id',
            'etablissement_id' => 'nullable|required_if:role,formateur|exists:etablissements,id',
        ])->validate();

        return \Illuminate\Support\Facades\DB::transaction(function() use ($validated) {
            $user = \App\Models\User::create([
                'matricule' => uniqid('TEMP_'), // Valeur temporaire unique
                'nom' => $validated['nom'],
                'prenom' => $validated['prenom'],
                'email' => $validated['email'],
                'password' => \Illuminate\Support\Facades\Hash::make($validated['password']),
                'role' => $validated['role'],
                'date_naissance' => $validated['date_naissance'] ?? null,
            ]);

            // Le matricule prend la valeur de l'ID
            $user->matricule = $user->id;
            $user->save();

            switch ($validated['role']) {
                case 'responsable_cdc':
                    \App\Models\ResponsableCdc::create([
                        'utilisateur_id' => $user->id,
                        'cdc_id' => $validated['cdc_id']
                    ]);
                    break;
                case 'responsable_direction_regionale':
                    \App\Models\ResponsableDr::create([
                        'utilisateur_id' => $user->id,
                        'direction_regionale_id' => $validated['direction_regionale_id']
                    ]);
                    break;
                case 'formateur':
                    \App\Models\Formateur::create([
                        'utilisateur_id' => $user->id,
                        'etablissement_id' => $validated['etablissement_id']
                    ]);
                    break;
                case 'responsable_formation':
                    \App\Models\ResponsableFormation::create([
                        'utilisateur_id' => $user->id
                    ]);
                    break;
            }

            return response()->json([
                'message' => 'Utilisateur créé avec succès',
                'user' => $user
            ], 201);
        });
    }
    /**
     * Met à jour un utilisateur existant.
     */
    public function update(Request $request, $id)
    {
        $user = \App\Models\User::findOrFail($id);

        // Nettoyer les données
        $data = array_map(function($value) {
            return $value === '' ? null : $value;
        }, $request->all());

        $validated = \Illuminate\Support\Facades\Validator::make($data, [
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'password' => 'nullable|min:6',
            'date_naissance' => 'required|date',
            'cdc_id' => 'nullable|required_if:role,responsable_cdc|exists:cdcs,id',
            'direction_regionale_id' => 'nullable|required_if:role,responsable_direction_regionale|exists:direction_regionales,id',
            'etablissement_id' => 'nullable|required_if:role,formateur|exists:etablissements,id',
        ])->validate();

        return \Illuminate\Support\Facades\DB::transaction(function() use ($validated, $user) {
            $updateData = [
                'nom' => $validated['nom'],
                'prenom' => $validated['prenom'],
                'email' => $validated['email'],
                'date_naissance' => $validated['date_naissance'],
            ];

            if (!empty($validated['password'])) {
                $updateData['password'] = \Illuminate\Support\Facades\Hash::make($validated['password']);
            }

            $user->update($updateData);

            // Mise à jour des tables d'affectation
            switch ($user->role) {
                case 'responsable_cdc':
                    \App\Models\ResponsableCdc::updateOrCreate(
                        ['utilisateur_id' => $user->id],
                        ['cdc_id' => $validated['cdc_id']]
                    );
                    break;
                case 'responsable_direction_regionale':
                    \App\Models\ResponsableDr::updateOrCreate(
                        ['utilisateur_id' => $user->id],
                        ['direction_regionale_id' => $validated['direction_regionale_id']]
                    );
                    break;
                case 'formateur':
                    \App\Models\Formateur::updateOrCreate(
                        ['utilisateur_id' => $user->id],
                        ['etablissement_id' => $validated['etablissement_id']]
                    );
                    break;
            }

            return response()->json([
                'message' => 'Utilisateur mis à jour avec succès',
                'user' => $user
            ]);
        });
    }

    /**
     * Récupère les options nécessaires à la création d'un utilisateur.
     */
    public function getCreationOptions()
    {
        return response()->json([
            'regions' => \App\Models\DirectionRegionale::all(),
            'cdcs' => \App\Models\Cdc::all(),
            'cdcs_with_etablissements' => \App\Models\Cdc::with('etablissements:id,nom,ville,cdc_id')->get()
        ]);
    }
    
    /**
     * Supprime un utilisateur.
     */
    public function destroy($id)
    {
        $user = \App\Models\User::findOrFail($id);
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé avec succès'
        ]);
    }

    /**
     * Change le mot de passe de l'administrateur.
     */
    public function changePassword(\Illuminate\Http\Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'password' => 'required|min:6|confirmed',
        ]);

        $admin = $request->user();

        if (!\Illuminate\Support\Facades\Hash::check($request->current_password, $admin->password)) {
            return response()->json([
                'message' => 'Le mot de passe actuel est incorrect.',
                'errors' => ['current_password' => ['Le mot de passe actuel est incorrect.']]
            ], 422);
        }

        $admin->update([
            'password' => \Illuminate\Support\Facades\Hash::make($request->password)
        ]);

        return response()->json(['message' => 'Mot de passe mis à jour avec succès']);
    }
}
