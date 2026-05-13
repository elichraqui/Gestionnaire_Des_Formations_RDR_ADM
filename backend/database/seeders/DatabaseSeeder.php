<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\DirectionRegionale;
use App\Models\Cdc;
use App\Models\Etablissement;
use App\Models\ResponsableDr;
use App\Models\ResponsableCdc;
use App\Models\ResponsableFormation;
use App\Models\Formation;
use App\Models\Theme;
use App\Models\CentreFormation;
use App\Models\CentreHebergement;
use App\Models\Formateur;
use App\Models\Participation;
use App\Models\Absence;
use App\Models\Animation;
use App\Models\Evaluation;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Création de la Direction Régionale
        $dr = DirectionRegionale::create([
            'region' => 'Casablanca-Settat'
        ]);

        // 2. Création de quelques CDC
        $cdcs = [
            Cdc::create(['nom' => 'CDC Digital', 'ville' => 'Casablanca', 'domaine' => 'Informatique']),
            Cdc::create(['nom' => 'CDC Industriel', 'ville' => 'Settat', 'domaine' => 'Industrie']),
            Cdc::create(['nom' => 'CDC Management', 'ville' => 'Casablanca', 'domaine' => 'Gestion']),
            Cdc::create(['nom' => 'CDC BTP', 'ville' => 'Berrchid', 'domaine' => 'Construction'])
        ];

        // 3. Création des Centres (Formation et Hébergement)
        $cf = CentreFormation::create([
            'nom' => 'Centre de Formation Continue',
            'ville' => 'Casablanca',
            'adresse' => 'Roches Noires',
            'capacite' => 100
        ]);

        $ch = CentreHebergement::create([
            'nom' => 'Hébergement des Stagiaires',
            'ville' => 'Casablanca',
            'adresse' => 'Ain Sebaa',
            'capacite' => 100
        ]);

        // 4. Création des Établissements
        $etablissements = [];
        foreach ($cdcs as $index => $cdc) {
            $etablissements[] = Etablissement::create([
                'nom' => "Etablissement " . ($index + 1),
                'ville' => $cdc->ville,
                'adresse' => "Adresse Etablissement " . ($index + 1),
                'direction_regionale_id' => $dr->id,
                'cdc_id' => $cdc->id
            ]);
        }

        // 5. Création des Utilisateurs et Responsables
        
        // Responsable DR
        $userDr = User::create([
            'matricule' => 'DR001',
            'nom' => 'Dupont',
            'prenom' => 'Jean',
            'email' => 'dr@example.com',
            'password' => Hash::make('password'),
            'role' => 'responsable_direction_regionale',
            'date_naissance' => '1980-01-01'
        ]);
        ResponsableDr::create([
            'utilisateur_id' => $userDr->id,
            'direction_regionale_id' => $dr->id
        ]);

        // Responsables CDC
        $respCdcs = [];
        foreach ($cdcs as $index => $cdc) {
            $userCdc = User::create([
                'matricule' => "CDC" . str_pad($index + 1, 3, '0', STR_PAD_LEFT),
                'nom' => "ResponsableNom" . ($index + 1),
                'prenom' => "ResponsablePrenom" . ($index + 1),
                'email' => "cdc" . ($index + 1) . "@example.com",
                'password' => Hash::make('password'),
                'role' => 'responsable_cdc',
                'date_naissance' => '1985-01-01'
            ]);
            $respCdcs[] = ResponsableCdc::create([
                'utilisateur_id' => $userCdc->id,
                'cdc_id' => $cdc->id
            ]);
        }

        // Responsable Formation
        $userRf = User::create([
            'matricule' => 'RF001',
            'nom' => 'Bernard',
            'prenom' => 'Luc',
            'email' => 'rf@example.com',
            'password' => Hash::make('password'),
            'role' => 'responsable_formation',
            'date_naissance' => '1990-03-10'
        ]);
        $respRf = ResponsableFormation::create([
            'utilisateur_id' => $userRf->id
        ]);

        // 6. Création de Formateurs
        $formateurs = [];
        for ($i = 1; $i <= 10; $i++) {
            $userF = User::create([
                'matricule' => "FOR" . str_pad($i, 3, '0', STR_PAD_LEFT),
                'nom' => "FormateurNom" . $i,
                'prenom' => "FormateurPrenom" . $i,
                'email' => "f$i@example.com",
                'password' => Hash::make('password'),
                'role' => 'formateur',
                'date_naissance' => '1995-01-01'
            ]);
            $formateurs[] = Formateur::create([
                'utilisateur_id' => $userF->id,
                'etablissement_id' => $etablissements[array_rand($etablissements)]->id
            ]);
        }

        // 7. Création de 30 Formations pour le DR
        $formationTitles = [
            "Sécurité Incendie", "Développement React", "Gestion de Projet Agile", 
            "Communication Professionnelle", "Excel Avancé", "Cloud Computing AWS",
            "Marketing Digital", "Intelligence Artificielle", "Cyber-sécurité",
            "Leadership et Management", "Design Thinking", "Python pour Data Science",
            "DevOps et CI/CD", "Blockchain Fundamentals", "Soft Skills",
            "Anglais Technique", "Management de la Qualité", "Logistique Internationale",
            "Comptabilité Analytique", "Droit des Affaires", "Maintenance Industrielle",
            "Automatisme et Robotique", "Electromécanique", "Génie Civil - Lecture de plan",
            "Topographie", "Cuisine Internationale", "Service de Table",
            "Réception Hôtel", "Guide Touristique", "Agent de Voyage"
        ];

        foreach ($formationTitles as $index => $title) {
            // Dates aléatoires pour avoir des formations planifiées, en cours et terminées
            $start = Carbon::now()->subMonths(rand(-3, 3))->addDays(rand(1, 30));
            $duration = rand(2, 10);
            $end = (clone $start)->addDays($duration);

            $formation = Formation::create([
                'titre' => $title,
                'description' => "Description détaillée pour la formation $title.",
                'date_debut' => $start->toDateString(),
                'date_fin' => $end->toDateString(),
                'status' => 'validée', // Toujours validée pour qu'elle soit visible par le DR
                'justification' => null,
                'responsable_cdc_id' => $respCdcs[array_rand($respCdcs)]->id,
                'responsable_formation_id' => $respRf->id
            ]);

            // Ajouter 1 à 3 thèmes par formation
            $numThemes = rand(1, 3);
            for ($t = 1; $t <= $numThemes; $t++) {
                $themeStart = (clone $start)->addDays($t - 1);
                $themeEnd = (clone $themeStart); // 1 jour par thème pour simplifier

                $theme = Theme::create([
                    'titre' => "Thème $t : " . substr($title, 0, 10),
                    'description' => "Sous-partie $t de la formation.",
                    'date_debut' => $themeStart->toDateString(),
                    'date_fin' => $themeEnd->toDateString(),
                    'centre_formation_id' => $cf->id,
                    'centre_hebergement_id' => $ch->id,
                    'formation_id' => $formation->id
                ]);

                // Ajouter des participants (3 à 6 formateurs aléatoires)
                $selectedFormateurs = (array) array_rand($formateurs, rand(3, 6));
                
                // Ajouter 1 à 2 animateurs
                $animatorIndices = (array) array_rand($formateurs, rand(1, 2));
                foreach ($animatorIndices as $aIdx) {
                    Animation::create([
                        'theme_id' => $theme->id,
                        'formateur_id' => $formateurs[$aIdx]->id
                    ]);
                }

                foreach ($selectedFormateurs as $fIdx) {
                    Participation::create([
                        'theme_id' => $theme->id,
                        'formateur_id' => $formateurs[$fIdx]->id
                    ]);

                    // Générer quelques absences aléatoires (15% de chance)
                    if (rand(1, 100) <= 15) {
                        Absence::create([
                            'date' => $themeStart->toDateString(),
                            'formateur_id' => $formateurs[$fIdx]->id,
                            'theme_id' => $theme->id
                        ]);
                    }

                    // Si le thème est passé, générer une évaluation
                    if ($themeEnd->isPast()) {
                        Evaluation::create([
                            'formateur_id' => $formateurs[$fIdx]->id,
                            'theme_id' => $theme->id,
                            'note' => rand(3, 5),
                            'commentaire' => "Formation très enrichissante sur le sujet " . $theme->titre,
                            'date_evaluation' => $themeEnd->addDay()->toDateString()
                        ]);
                    }
                }
            }
        }

        // 8. Générer des absences supplémentaires pour la première formation (Test Pagination)
        $testFormation = Formation::first();
        if ($testFormation) {
            $count = 0;
            foreach ($testFormation->themes as $theme) {
                foreach ($formateurs as $formateur) {
                    if ($count >= 25) break 2;
                    Absence::firstOrCreate([
                        'theme_id' => $theme->id,
                        'formateur_id' => $formateur->id
                    ], [
                        'date' => $theme->date_debut
                    ]);
                    $count++;
                }
            }
        }
    }
}
