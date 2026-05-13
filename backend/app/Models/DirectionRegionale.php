<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DirectionRegionale extends Model
{
    protected $fillable = ['region'];

    public function responsables()
    {
        return $this->hasMany(ResponsableDr::class);
    }

    public function etablissements()
    {
        return $this->hasMany(Etablissement::class);
    }
}
