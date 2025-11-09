<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model FluxoEquipe - Equipes Externas
 * 
 * Representa as equipes externas (Zoomtech e BBTS) que trabalham nos fluxos
 * 
 * Campos:
 * - fluxo_id: Foreign key para o fluxo
 * - tipo: Tipo da equipe (zoomtech, bbts)
 * - nome: Nome do membro da equipe
 * - nivel: Nível de senioridade (para Zoomtech)
 * - regiao: Região de atuação (para BBTS)
 */
class FluxoEquipe extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'fluxo_id',
        'tipo',
        'nome',
        'nivel',
        'regiao',
    ];

    /**
     * Tipos de equipe
     */
    public const TIPOS = [
        'zoomtech' => 'Zoomtech',
        'bbts' => 'BBTS'
    ];

    /**
     * Níveis de senioridade (Zoomtech)
     */
    public const NIVEIS = [
        'junior' => 'Júnior',
        'pleno' => 'Pleno',
        'senior' => 'Sênior'
    ];

    /**
     * Relacionamento: Fluxo ao qual a equipe pertence
     */
    public function fluxo()
    {
        return $this->belongsTo(Fluxo::class);
    }

    /**
     * Scope para filtrar por tipo
     */
    public function scopeTipo($query, string $tipo)
    {
        return $query->where('tipo', $tipo);
    }

    /**
     * Scope para equipes Zoomtech
     */
    public function scopeZoomtech($query)
    {
        return $query->where('tipo', 'zoomtech');
    }

    /**
     * Scope para equipes BBTS
     */
    public function scopeBBTS($query)
    {
        return $query->where('tipo', 'bbts');
    }

    /**
     * Accessor para o nome do tipo (label)
     */
    public function getTipoLabelAttribute(): string
    {
        return self::TIPOS[$this->tipo] ?? $this->tipo;
    }

    /**
     * Accessor para o nome do nível (label)
     */
    public function getNivelLabelAttribute(): ?string
    {
        return $this->nivel ? (self::NIVEIS[$this->nivel] ?? $this->nivel) : null;
    }

    /**
     * Verifica se é equipe Zoomtech
     */
    public function isZoomtech(): bool
    {
        return $this->tipo === 'zoomtech';
    }

    /**
     * Verifica se é equipe BBTS
     */
    public function isBBTS(): bool
    {
        return $this->tipo === 'bbts';
    }
}