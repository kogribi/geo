<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        User::create([
            'name' => 'Player1',
            'email' => 'player1@example.com',
            'password' => Hash::make('player123'),
        ]);
        
        User::create([
            'name' => 'Player2',
            'email' => 'player2@example.com',
            'password' => Hash::make('player456'),
        ]);

        $this->call([
            GameLocationSeeder::class,
        ]);
    }
}
