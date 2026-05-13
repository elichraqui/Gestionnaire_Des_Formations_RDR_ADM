<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('support_cours', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->string('url_fichier');
            $table->foreignId('theme_id')->constrained('themes')->onDelete('cascade');
            $table->dateTime('date_upload');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('support_cours');
    }
};
