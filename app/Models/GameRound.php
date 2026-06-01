<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GameRound extends Model
{
    use HasFactory;

    protected $fillable = [
        'game_id', 
        'game_location_id', 
        'round_number', 
        'started_at', 
        'guess_x', 
        'guess_y', 
        'points_earned', 
        'is_submitted'
    ];

    // Cast started_at to a Carbon date instance automatically
    protected $casts = [
        'started_at' => 'datetime',
    ];

    public function game()
    {
        return $this->belongsTo(Game::class);
    }

    public function gameLocation()
    {
        return $this->belongsTo(GameLocation::class);
    }
}
