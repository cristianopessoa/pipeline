import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function TarefaComentarios({ tarefa, users = [], onClose }) {
  const [comentarios, setComentarios] = useState([]);
  const [novoComentario, setNovoComentario] = useState('');
  const [tipo, setTipo] = useState('geral');
  const [userId, setUserId] = useState(tarefa?.analista_id || null);
  const [userNome, setUserNome] = useState(tarefa?.analista_nome || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComentarios();
  }, [tarefa?.id]);

  const loadComentarios = async () => {
    if (!tarefa?.id) return;
    try {
      setLoading(true);
      const res = await api.get(`/tarefas/${tarefa.id}/comentarios`);
      setComentarios(res.data.data || []);
    } catch (err) {
      console.error('Erro ao carregar comentários:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!novoComentario.trim()) return;
    try {
      await api.post(`/tarefas/${tarefa.id}/comentarios`, {
        comentario: novoComentario.trim(),
        tipo,
        user_id: userId,
        user_nome: userNome
      });
      setNovoComentario('');
      await loadComentarios();
    } catch (err) {
      console.error('Erro ao adicionar comentário:', err);
      alert('Erro ao adicionar comentário');
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-b pb-2">
        <div className="text-sm text-gray-600">Tarefa</div>
        <div className="font-medium text-gray-900">{tarefa?.nome}</div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Tipo</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
              <option value="geral">Geral</option>
              <option value="bloqueio">Bloqueio</option>
              <option value="observacao">Observação</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Usuário</label>
            <select value={userId || ''} onChange={(e) => {
              const id = e.target.value ? Number(e.target.value) : null;
              setUserId(id);
              const u = users.find((u) => u.id === id);
              setUserNome(u ? u.nome : '');
            }} className="w-full px-3 py-2 border rounded-lg">
              <option value="">Não atribuído</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.nome}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Comentário</label>
          <textarea value={novoComentario} onChange={(e) => setNovoComentario(e.target.value)} className="w-full px-3 py-2 border rounded-lg" rows={3} placeholder="Escreva um comentário" />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">Fechar</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Adicionar</button>
        </div>
      </form>

      <div className="mt-4">
        <div className="text-sm font-medium text-gray-700 mb-2">Comentários</div>
        {loading ? (
          <div className="text-gray-500">Carregando...</div>
        ) : comentarios.length === 0 ? (
          <div className="text-gray-500">Nenhum comentário</div>
        ) : (
          <ul className="space-y-3">
            {comentarios.map((c) => (
              <li key={c.id} className="bg-gray-50 rounded-lg p-3">
                <div className="text-sm text-gray-600">{new Date(c.created_at).toLocaleString('pt-BR')}</div>
                <div className="text-gray-900">{c.comentario}</div>
                <div className="text-xs text-gray-500">{c.tipo} {c.user_nome ? `• ${c.user_nome}` : ''}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}