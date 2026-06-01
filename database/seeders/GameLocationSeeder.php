<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\GameLocation;

class GameLocationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $locations = [
            ["name" => "Stormwind", "image" => "Stormwind.webp", "x" => 907, "y" => 565],
            ["name" => "Orgrimmar", "image" => "orgrimmar.webp", "x" => 352, "y" => 357],
            ["name" => "Ironforge", "image" => "ironforge.webp", "x" => 944, "y" => 427],
            ["name" => "Darnassus", "image" => "Darnassus.webp", "x" => 123, "y" => 91],
            ["name" => "Undercity", "image" => "undercity.webp", "x" => 923, "y" => 203],
            ["name" => "Booty Bay", "image" => "booty_bay.webp", "x" => 917, "y" => 773],
            ["name" => "Goldshire Inn", "image" => "goldshire_inn.webp", "x" => 928, "y" => 589],
            ["name" => "Stratholme", "image" => "stratholme.webp", "x" => 1074, "y" => 144],
            ["name" => "Thelsamar", "image" => "thelsamar.webp", "x" => 1038, "y" => 443],
            ["name" => "Menethil Harbor", "image" => "Menethil_Harbor.webp", "x" => 960, "y" => 377],
            ["name" => "Darnassus Temple", "image" => "Darnassus_1.webp", "x" => 139, "y" => 87],
            ["name" => "Ungoro Crater", "image" => "ungoro_crater.webp", "x" => 256, "y" => 640],
            ["name" => "Diremaul", "image" => "diremaul.webp", "x" => 171, "y" => 555]
        ];

        foreach ($locations as $location) {
            GameLocation::updateOrCreate(
                ['name' => $location['name']], // Prevents duplicate entries if you run this twice
                $location
            );
        }
    }
}
