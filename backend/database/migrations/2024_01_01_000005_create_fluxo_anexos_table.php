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
        Schema::create('fluxo_anexos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fluxo_id')->constrained('fluxos')->onDelete('cascade');
            $table->string('nome_arquivo');
            $table->string('caminho');
            $table->string('tipo', 10);
            $table->bigInteger('tamanho')->unsigned();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fluxo_anexos');
    }
};