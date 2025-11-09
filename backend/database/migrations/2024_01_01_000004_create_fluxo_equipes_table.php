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
        Schema::create('fluxo_equipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fluxo_id')->constrained('fluxos')->onDelete('cascade');
            $table->enum('tipo', ['zoomtech', 'bbts']);
            $table->string('nome');
            $table->enum('nivel', ['junior', 'pleno', 'senior'])->nullable();
            $table->string('regiao')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fluxo_equipes');
    }
};