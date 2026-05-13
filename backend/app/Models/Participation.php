<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Participation extends Model
{
    protected $fillable = ['theme_id', 'formateur_id'];

    public function theme()
    {
        return $this->belongsTo(Theme::class);
    }

    public function formateur()
    {
        return $this->belongsTo(Formateur::class);
    }
}
