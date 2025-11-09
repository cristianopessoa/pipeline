<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model Agencia - Agências BB
 * 
 * Representa as agências do Banco do Brasil que estão no escopo da migração
 * 
 * Campos:
 * - codigo: Código único da agência (ex: 1227-0)
 * - nome: Nome da agência
 * - cidade: Cidade onde a agência está localizada
 * - estado: UF da agência (2 caracteres)
 * - endereco: Endereço completo
 * - qtd_switches: Quantidade estimada de switches
 * - status: Status da migração (aguardando, em_andamento, concluido)
 * - data_prevista: Data prevista para migração
 * - observacoes: Observações gerais
 */
class Agencia extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'codigo',
        'nome',
        'cidade',
        'estado',
        'endereco',
        'qtd_switches',
        'status',
        'data_prevista',
        'observacoes',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'data_prevista' => 'date',
        'qtd_switches' => 'integer',
    ];

    /**
     * Valores permitidos para o campo status
     */
    public const STATUS = [
        'aguardando' => 'Aguardando',
        'em_andamento' => 'Em Andamento',
        'concluido' => 'Concluído'
    ];

    /**
     * Estados brasileiros (UF)
     */
    public const ESTADOS = [
        'AC' => 'Acre',
        'AL' => 'Alagoas',
        'AP' => 'Amapá',
        'AM' => 'Amazonas',
        'BA' => 'Bahia',
        'CE' => 'Ceará',
        'DF' => 'Distrito Federal',
        'ES' => 'Espírito Santo',
        'GO' => 'Goiás',
        'MA' => 'Maranhão',
        'MT' => 'Mato Grosso',
        'MS' => 'Mato Grosso do Sul',
        'MG' => 'Minas Gerais',
        'PA' => 'Pará',
        'PB' => 'Paraíba',
        'PR' => 'Paraná',
        'PE' => 'Pernambuco',
        'PI' => 'Piauí',
        'RJ' => 'Rio de Janeiro',
        'RN' => 'Rio Grande do Norte',
        'RS' => 'Rio Grande do Sul',
        'RO' => 'Rondônia',
        'RR' => 'Roraima',
        'SC' => 'Santa Catarina',
        'SP' => 'São Paulo',
        'SE' => 'Sergipe',
        'TO' => 'Tocantins'
    ];

    /**
     * Relacionamento: Switches da agência
     */
    public function switches()
    {
        return $this->hasMany(Switch::class);
    }

    /**
     * Relacionamento: Fluxos (processos de migração) da agência
     */
    public function fluxos()
    {
        return $this->hasMany(Fluxo::class);
    }

    /**
     * Scope para filtrar por status
     */
    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope para filtrar por estado
     */
    public function scopeEstado($query, string $estado)
    {
        return $query->where('estado', $estado);
    }

    /**
     * Scope para filtrar por cidade
     */
    public function scopeCidade($query, string $cidade)
    {
        return $query->where('cidade', 'like', "%{$cidade}%");
    }

    /**
     * Scope para agências com migração em atraso
     */
    public function scopeAtrasadas($query)
    {
        return $query->where('data_prevista', '<', now())
                    ->where('status', '!=', 'concluido');
    }

    /**
     * Accessor para o nome do status (label)
     */
    public function getStatusLabelAttribute(): string
    {
        return self::STATUS[$this->status] ?? $this->status;
    }

    /**
     * Accessor para o nome do estado (label)
     */
    public function getEstadoLabelAttribute(): string
    {
        return self::ESTADOS[$this->estado] ?? $this->estado;
    }

    /**
     * Accessor para endereço completo formatado
     */
    public function getEnderecoCompletoAttribute(): string
    {
        return "{$this->endereco}, {$this->cidade} - {$this->estado}";
    }

    /**
     * Verifica se a agência está com migração atrasada
     */
    public function isAtrasada(): bool
    {
        return $this->data_prevista && 
               $this->data_prevista < now() && 
               $this->status !== 'concluido';
    }

    /**
     * Verifica se a agência está concluída
     */
    public function isConcluida(): bool
    {
        return $this->status === 'concluido';
    }

    /**
     * Calcula o progresso da agência (baseado nos switches)
     */
    public function getProgressoAttribute(): int
    {
        $totalSwitches = $this->switches()->count();
        
        if ($totalSwitches === 0) {
            return 0;
        }

        $switchesProdução = $this->switches()
            ->where('status', 'producao')
            ->count();

        return (int) (($switchesProdução / $totalSwitches) * 100);
    }
}