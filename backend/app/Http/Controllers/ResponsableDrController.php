<?php

namespace App\Http\Controllers;

use App\Models\Formation;
use App\Models\Animation;
use App\Models\Participation;
use App\Models\Absence;
use App\Models\Evaluation;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ResponsableDrController extends Controller
{
    /**
     * Récupère les formations appartenant à la direction régionale du Responsable DR authentifié.
     */
    public function getFormations(Request $request)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['message' => 'Aucun utilisateur ou Responsable DR trouvé'], 404);
        }

        // On récupère le Responsable DR associé à l'utilisateur
        $responsableDr = $user->responsableDr;

        if (!$responsableDr) {
            return response()->json(['message' => 'Utilisateur n\'est pas un Responsable DR'], 403);
        }

        $drId = $responsableDr->direction_regionale_id;

        // Requête de base pour les formations de la DR
        // On ne récupère que les formations VALIDÉES
        $query = Formation::query()
            ->where('status', 'validée')
            ->whereIn('responsable_cdc_id', function ($q) use ($drId) {
                $q->select('id')
                    ->from('responsable_cdcs')
                    ->whereIn('cdc_id', function ($q2) use ($drId) {
                        $q2->select('cdc_id')
                            ->from('etablissements')
                            ->where('direction_regionale_id', $drId);
                    });
            })
            ->with(['responsableCdc.utilisateur', 'responsableCdc.cdc', 'themes'])
            ->withCount('themes');

        // Filtres
        if ($request->filled('search')) {
            $query->where('titre', 'like', '%' . $request->search . '%');
        }

        if ($request->filled('cdc_id')) {
            $query->whereIn('responsable_cdc_id', function ($q) use ($request) {
                $q->select('id')
                    ->from('responsable_cdcs')
                    ->where('cdc_id', $request->cdc_id);
            });
        }

        // Filtre de statut (le statut visuel demandé par l'utilisateur)
        if ($request->filled('status')) {
            $today = now()->toDateString();
            $status = str_replace(' ', '_', $request->status);
            
            if ($status === 'planifiée') {
                $query->where('date_debut', '>', $today);
            } elseif ($status === 'en_cours') {
                $query->where('date_debut', '<=', $today)
                      ->where('date_fin', '>=', $today);
            } elseif ($status === 'terminée') {
                $query->where('date_fin', '<', $today);
            }
        }

        if ($request->filled('date_debut')) {
            $query->where('date_debut', '>=', $request->date_debut);
        }

        if ($request->filled('date_fin')) {
            $query->where('date_fin', '<=', $request->date_fin);
        }

        // Tri dynamique
        if ($request->filled('sort')) {
            switch ($request->sort) {
                case 'date_asc':
                    $query->orderBy('date_debut', 'asc');
                    break;
                case 'date_desc':
                    $query->orderBy('date_debut', 'desc');
                    break;
                case 'themes_asc':
                    $query->orderBy('themes_count', 'asc');
                    break;
                case 'themes_desc':
                    $query->orderBy('themes_count', 'desc');
                    break;
                default:
                    $query->orderBy('date_debut', 'desc');
                    break;
            }
        } else {
            $query->orderBy('date_debut', 'desc');
        }

        // Cas spécial pour le tri par taux d'absence (calculé dynamiquement)
        if ($request->sort === 'absence_asc' || $request->sort === 'absence_desc') {
            $allFormations = $query->get();
            
            $allFormations->transform(function ($formation) {
                $today = now()->toDateString();
                // État visuel
                if ($today < $formation->date_debut) {
                    $formation->etat_visuel = 'planifiée';
                } elseif ($today >= $formation->date_debut && $today <= $formation->date_fin) {
                    $formation->etat_visuel = 'en cours';
                } else {
                    $formation->etat_visuel = 'terminée';
                }

                $totalExpected = 0;
                $totalAbsences = 0;
                foreach ($formation->themes as $theme) {
                    $participantsCount = $theme->participations()->count();
                    $startDate = \Carbon\Carbon::parse($theme->date_debut);
                    $endDate = \Carbon\Carbon::parse($theme->date_fin);
                    $duration = $startDate->diffInDays($endDate) + 1;
                    $totalExpected += ($participantsCount * $duration);
                    $totalAbsences += \App\Models\Absence::where('theme_id', $theme->id)->count();
                }
                $formation->taux_absence = $totalExpected > 0 ? round(($totalAbsences / $totalExpected) * 100, 2) : 0;
                $formation->themes_count = $formation->themes->count();
                return $formation;
            });

            if ($request->sort === 'absence_asc') {
                $sorted = $allFormations->sortBy('taux_absence');
            } else {
                $sorted = $allFormations->sortByDesc('taux_absence');
            }

            $page = $request->get('page', 1);
            $perPage = 8;
            $formations = new \Illuminate\Pagination\LengthAwarePaginator(
                $sorted->forPage($page, $perPage)->values(),
                $sorted->count(),
                $perPage,
                $page,
                ['path' => $request->url(), 'query' => $request->query()]
            );
        } else {
            // Pagination normale pour les autres tris
            $formations = $query->paginate(8);

            // On ajoute l'état calculé et le taux d'absence à chaque formation de la page
            $formations->getCollection()->transform(function ($formation) {
                $today = now()->toDateString();
                
                // État visuel
                if ($today < $formation->date_debut) {
                    $formation->etat_visuel = 'planifiée';
                } elseif ($today >= $formation->date_debut && $today <= $formation->date_fin) {
                    $formation->etat_visuel = 'en cours';
                } else {
                    $formation->etat_visuel = 'terminée';
                }

                // Calcul du taux d'absence
                $totalExpected = 0;
                $totalAbsences = 0;

                foreach ($formation->themes as $theme) {
                    $participantsCount = $theme->participations()->count();
                    $startDate = \Carbon\Carbon::parse($theme->date_debut);
                    $endDate = \Carbon\Carbon::parse($theme->date_fin);
                    $duration = $startDate->diffInDays($endDate) + 1;
                    
                    $totalExpected += ($participantsCount * $duration);
                    $totalAbsences += \App\Models\Absence::where('theme_id', $theme->id)->count();
                }

                $formation->taux_absence = $totalExpected > 0 ? round(($totalAbsences / $totalExpected) * 100, 2) : 0;
                return $formation;
            });
        }

        return response()->json($formations);
    }

    /**
     * Récupère les CDC appartenant à la direction régionale du Responsable DR.
     */
    public function getCdcs(Request $request)
    {
        $user = $request->user();
        
        if (!$user || !$user->responsableDr) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $drId = $user->responsableDr->direction_regionale_id;

        $cdcs = \App\Models\Cdc::whereIn('id', function ($q) use ($drId) {
            $q->select('cdc_id')
                ->from('etablissements')
                ->where('direction_regionale_id', $drId);
        })->get();

        return response()->json($cdcs);
    }

    /**
     * Récupère le profil de l'utilisateur connecté (ou le premier Responsable DR par défaut).
     */
    public function getProfile(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        // Charger explicitement la direction régionale pour avoir le nom de la région
        $user->load('responsableDr.directionRegionale');

        return response()->json($user);
    }

    /**
     * Change le mot de passe de l'utilisateur.
     */
    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        if (!\Illuminate\Support\Facades\Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => "L'ancien mot de passe est incorrect"], 422);
        }

        $user->password = \Illuminate\Support\Facades\Hash::make($request->new_password);
        $user->save();

        return response()->json(['message' => 'Mot de passe modifié avec succès']);
    }
    /**
     * Récupère les détails complets d'une formation spécifique.
     */
    public function getFormationDetails(Request $request, $id)
    {
        $formation = Formation::with([
            'responsableCdc.cdc',
            'responsableCdc.utilisateur',
            'responsableFormation.utilisateur',
            'themes.centreFormation',
            'themes.centreHebergement',
            'themes.animations.formateur.utilisateur',
            'themes.animations.formateur.etablissement.cdc',
            'themes.participations.formateur.utilisateur',
            'themes.participations.formateur.etablissement.cdc'
        ])->find($id);

        if (!$formation) {
            return response()->json(['message' => 'Formation non trouvée'], 404);
        }

        $today = now()->toDateString();
        $startDate = \Carbon\Carbon::parse($formation->date_debut);
        $endDate = \Carbon\Carbon::parse($formation->date_fin);

        // 1. État visuel
        if ($today < $formation->date_debut) {
            $formation->etat_visuel = 'planifiée';
        } elseif ($today >= $formation->date_debut && $today <= $formation->date_fin) {
            $formation->etat_visuel = 'en cours';
        } else {
            $formation->etat_visuel = 'terminée';
        }

        // 2. Statistiques Globales
        $themeIds = $formation->themes->pluck('id');
        
        // Durée en mois
        $formation->duree_mois = $startDate->diffInMonths($endDate) ?: 1;
        
        // Note moyenne
        $formation->note_moyenne = round(\App\Models\Evaluation::whereIn('theme_id', $themeIds)->avg('note') ?: 0, 1);
        
        // Participants uniques
        $formation->participants_count = \App\Models\Participation::whereIn('theme_id', $themeIds)
            ->distinct('formateur_id')
            ->count();
            
        // Animateurs uniques
        $formation->animateurs_count = \App\Models\Animation::whereIn('theme_id', $themeIds)
            ->distinct('formateur_id')
            ->count();

        // Taux d'absence et complétion
        $totalExpected = 0;
        $totalAbsences = 0;
        $themesTermines = 0;

        foreach ($formation->themes as $theme) {
            $participantsCount = $theme->participations()->count();
            $themeStart = \Carbon\Carbon::parse($theme->date_debut);
            $themeEnd = \Carbon\Carbon::parse($theme->date_fin);
            $duration = $themeStart->diffInDays($themeEnd) + 1;
            
            $themeExpected = ($participantsCount * $duration);
            $themeAbsences = \App\Models\Absence::where('theme_id', $theme->id)->count();
            $theme->taux_absence = $themeExpected > 0 ? round(($themeAbsences / $themeExpected) * 100, 1) : 0;
            $theme->absences_count = $themeAbsences;

            $totalExpected += $themeExpected;
            $totalAbsences += $themeAbsences;

            if ($today > $theme->date_fin) {
                $themesTermines++;
                $theme->etat_visuel = 'terminée';
            } elseif ($today >= $theme->date_debut && $today <= $theme->date_fin) {
                $theme->etat_visuel = 'en cours';
            } else {
                $theme->etat_visuel = 'planifiée';
            }

            // Infos spécifiques au thème pour l'UI
            $theme->animateurs_count = $theme->animations()->count();
            $theme->participants_count = $participantsCount;
        }

        $formation->taux_absence = $totalExpected > 0 ? round(($totalAbsences / $totalExpected) * 100, 1) : 0;
        $formation->absences_count = $totalAbsences;
        $formation->taux_completion = $formation->themes->count() > 0 
            ? round(($themesTermines / $formation->themes->count()) * 100, 0) 
            : 0;

        return response()->json($formation);
    }
    /**
     * Récupère les détails complets d'un thème spécifique.
     */
    public function getThemeDetails(Request $request, $formationId, $themeId)
    {
        $theme = \App\Models\Theme::with([
            'formation',
            'centreFormation',
            'centreHebergement',
            'animations.formateur.utilisateur',
            'animations.formateur.etablissement.cdc',
            'participations.formateur.utilisateur',
            'participations.formateur.etablissement.cdc',
            'evaluations.formateur.utilisateur'
        ])->where('formation_id', $formationId)->find($themeId);

        if (!$theme) {
            return response()->json(['message' => 'Thème non trouvé'], 404);
        }

        // 1. Statistiques du thème
        $participantsCount = $theme->participations->count();
        $startDate = \Carbon\Carbon::parse($theme->date_debut);
        $endDate = \Carbon\Carbon::parse($theme->date_fin);
        $duration = $startDate->diffInDays($endDate) + 1;

        $themeExpected = ($participantsCount * $duration);
        $themeAbsences = \App\Models\Absence::where('theme_id', $theme->id)->count();
        
        $theme->taux_absence = $themeExpected > 0 ? round(($themeAbsences / $themeExpected) * 100, 1) : 0;
        $theme->absences_count = $themeAbsences;
        $theme->note_moyenne = round($theme->evaluations->avg('note') ?: 0, 1);
        $theme->animateurs_count = $theme->animations->count();
        $theme->participants_count = $participantsCount;

        // 2. Dernier avis reçu
        $theme->dernier_avis = $theme->evaluations()->with('formateur.utilisateur')->latest()->first();

        return response()->json($theme);
    }

    public function getAbsences(Request $request, $id)
    {
        $query = \App\Models\Absence::whereHas('theme', function($q) use ($id) {
            $q->where('formation_id', $id);
        })->with(['formateur.utilisateur', 'theme']);

        // Filtrage par thème
        if ($request->has('theme_id') && $request->theme_id != 'all' && $request->theme_id != '') {
            $query->where('theme_id', $request->theme_id);
        }

        // Filtrage par date
        if ($request->has('date') && $request->date != '') {
            $query->whereDate('date', $request->date);
        }

        // Recherche par nom/prénom/matricule
        if ($request->has('search') && $request->search != '') {
            $search = $request->search;
            $query->whereHas('formateur.utilisateur', function($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('matricule', 'like', "%{$search}%");
            });
        }

        // Tri
        $sort = $request->get('sort', 'default');
        switch ($sort) {
            case 'date_asc':
                $query->orderBy('date', 'asc');
                break;
            case 'date_desc':
                $query->orderBy('date', 'desc');
                break;
            case 'name_asc':
                $query->join('formateurs', 'absences.formateur_id', '=', 'formateurs.id')
                      ->join('users', 'formateurs.utilisateur_id', '=', 'users.id')
                      ->orderBy('users.nom', 'asc')
                      ->select('absences.*');
                break;
            case 'name_desc':
                $query->join('formateurs', 'absences.formateur_id', '=', 'formateurs.id')
                      ->join('users', 'formateurs.utilisateur_id', '=', 'users.id')
                      ->orderBy('users.nom', 'desc')
                      ->select('absences.*');
                break;
            default:
                $query->orderBy('date', 'desc');
                break;
        }

        if ($request->has('export')) {
            return response()->json($query->get());
        }

        $absences = $query->paginate(10);

        return response()->json($absences);
    }

    /**
     * Récupère les données consolidées pour le tableau de bord du Responsable DR.
     */
    public function getDashboardData(Request $request)
    {
        $user = $request->user();
        
        if (!$user || !$user->responsableDr) {
            return response()->json(['message' => 'Utilisateur non autorisé ou non responsable DR'], 403);
        }

        $drId = $user->responsableDr->direction_regionale_id;
        $year = now()->year;
        $today = now()->toDateString();

        // Requête de base filtrée par DR (uniquement formations validées)
        $drFormationsQuery = Formation::where('status', 'validée')
            ->whereIn('responsable_cdc_id', function ($q) use ($drId) {
                $q->select('id')
                    ->from('responsable_cdcs')
                    ->whereIn('cdc_id', function ($q2) use ($drId) {
                        $q2->select('cdc_id')
                            ->from('etablissements')
                            ->where('direction_regionale_id', $drId);
                    });
            });

        // 1. Cartes de statistiques (Stat Cards)
        $totalFormationsYear = (clone $drFormationsQuery)->whereYear('date_debut', $year)->count();
        $enCours = (clone $drFormationsQuery)->where('date_debut', '<=', $today)->where('date_fin', '>=', $today)->count();
        $terminees = (clone $drFormationsQuery)->where('date_fin', '<', $today)->whereYear('date_fin', $year)->count();
        $planifiees = (clone $drFormationsQuery)->where('date_debut', '>', $today)->count();

        // 2. Données du graphique (Nombre de formations sur les 6 derniers mois)
        $chartData = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $month = $date->month;
            $monthYear = $date->year;
            
            // Formatage du nom du mois (ex: JAN, FEV...)
            $monthName = strtoupper(substr($date->translatedFormat('F'), 0, 3));
            
            $count = (clone $drFormationsQuery)
                ->whereMonth('date_debut', $month)
                ->whereYear('date_debut', $monthYear)
                ->count();
            
            $chartData[] = [
                'name' => $monthName,
                'value' => $count
            ];
        }

        // 3. Statistiques Formateurs (Animateurs & Participants distincts)
        $formationIds = (clone $drFormationsQuery)->pluck('id');
        $themeIds = \App\Models\Theme::whereIn('formation_id', $formationIds)->pluck('id');

        $animateursCount = Animation::whereIn('theme_id', $themeIds)->distinct('formateur_id')->count();
        $participantsCount = Participation::whereIn('theme_id', $themeIds)->distinct('formateur_id')->count();

        // 4. Analytics (Absences et Satisfaction)
        $absencesCount = Absence::whereIn('theme_id', $themeIds)->whereYear('date', $year)->count();
        $satisfaction = Evaluation::whereIn('theme_id', $themeIds)->avg('note') ?: 0;

        // 5. Formations en cours et à venir (Tableau du bas - top 3)
        $upcomingFormations = (clone $drFormationsQuery)
            ->where('date_fin', '>=', $today)
            ->with(['responsableCdc.cdc'])
            ->orderBy('date_debut', 'asc')
            ->limit(3)
            ->get()
            ->map(function($f) use ($today) {
                $statusLabel = 'Démarre bientôt';
                if ($f->date_debut <= $today && $f->date_fin >= $today) {
                    $statusLabel = 'En cours';
                }
                return [
                    'id' => $f->id,
                    'titre' => $f->titre,
                    'cdc' => $f->responsableCdc?->cdc?->nom,
                    'date_debut' => Carbon::parse($f->date_debut)->translatedFormat('d F Y'),
                    'status' => $statusLabel
                ];
            });

        return response()->json([
            'stats' => [
                'total' => $totalFormationsYear,
                'en_cours' => $enCours,
                'terminees' => $terminees,
                'planifiees' => $planifiees
            ],
            'chart' => $chartData,
            'formateurs' => [
                'animateurs' => $animateursCount,
                'participants' => $participantsCount
            ],
            'analytics' => [
                'absences' => $absencesCount,
                'satisfaction' => round($satisfaction, 1)
            ],
            'upcoming' => $upcomingFormations
        ]);
    }
}
