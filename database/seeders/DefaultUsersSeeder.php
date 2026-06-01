<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DefaultUsersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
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
    }
}
