<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResponsableDr extends Model
{
    protected $fillable = ['utilisateur_id', 'direction_regionale_id'];

    public function utilisateur()
    {
        return $this->belongsTo(User::class);
    }

    public function directionRegionale()
    {
        return $this->belongsTo(DirectionRegionale::class);
    }
}
