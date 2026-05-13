<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CentreFormation extends Model
{
    protected $fillable = ['nom', 'ville', 'adresse', 'capacite'];

    public function themes()
    {
        return $this->hasMany(Theme::class);
    }
}
