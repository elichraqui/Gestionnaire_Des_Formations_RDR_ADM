<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ResponsableCdc extends Model
{
    protected $fillable = ['utilisateur_id', 'cdc_id'];

    public function utilisateur()
    {
        return $this->belongsTo(User::class);
    }

    public function cdc()
    {
        return $this->belongsTo(Cdc::class);
    }

    public function formations()
    {
        return $this->hasMany(Formation::class);
    }
}
