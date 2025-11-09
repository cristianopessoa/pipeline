<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * Model FluxoAnexo - Arquivos de Fluxo
 * 
 * Representa os arquivos anexados aos fluxos (logs, scripts, documentos, etc)
 * 
 * Campos:
 * - fluxo_id: Foreign key para o fluxo
 * - nome_arquivo: Nome original do arquivo
 * - caminho: Caminho do arquivo no storage
 * - tipo: Tipo/extensão do arquivo
 * - tamanho: Tamanho do arquivo em bytes
 */
class FluxoAnexo extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'fluxo_id',
        'nome_arquivo',
        'caminho',
        'tipo',
        'tamanho',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'tamanho' => 'integer',
    ];

    /**
     * Tipos de arquivo permitidos
     */
    public const TIPOS_PERMITIDOS = [
        'txt' => 'Texto',
        'log' => 'Log',
        'pdf' => 'PDF',
        'doc' => 'Word',
        'docx' => 'Word',
        'xls' => 'Excel',
        'xlsx' => 'Excel',
        'jpg' => 'Imagem',
        'jpeg' => 'Imagem',
        'png' => 'Imagem',
        'zip' => 'Arquivo Compactado',
        'py' => 'Script Python',
        'sh' => 'Script Shell',
        'yml' => 'YAML',
        'yaml' => 'YAML',
        'json' => 'JSON',
        'xml' => 'XML'
    ];

    /**
     * Relacionamento: Fluxo ao qual o anexo pertence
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
     * Accessor para o tamanho formatado
     */
    public function getTamanhoFormatadoAttribute(): string
    {
        $bytes = $this->tamanho;
        
        if ($bytes >= 1073741824) {
            return number_format($bytes / 1073741824, 2) . ' GB';
        } elseif ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 2) . ' MB';
        } elseif ($bytes >= 1024) {
            return number_format($bytes / 1024, 2) . ' KB';
        } else {
            return $bytes . ' bytes';
        }
    }

    /**
     * Accessor para o tipo formatado (label)
     */
    public function getTipoLabelAttribute(): string
    {
        return self::TIPOS_PERMITIDOS[$this->tipo] ?? strtoupper($this->tipo);
    }

    /**
     * Verifica se o arquivo é uma imagem
     */
    public function isImagem(): bool
    {
        return in_array($this->tipo, ['jpg', 'jpeg', 'png', 'gif']);
    }

    /**
     * Verifica se o arquivo é um documento
     */
    public function isDocumento(): bool
    {
        return in_array($this->tipo, ['pdf', 'doc', 'docx']);
    }

    /**
     * Verifica se o arquivo é um script
     */
    public function isScript(): bool
    {
        return in_array($this->tipo, ['py', 'sh', 'yml', 'yaml']);
    }

    /**
     * Verifica se o arquivo é um log
     */
    public function isLog(): bool
    {
        return in_array($this->tipo, ['log', 'txt']);
    }

    /**
     * Gera URL para download do arquivo
     */
    public function getDownloadUrlAttribute(): string
    {
        return route('fluxos.anexos.download', ['anexo' => $this->id]);
    }

    /**
     * Deleta o arquivo físico do storage
     */
    public function deleteFile(): bool
    {
        if (Storage::exists($this->caminho)) {
            return Storage::delete($this->caminho);
        }
        
        return true;
    }

    /**
     * Override do método delete para remover arquivo físico
     */
    public function delete()
    {
        $this->deleteFile();
        return parent::delete();
    }

    /**
     * Verifica se o arquivo existe no storage
     */
    public function fileExists(): bool
    {
        return Storage::exists($this->caminho);
    }

    /**
     * Retorna o conteúdo do arquivo (para arquivos de texto)
     */
    public function getContent(): ?string
    {
        if ($this->isLog() || $this->isScript()) {
            return Storage::get($this->caminho);
        }
        
        return null;
    }
}