<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Formation extends Model
{
    protected $fillable = ['titre', 'description', 'date_debut', 'date_fin', 'status', 'justification', 'responsable_cdc_id', 'responsable_formation_id'];

    public function responsableCdc()
    {
        return $this->belongsTo(ResponsableCdc::class);
    }

    public function responsableFormation()
    {
        return $this->belongsTo(ResponsableFormation::class);
    }

    public function themes()
    {
        return $this->hasMany(Theme::class);
    }
}
