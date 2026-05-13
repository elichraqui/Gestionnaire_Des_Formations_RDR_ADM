<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. D'abord, on élargit l'enum pour inclure 'formateur' sans supprimer les anciens
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'responsable_cdc', 'responsable_formation', 'responsable_direction_regionale', 'formateur_animateur', 'formateur_participant', 'formateur') NOT NULL");

        // 2. Maintenant on peut mettre à jour les données en toute sécurité
        DB::table('users')
            ->whereIn('role', ['formateur_animateur', 'formateur_participant'])
            ->update(['role' => 'formateur']);

        // 3. Enfin, on restreint l'enum à la nouvelle liste souhaitée
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'responsable_cdc', 'responsable_formation', 'responsable_direction_regionale', 'formateur') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Elargir pour permettre le retour aux anciens rôles
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'responsable_cdc', 'responsable_formation', 'responsable_direction_regionale', 'formateur_animateur', 'formateur_participant', 'formateur') NOT NULL");
        
        // On ne peut pas savoir qui était animateur ou participant, donc on met tout en participant par défaut
        DB::table('users')
            ->where('role', 'formateur')
            ->update(['role' => 'formateur_participant']);

        // Restreindre à l'ancienne liste
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'responsable_cdc', 'responsable_formation', 'responsable_direction_regionale', 'formateur_animateur', 'formateur_participant') NOT NULL");
    }
};
