<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Evaluation extends Model
{
    protected $fillable = ['formateur_id', 'theme_id', 'note', 'commentaire', 'date_evaluation'];

    public function formateur()
    {
        return $this->belongsTo(Formateur::class);
    }

    public function theme()
    {
        return $this->belongsTo(Theme::class);
    }
}
