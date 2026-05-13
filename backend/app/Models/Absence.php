<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Absence extends Model
{
    protected $fillable = ['date', 'formateur_id', 'theme_id'];

    public function formateur()
    {
        return $this->belongsTo(Formateur::class);
    }

    public function theme()
    {
        return $this->belongsTo(Theme::class);
    }
}
