<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('game_locations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('image'); // e.g., 'Stormwind.webp'
            $table->integer('x');     // Canvas/Map coordinate X
            $table->integer('y');     // Canvas/Map coordinate Y
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
