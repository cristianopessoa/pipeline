import { useState, useEffect } from 'react';
import { Play, Pause, Square, MessageSquare } from 'lucide-react';
import Modal from '../common/Modal';

export default function TarefaTimer({ tarefa, onAction }) {
  const [tempoAtual, setTempoAtual] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [motivoPausa, setMotivoPausa] = useState('');
  const [actionType, setActionType] = useState('');

  useEffect(() => {
    let interval = null;

    if (isRunning) {
      interval = setInterval(() => {
        setTempoAtual(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    // Reset timer quando tarefa muda
    setTempoAtual(0);
    setIsRunning(tarefa?.status === 'em_andamento');
  }, [tarefa]);

  const formatarTempo = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const segs = segundos % 60;

    if (horas > 0) {
      return `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
    }
    return `${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
  };

  const handlePlay = () => {
    if (onAction) {
      onAction(tarefa, 'start');
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setActionType('pause');
    setIsModalOpen(true);
  };

  const handleStop = () => {
    setActionType('stop');
    setIsModalOpen(true);
  };

  const confirmarAcao = () => {
    if (actionType === 'pause') {
      if (onAction) {
        onAction(tarefa, 'pause', motivoPausa);
      }
      setIsRunning(false);
    } else if (actionType === 'stop') {
      if (onAction) {
        onAction(tarefa, 'stop');
      }
      setIsRunning(false);
      setTempoAtual(0);
    }

    setIsModalOpen(false);
    setMotivoPausa('');
    setActionType('');
  };

  const cancelarAcao = () => {
    setIsModalOpen(false);
    setMotivoPausa('');
    setActionType('');
  };

  const getStatusColor = () => {
    switch (tarefa?.status) {
      case 'em_andamento':
        return 'text-green-600 bg-green-100';
      case 'pausada':
        return 'text-orange-600 bg-orange-100';
      case 'concluida':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = () => {
    switch (tarefa?.status) {
      case 'em_andamento':
        return 'Em Andamento';
      case 'pausada':
        return 'Pausada';
      case 'concluida':
        return 'Concluída';
      default:
        return 'Pendente';
    }
  };

  if (!tarefa) return null;

  return (
    <>
      <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-lg ${getStatusColor()}`}>
        <div className="flex items-center gap-2">
          <div className="text-lg font-mono font-bold">
            {formatarTempo(tempoAtual)}
          </div>
          <span className="text-sm font-medium">
            {getStatusText()}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {tarefa.status === 'em_andamento' && (
            <>
              <button
                onClick={handlePause}
                className="p-1.5 text-orange-600 hover:bg-orange-200 rounded transition-colors"
                title="Pausar tarefa"
              >
                <Pause size={16} />
              </button>
              <button
                onClick={handleStop}
                className="p-1.5 text-red-600 hover:bg-red-200 rounded transition-colors"
                title="Parar tarefa"
              >
                <Square size={16} />
              </button>
            </>
          )}

          {(tarefa.status === 'pendente' || tarefa.status === 'pausada') && (
            <button
              onClick={handlePlay}
              className="p-1.5 text-green-600 hover:bg-green-200 rounded transition-colors"
              title="Iniciar tarefa"
            >
              <Play size={16} />
            </button>
          )}

          <button
            onClick={() => {
              // TODO: Abrir modal de comentários
              console.log('Comentários da tarefa:', tarefa.id);
            }}
            className="p-1.5 text-blue-600 hover:bg-blue-200 rounded transition-colors"
            title="Adicionar comentário"
          >
            <MessageSquare size={16} />
          </button>
        </div>
      </div>

      {/* Modal de Confirmação */}
      <Modal
        isOpen={isModalOpen}
        onClose={cancelarAcao}
        title={actionType === 'pause' ? 'Pausar Tarefa' : 'Parar Tarefa'}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {actionType === 'pause' ? 'Motivo da pausa:' : 'Confirmar parada da tarefa'}
            </h3>

            {actionType === 'pause' ? (
              <textarea
                value={motivoPausa}
                onChange={(e) => setMotivoPausa(e.target.value)}
                placeholder="Ex: Pausa para almoço, aguardando resposta..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            ) : (
              <p className="text-gray-600">
                Tem certeza que deseja parar a tarefa "{tarefa.nome}"?
                <br />
                <span className="text-sm text-gray-500">
                  Tempo trabalhado: {formatarTempo(tempoAtual)}
                </span>
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={cancelarAcao}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={confirmarAcao}
              disabled={actionType === 'pause' && !motivoPausa.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {actionType === 'pause' ? 'Pausar' : 'Parar'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}