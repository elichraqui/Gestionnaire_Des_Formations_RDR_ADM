<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Theme extends Model
{
    protected $fillable = ['titre', 'description', 'date_debut', 'date_fin', 'centre_formation_id', 'centre_hebergement_id', 'formation_id'];

    public function centreFormation()
    {
        return $this->belongsTo(CentreFormation::class);
    }

    public function centreHebergement()
    {
        return $this->belongsTo(CentreHebergement::class);
    }

    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    public function qrcodes()
    {
        return $this->hasMany(Qrcode::class);
    }

    public function evaluations()
    {
        return $this->hasMany(Evaluation::class);
    }

    public function supportCours()
    {
        return $this->hasMany(SupportCour::class);
    }

    public function absences()
    {
        return $this->hasMany(Absence::class);
    }

    public function animations()
    {
        return $this->hasMany(Animation::class);
    }

    public function participations()
    {
        return $this->hasMany(Participation::class);
    }
}
