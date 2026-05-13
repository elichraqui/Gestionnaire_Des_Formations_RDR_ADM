<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SupportCour extends Model
{
    protected $fillable = ['titre', 'url_fichier', 'theme_id', 'date_upload'];

    public function theme()
    {
        return $this->belongsTo(Theme::class);
    }
}
