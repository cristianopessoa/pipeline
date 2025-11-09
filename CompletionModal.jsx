import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function CompletionModal({ isOpen, onClose, proximaFase }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleContinue = () => {
    navigate(`/tarefas/projeto/1/${proximaFase}`);
  };

  const handleSchedule = () => {
    alert('Funcionalidade de agendamento em desenvolvimento!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-xl text-center">
        <h2 className="text-2xl font-bold mb-4">Fase Concluída!</h2>
        <p className="mb-6">O que você gostaria de fazer agora?</p>
        <div className="flex justify-center gap-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">Fechar</button>
          <button onClick={handleSchedule} className="px-4 py-2 bg-blue-500 text-white rounded">Agendar Próxima Fase</button>
          <button onClick={handleContinue} className="px-4 py-2 bg-green-500 text-white rounded">
            Iniciar Próxima Fase ({proximaFase})
          </button>
        </div>
      </div>
    </div>
  );
}