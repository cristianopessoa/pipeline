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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->enum('cargo', ['admin', 'coordenador', 'analista', 'visualizador'])->default('analista');
            $table->enum('nivel', ['junior', 'pleno', 'senior'])->nullable();
            $table->string('certificacao')->nullable();
            $table->string('disponibilidade')->nullable();
            $table->enum('modalidade', ['remoto', 'presencial', 'hibrido'])->nullable();
            $table->string('foto')->nullable();
            $table->boolean('status')->default(true);
            $table->rememberToken();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};