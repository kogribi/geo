<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\GameController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// --------------------------------------------------------------------------
// Public Marketing & Landing Views
// --------------------------------------------------------------------------
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// --------------------------------------------------------------------------
// Public Leaderboard View (Accessible from the initial page without logging in)
// --------------------------------------------------------------------------
Route::get('/leaderboard', function () {
    $rankings = \App\Models\Game::with('user')
        ->select('user_id', \DB::raw('MAX(total_score) as max_score'), \DB::raw('MAX(created_at) as last_played'))
        ->groupBy('user_id')
        ->orderBy('max_score', 'desc')
        ->take(10) // Rigid project specifications requirement cap
        ->get()
        ->map(function($game) {
            return [
                'id' => $game->user_id . '-' . $game->max_score, 
                'score' => $game->max_score,
                'date' => $game->last_played ? \Carbon\Carbon::parse($game->last_played)->format('M d, Y') : null,
                'user' => [
                    'name' => $game->user ? $game->user->name : 'Anonymous Explorer'
                ]
            ];
        });

    return Inertia::render('Leaderboard', [
        'leaderboard' => $rankings
    ]);
})->name('leaderboard');

// --------------------------------------------------------------------------
// Public Shared Results View (REQUIREMENT: Visitors can view without logging in)
// --------------------------------------------------------------------------
Route::get('/game/{id}/shared', function ($id) {
    // Look up the match safely along with its round performance profiles
    $game = \App\Models\Game::with(['rounds.gameLocation', 'user'])->findOrFail($id);
    
    $roundsHistory = $game->rounds->map(function ($round) {
        return [
            'id' => $round->id,
            'round_number' => $round->round_number,
            'points_earned' => $round->points_earned,
            'distance' => isset($round->distance) ? round($round->distance, 1) : null,
            'location_name' => $round->gameLocation ? $round->gameLocation->name : 'Unknown Location',
            'is_submitted' => $round->is_submitted
        ];
    });

    return Inertia::render('Result', [
        'gameId' => $game->id,
        'playerUsername' => $game->user ? $game->user->name : 'Explorer',
        'finalScore' => $game->total_score,
        'roundsCount' => 5,
        'averagePoints' => round((float)($game->rounds()->avg('points_earned') ?? 0), 0),
        'roundsHistory' => $roundsHistory,
        'isPersonalBest' => false,   // Suspended for unauthenticated target visitors
        'leaderboardRank' => null,  // Suspended for unauthenticated target visitors
        'isSharedView' => true      // Alerts React template to hide management UI dashboards
    ]);
})->name('game.shared');

// --------------------------------------------------------------------------
// Authenticated Gameplay Operations
// --------------------------------------------------------------------------
Route::middleware(['auth', 'verified'])->group(function () {
    
    // Redirect standard Laravel Breeze login targeting views over to Game Arena Dashboard
    Route::get('/dashboard', function () {
        return redirect()->route('game');
    });

    // Game Core Machinery Controls
    Route::get('/game', [GameController::class, 'index'])->name('game');
    Route::post('/game/start', [GameController::class, 'start'])->name('game.start');
    Route::get('/game/{id}', [GameController::class, 'show'])->name('game.show');
    Route::post('/game/{id}/submit', [GameController::class, 'submitGuess'])->name('game.submit');
    Route::post('/game/{id}/next', [GameController::class, 'nextRound'])->name('game.next');
    Route::get('/game/{id}/review', [GameController::class, 'show'])->name('game.review');

    // Dual Endpoint Core Fallback Capture Engine (Result Cards evaluation for completed games)
    Route::get('/game/{id}/{view}', function ($id, $view) {
        if (!in_array($view, ['result', 'summary'])) {
            abort(404);
        }

        $game = \App\Models\Game::with(['rounds.gameLocation', 'user'])->findOrFail($id);
        if ($game->user_id !== \Auth::id()) {
            abort(403, 'Unauthorized match verification access.');
        }

        $userId = $game->user_id;
        $currentScore = $game->total_score;

        // 1. Determine if this is an individual Personal Best achievement
        $previousBest = \App\Models\Game::where('user_id', $userId)
            ->where('id', '!=', $game->id)
            ->max('total_score') ?? 0;

        $isPersonalBest = ($currentScore > $previousBest && $previousBest > 0);

        // 2. Determine Arcade Leaderboard Placement Sequence Rank (Top 10 checking values)
        $globalTopScores = \App\Models\Game::select('user_id', \DB::raw('MAX(total_score) as max_score'))
            ->groupBy('user_id')
            ->orderBy('max_score', 'desc')
            ->pluck('max_score')
            ->toArray();

        $rank = null;
        foreach ($globalTopScores as $index => $score) {
            if ($currentScore >= $score) {
                $rank = $index + 1;
                break;
            }
        }
        $achievedLeaderboardRank = ($rank <= 10) ? $rank : null;

        $averagePoints = $game->rounds()->avg('points_earned') ?? 0;
        $roundsHistory = $game->rounds->map(function ($round) {
            return [
                'id' => $round->id,
                'round_number' => $round->round_number,
                'points_earned' => $round->points_earned,
                'distance' => isset($round->distance) ? round($round->distance, 1) : null,
                'location_name' => $round->gameLocation ? $round->gameLocation->name : 'Unknown Location',
                'is_submitted' => $round->is_submitted
            ];
        });

        return Inertia::render('Result', [
            'gameId' => $game->id,
            'playerUsername' => $game->user->name,
            'finalScore' => $currentScore,
            'roundsCount' => 5,
            'averagePoints' => round((float)$averagePoints, 0),
            'roundsHistory' => $roundsHistory,
            'isPersonalBest' => $isPersonalBest,
            'leaderboardRank' => $achievedLeaderboardRank,
            'isSharedView' => false
        ]);
    })->where('view', 'result|summary')->name('game.result');
});

// --------------------------------------------------------------------------
// Standard Account Management Profiles Layer
// --------------------------------------------------------------------------
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';