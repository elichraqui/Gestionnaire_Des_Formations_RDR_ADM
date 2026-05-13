<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cdc extends Model
{
    protected $fillable = ['nom', 'ville', 'domaine'];

    public function responsables()
    {
        return $this->hasMany(ResponsableCdc::class);
    }

    public function etablissements()
    {
        return $this->hasMany(Etablissement::class);
    }
}
