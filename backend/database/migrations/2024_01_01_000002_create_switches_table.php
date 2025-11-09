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
        Schema::create('switches', function (Blueprint $table) {
            $table->id();
            $table->string('numero_serie')->unique();
            $table->string('modelo');
            $table->string('hostname')->nullable();
            $table->foreignId('agencia_id')->nullable()->constrained('agencias')->onDelete('set null');
            $table->enum('role', ['access', 'distribution', 'core'])->default('access');
            $table->enum('status', ['estoque', 'preparado', 'instalado', 'producao', 'rollback'])->default('estoque');
            $table->string('vrp_version')->nullable();
            $table->string('pat_version')->nullable();
            $table->timestamp('data_preparacao')->nullable();
            $table->timestamp('data_instalacao')->nullable();
            $table->text('observacoes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('switches');
    }
};