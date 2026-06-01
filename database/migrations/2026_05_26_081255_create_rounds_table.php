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
        Schema::create('game_rounds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('game_id')->constrained()->onDelete('cascade');
            $table->foreignId('game_location_id')->constrained();
            $table->integer('round_number');
            $table->timestamp('started_at')->nullable(); // Critical for the 60-second backend validation
            $table->integer('guess_x')->nullable();
            $table->integer('guess_y')->nullable();
            $table->integer('points_earned')->default(0);
            $table->boolean('is_submitted')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rounds');
    }
};
