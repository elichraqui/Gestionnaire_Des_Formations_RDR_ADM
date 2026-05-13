<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResponsableFormation extends Model
{
    protected $fillable = ['utilisateur_id'];

    public function utilisateur()
    {
        return $this->belongsTo(User::class);
    }

    public function formations()
    {
        return $this->hasMany(Formation::class);
    }
}
