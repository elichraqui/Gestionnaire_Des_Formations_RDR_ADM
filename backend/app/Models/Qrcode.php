<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Qrcode extends Model
{
    protected $fillable = ['code', 'theme_id', 'expiration', 'date_generation'];

    public function theme()
    {
        return $this->belongsTo(Theme::class);
    }
}
