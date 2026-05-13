<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Etablissement extends Model
{
    protected $fillable = ['nom', 'ville', 'adresse', 'direction_regionale_id', 'cdc_id'];

    public function directionRegionale()
    {
        return $this->belongsTo(DirectionRegionale::class);
    }

    public function cdc()
    {
        return $this->belongsTo(Cdc::class);
    }

    public function formateurs()
    {
        return $this->hasMany(Formateur::class);
    }
}
