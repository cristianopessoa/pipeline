<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Model User - Analistas V2MR
 * 
 * Representa os analistas da V2MR que trabalham no projeto de migração
 * 
 * Campos:
 * - nome: Nome completo do analista
 * - email: Email único (usado para login)
 * - password: Senha hash
 * - cargo: Nível de acesso (admin, coordenador, analista, visualizador)
 * - nivel: Senioridade (junior, pleno, senior)
 * - certificacao: Certificações técnicas
 * - disponibilidade: Disponibilidade para trabalho
 * - modalidade: Forma de trabalho (remoto, presencial, híbrido)
 * - foto: URL da foto de perfil
 * - status: Usuário ativo ou inativo
 */
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nome',
        'email',
        'password',
        'cargo',
        'nivel',
        'certificacao',
        'disponibilidade',
        'modalidade',
        'foto',
        'status',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'status' => 'boolean',
    ];

    /**
     * Valores permitidos para o campo cargo
     */
    public const CARGOS = [
        'admin' => 'Administrador',
        'coordenador' => 'Coordenador',
        'analista' => 'Analista',
        'visualizador' => 'Visualizador'
    ];

    /**
     * Valores permitidos para o campo nivel
     */
    public const NIVEIS = [
        'junior' => 'Júnior',
        'pleno' => 'Pleno',
        'senior' => 'Sênior'
    ];

    /**
     * Relacionamento: Fluxos que o usuário é responsável
     */
    public function fluxos()
    {
        return $this->hasMany(Fluxo::class);
    }

    /**
     * Verifica se o usuário é admin
     */
    public function isAdmin(): bool
    {
        return $this->cargo === 'admin';
    }

    /**
     * Verifica se o usuário é coordenador
     */
    public function isCoordenador(): bool
    {
        return $this->cargo === 'coordenador';
    }

    /**
     * Verifica se o usuário pode editar um fluxo
     */
    public function canEditFluxo(Fluxo $fluxo): bool
    {
        return $this->isAdmin() || 
               $this->isCoordenador() || 
               $this->id === $fluxo->user_id;
    }

    /**
     * Scope para filtrar usuários ativos
     */
    public function scopeActive($query)
    {
        return $query->where('status', true);
    }

    /**
     * Scope para filtrar por cargo
     */
    public function scopeCargo($query, string $cargo)
    {
        return $query->where('cargo', $cargo);
    }

    /**
     * Accessor para o nome do cargo (label)
     */
    public function getCargoLabelAttribute(): string
    {
        return self::CARGOS[$this->cargo] ?? $this->cargo;
    }

    /**
     * Accessor para o nome do nível (label)
     */
    public function getNivelLabelAttribute(): string
    {
        return self::NIVEIS[$this->nivel] ?? $this->nivel;
    }
}