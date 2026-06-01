<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GameLocation extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'image', 'x', 'y'];

    public function gameRounds()
    {
        return $this->hasMany(GameRound::class);
    }
}
