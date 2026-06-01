<?php

namespace App\Http\Controllers;

use App\Models\Game;
use App\Models\GameLocation;
use App\Models\GameRound;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Inertia\Inertia;

class GameController extends Controller
{
    // Render Dashboard View with personal match logs history
    public function index()
    {
        $gameHistory = Game::where('user_id', Auth::id())
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($game) {
                return [
                    'id' => $game->id,
                    'score' => $game->total_score,
                    'date' => $game->created_at->format('M d, Y H:i'),
                ];
            });

        return Inertia::render('Game', [
            'history' => $gameHistory
        ]);
    }

    // Initialize a new 5-round match
    public function start(Request $request)
    {
        $user = Auth::user();

        // Close out any old stale active games first
        Game::where('user_id', $user->id)->where('status', 'active')->update(['status' => 'completed']);

        // Pull 5 random locations from your seeder pool
        $locations = GameLocation::inRandomOrder()->take(5)->get();

        if ($locations->count() < 5) {
            return redirect()->back()->withErrors([
                'start_failure' => 'Not enough seeded locations in database (Minimum 5 required).'
            ]);
        }

        $game = Game::create([
            'user_id' => $user->id,
            'current_round' => 1,
            'total_score' => 0,
            'status' => 'active'
        ]);

        foreach ($locations as $index => $location) {
            GameRound::create([
                'game_id' => $game->id,
                'game_location_id' => $location->id,
                'round_number' => $index + 1,
                'started_at' => $index === 0 ? Carbon::now() : null, // Initialize round 1 timestamp immediately
            ]);
        }

        return redirect()->to("/game/{$game->id}");
    }

    // Render the active gameplay arena
    public function show($id)
{
    // FIX: Remove 'active' status constraint so completed games can be viewed/reviewed safely
    $game = Game::where('user_id', Auth::id())->findOrFail($id);
    
    // If the game is already completed, redirect them straight to their results card
    if ($game->status === 'completed') {
        return redirect()->route('game.result', ['id' => $game->id, 'view' => 'summary']);
    }

    $currentRound = GameRound::where('game_id', $game->id)
        ->where('round_number', $game->current_round)
        ->with('gameLocation:id,image,name') 
        ->firstOrFail();

    $elapsedSeconds = Carbon::now()->diffInSeconds(Carbon::parse($currentRound->started_at));
    $timeRemaining = max(0, 60 - $elapsedSeconds);

    return Inertia::render('Play', [
        'gameId' => $game->id,
        'roundNumber' => $game->current_round,
        'locationImage' => $currentRound->gameLocation->image,
        'locationName' => $currentRound->gameLocation->name,
        'timeRemaining' => $timeRemaining,
        'totalScore' => $game->total_score
    ]);
}

    // Process guess calculations securely on the server
    public function submitGuess(Request $request, $id)
    {
        $game = Game::where('user_id', Auth::id())->where('status', 'active')->findOrFail($id);
        
        $round = GameRound::where('game_id', $game->id)
            ->where('round_number', $game->current_round)
            ->with('gameLocation')
            ->firstOrFail();

        if ($round->is_submitted) {
            return response()->json(['error' => 'Round already evaluated.'], 400);
        }

        $secondsElapsed = Carbon::parse($round->started_at)->diffInSeconds(Carbon::now());
        
        if ($secondsElapsed > 60 || $request->input('guess_x') === -1) {
            $round->update([
                'guess_x' => null,
                'guess_y' => null,
                'points_earned' => 0,
                'is_submitted' => true
            ]);
            $distance = 0;
        } else {
            $request->validate([
                'guess_x' => 'required|integer',
                'guess_y' => 'required|integer',
            ]);

            $gX = $request->input('guess_x');
            $gY = $request->input('guess_y');
            $tX = $round->gameLocation->x;
            $tY = $round->gameLocation->y;

            $distance = sqrt(pow($gX - $tX, 2) + pow($gY - $tY, 2));
            $points = max(0, round(5000 - ($distance * 4.5))); 

            $round->update([
                'guess_x' => $gX,
                'guess_y' => $gY,
                'points_earned' => $points,
                'is_submitted' => true
            ]);

            $game->increment('total_score', $points);
        }

        return response()->json([
            'points_earned' => $round->points_earned,
            'actual_x' => $round->gameLocation->x,
            'actual_y' => $round->gameLocation->y,
            'distance' => round($distance, 1),
            'total_score' => $game->fresh()->total_score
        ]);
    }

    // Transition state safely forward to the next round pool
    public function nextRound($id)
    {
        $game = Game::where('user_id', Auth::id())->where('status', 'active')->findOrFail($id);

        // Crucial Fix: If Round 5 is finished, finalize the match and redirect out
        if ($game->current_round >= 5) {
            $game->update(['status' => 'completed']);
            // Redirect using the exact named route matching our web.php setup
            return redirect()->route('game.result', ['id' => $game->id, 'view' => 'summary']);
        }

        $nextRoundNum = $game->current_round + 1;
        
        GameRound::where('game_id', $game->id)
            ->where('round_number', $nextRoundNum)
            ->update(['started_at' => Carbon::now()]); // Trigger the 60s clock on the next round

        $game->update(['current_round' => $nextRoundNum]);

        return redirect()->to("/game/{$game->id}");
    }
}