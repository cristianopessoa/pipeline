<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model Fluxo - Processo de Migração
 * 
 * Representa as fases do processo de migração de uma agência
 * 
 * Campos:
 * - agencia_id: Foreign key para a agência
 * - user_id: Foreign key para o analista responsável
 * - fase: Fase atual do processo
 * - status: Status da fase (pendente, em_andamento, concluido, pausado)
 * - data_inicio: Data de início da fase
 * - data_conclusao: Data de conclusão da fase
 * - observacoes: Logs e observações
 */
class Fluxo extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'agencia_id',
        'user_id',
        'fase',
        'status',
        'data_inicio',
        'data_conclusao',
        'observacoes',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'data_inicio' => 'datetime',
        'data_conclusao' => 'datetime',
    ];

    /**
     * Fases do processo de migração
     */
    public const FASES = [
        'planejamento' => '1. Planejamento',
        'analise' => '2. Análise e Mapeamento',
        'scripts' => '3. Criação de Scripts',
        'rfc' => '4. Aprovação RFC',
        'preparacao' => '5. Preparação',
        'migracao' => '6. Migração',
        'testes' => '7. Testes de Aceitação',
        'rollback' => '8. Rollback',
        'asbuilt' => '9. As-Built'
    ];

    /**
     * Status das fases
     */
    public const STATUS = [
        'pendente' => 'Pendente',
        'em_andamento' => 'Em Andamento',
        'concluido' => 'Concluído',
        'pausado' => 'Pausado'
    ];

    /**
     * Relacionamento: Agência do fluxo
     */
    public function agencia()
    {
        return $this->belongsTo(Agencia::class);
    }

    /**
     * Relacionamento: Analista responsável
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relacionamento: Equipes externas
     */
    public function equipes()
    {
        return $this->hasMany(FluxoEquipe::class);
    }

    /**
     * Relacionamento: Anexos
     */
    public function anexos()
    {
        return $this->hasMany(FluxoAnexo::class);
    }

    /**
     * Scope para filtrar por fase
     */
    public function scopeFase($query, string $fase)
    {
        return $query->where('fase', $fase);
    }

    /**
     * Scope para filtrar por status
     */
    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope para fluxos em andamento
     */
    public function scopeEmAndamento($query)
    {
        return $query->where('status', 'em_andamento');
    }

    /**
     * Scope para fluxos concluídos
     */
    public function scopeConcluidos($query)
    {
        return $query->where('status', 'concluido');
    }

    /**
     * Accessor para o nome da fase (label)
     */
    public function getFaseLabelAttribute(): string
    {
        return self::FASES[$this->fase] ?? $this->fase;
    }

    /**
     * Accessor para o nome do status (label)
     */
    public function getStatusLabelAttribute(): string
    {
        return self::STATUS[$this->status] ?? $this->status;
    }

    /**
     * Calcula a duração da fase (em horas)
     */
    public function getDuracaoAttribute(): ?float
    {
        if (!$this->data_inicio || !$this->data_conclusao) {
            return null;
        }

        return $this->data_inicio->diffInHours($this->data_conclusao);
    }

    /**
     * Verifica se a fase está em andamento
     */
    public function isEmAndamento(): bool
    {
        return $this->status === 'em_andamento';
    }

    /**
     * Verifica se a fase está concluída
     */
    public function isConcluida(): bool
    {
        return $this->status === 'concluido';
    }

    /**
     * Inicia a fase
     */
    public function iniciar(): void
    {
        $this->update([
            'status' => 'em_andamento',
            'data_inicio' => now()
        ]);
    }

    /**
     * Conclui a fase
     */
    public function concluir(): void
    {
        $this->update([
            'status' => 'concluido',
            'data_conclusao' => now()
        ]);
    }

    /**
     * Pausa a fase
     */
    public function pausar(): void
    {
        $this->update([
            'status' => 'pausado'
        ]);
    }

    /**
     * Adiciona observação ao fluxo
     */
    public function adicionarObservacao(string $observacao): void
    {
        $timestamp = now()->format('[d/m/Y H:i:s]');
        $novaObservacao = "{$timestamp} {$observacao}";
        
        $observacoes = $this->observacoes 
            ? $this->observacoes . "\n" . $novaObservacao
            : $novaObservacao;

        $this->update(['observacoes' => $observacoes]);
    }
}