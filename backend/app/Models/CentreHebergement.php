<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CentreHebergement extends Model
{
    protected $fillable = ['nom', 'capacite', 'adresse', 'ville'];

    public function themes()
    {
        return $this->hasMany(Theme::class);
    }
}
