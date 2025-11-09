<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model Switch - Switches Huawei
 * 
 * Representa os switches Huawei que serão instalados nas agências
 * 
 * Campos:
 * - numero_serie: Número de série único do switch
 * - modelo: Modelo do switch Huawei
 * - hostname: Nome do host (identificador na rede)
 * - agencia_id: Foreign key para a agência
 * - role: Papel do switch (access, distribution, core)
 * - status: Status do switch (estoque, preparado, instalado, producao, rollback)
 * - vrp_version: Versão do VRP (sistema operacional Huawei)
 * - pat_version: Versão do PAT (patch)
 * - data_preparacao: Data em que foi preparado
 * - data_instalacao: Data em que foi instalado
 * - observacoes: Observações gerais
 */
class Switch extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'numero_serie',
        'modelo',
        'hostname',
        'agencia_id',
        'role',
        'status',
        'vrp_version',
        'pat_version',
        'data_preparacao',
        'data_instalacao',
        'observacoes',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'data_preparacao' => 'datetime',
        'data_instalacao' => 'datetime',
    ];

    /**
     * Modelos de switches Huawei disponíveis
     */
    public const MODELOS = [
        'S5735-S24T4X' => 'S5735-S24T4X - 24 portas GE + 4 portas 10GE SFP+',
        'S5735-S48T4X' => 'S5735-S48T4X - 48 portas GE + 4 portas 10GE SFP+',
        'S5731-H24T4XC' => 'S5731-H24T4XC - 24 portas GE + 4 portas 10GE/SFP+',
        'S5731-H48T4XC' => 'S5731-H48T4XC - 48 portas GE + 4 portas 10GE/SFP+'
    ];

    /**
     * Valores permitidos para o campo role
     */
    public const ROLES = [
        'access' => 'Access',
        'distribution' => 'Distribution',
        'core' => 'Core'
    ];

    /**
     * Valores permitidos para o campo status
     */
    public const STATUS = [
        'estoque' => 'Em Estoque',
        'preparado' => 'Preparado',
        'instalado' => 'Instalado',
        'producao' => 'Em Produção',
        'rollback' => 'Rollback'
    ];

    /**
     * Relacionamento: Agência onde o switch está/será instalado
     */
    public function agencia()
    {
        return $this->belongsTo(Agencia::class);
    }

    /**
     * Scope para filtrar por status
     */
    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope para filtrar por role
     */
    public function scopeRole($query, string $role)
    {
        return $query->where('role', $role);
    }

    /**
     * Scope para filtrar por modelo
     */
    public function scopeModelo($query, string $modelo)
    {
        return $query->where('modelo', $modelo);
    }

    /**
     * Scope para switches em estoque
     */
    public function scopeEmEstoque($query)
    {
        return $query->where('status', 'estoque');
    }

    /**
     * Scope para switches preparados
     */
    public function scopePreparados($query)
    {
        return $query->where('status', 'preparado');
    }

    /**
     * Scope para switches em produção
     */
    public function scopeEmProducao($query)
    {
        return $query->where('status', 'producao');
    }

    /**
     * Scope para switches de uma agência específica
     */
    public function scopeDeAgencia($query, int $agenciaId)
    {
        return $query->where('agencia_id', $agenciaId);
    }

    /**
     * Accessor para o nome do status (label)
     */
    public function getStatusLabelAttribute(): string
    {
        return self::STATUS[$this->status] ?? $this->status;
    }

    /**
     * Accessor para o nome do role (label)
     */
    public function getRoleLabelAttribute(): string
    {
        return self::ROLES[$this->role] ?? $this->role;
    }

    /**
     * Accessor para o nome do modelo (label)
     */
    public function getModeloLabelAttribute(): string
    {
        return self::MODELOS[$this->modelo] ?? $this->modelo;
    }

    /**
     * Verifica se o switch está disponível para instalação
     */
    public function isDisponivel(): bool
    {
        return in_array($this->status, ['estoque', 'preparado']);
    }

    /**
     * Verifica se o switch está em produção
     */
    public function isEmProducao(): bool
    {
        return $this->status === 'producao';
    }

    /**
     * Verifica se o switch passou por rollback
     */
    public function isRollback(): bool
    {
        return $this->status === 'rollback';
    }

    /**
     * Marca o switch como preparado
     */
    public function marcarComoPreparado(): void
    {
        $this->update([
            'status' => 'preparado',
            'data_preparacao' => now()
        ]);
    }

    /**
     * Marca o switch como instalado
     */
    public function marcarComoInstalado(): void
    {
        $this->update([
            'status' => 'instalado',
            'data_instalacao' => now()
        ]);
    }

    /**
     * Marca o switch como em produção
     */
    public function marcarComoProducao(): void
    {
        $this->update([
            'status' => 'producao'
        ]);
    }

    /**
     * Realiza rollback do switch
     */
    public function realizarRollback(string $motivo = null): void
    {
        $observacoes = "ROLLBACK: " . now()->format('d/m/Y H:i:s');
        
        if ($motivo) {
            $observacoes .= " - Motivo: {$motivo}";
        }
        
        if ($this->observacoes) {
            $observacoes = $this->observacoes . "\n" . $observacoes;
        }

        $this->update([
            'status' => 'rollback',
            'observacoes' => $observacoes
        ]);
    }

    /**
     * Calcula o tempo desde a preparação (em dias)
     */
    public function getDiasDesdePreparacaoAttribute(): ?int
    {
        if (!$this->data_preparacao) {
            return null;
        }

        return $this->data_preparacao->diffInDays(now());
    }

    /**
     * Calcula o tempo desde a instalação (em dias)
     */
    public function getDiasDesdeInstalacaoAttribute(): ?int
    {
        if (!$this->data_instalacao) {
            return null;
        }

        return $this->data_instalacao->diffInDays(now());
    }

    /**
     * Retorna informações de versionamento
     */
    public function getVersaoAttribute(): string
    {
        $versao = [];
        
        if ($this->vrp_version) {
            $versao[] = "VRP: {$this->vrp_version}";
        }
        
        if ($this->pat_version) {
            $versao[] = "PAT: {$this->pat_version}";
        }

        return implode(' | ', $versao) ?: 'Não especificado';
    }
}