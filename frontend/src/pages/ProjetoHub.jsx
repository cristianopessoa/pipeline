import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

### 3. Adição da Rota no `App.jsx`

Finalmente, adicionamos a rota para que a URL `/projeto/:projetoId/checklist` renderize o novo formulário.

```diff
--- a/c:\projetos\pipeline\frontend\src\App.jsx
+++ b/c:\projetos\pipeline\frontend\src\App.jsx
import { FaClipboardList, FaTools, FaTasks, FaRocket } from 'react-icons/fa';
import api from '../services/api'; // Importando o serviço de API

const faseInfo = {
  planejamento: { icon: <FaClipboardList size={40} />, title: 'Planejamento', color: 'bg-blue-500', description: 'Definir escopo, objetivos e riscos do projeto.' },
  preparacao: { icon: <FaTools size={40} />, title: 'Preparação', color: 'bg-purple-500', description: 'Organizar materiais, equipe e documentação técnica.' },
  checklist: { icon: <FaTasks size={40} />, title: 'Checklist Pré-Implantação', color: 'bg-orange-500', description: 'Executar o checklist BBTS (POP 25.1) antes da migração.' },
  implantacao: { icon: <FaRocket size={40} />, title: 'Implantação', color: 'bg-green-500', description: 'Registrar a execução, testes e resultados da migração.' },
};

const FaseCard = ({ fase, onClick, status, isPreviousComplete }) => {
  const { icon, title, color, description } = faseInfo[fase];

  const handleCardClick = () => {
    if (!isPreviousComplete) {
      if (window.confirm(`A fase anterior não foi concluída. Deseja continuar mesmo assim?`)) {
        onClick();
      }
    } else {
      onClick();
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`p-6 rounded-lg shadow-lg text-white cursor-pointer transform hover:scale-105 transition-transform duration-300 ${color}`}
    >
      <div className="flex items-center mb-4">
        {icon}
        <h2 className="text-2xl font-bold ml-4">{title}</h2>
      </div>
      <p className="mb-4">{description}</p>
      <div className="text-right font-semibold">
        Status: <span className="font-bold uppercase">{status || 'Não Iniciado'}</span>
      </div>
    </div>
  );
};

const ProjetoHub = () => {
  const { projetoId } = useParams();
  const navigate = useNavigate();
  const [projeto, setProjeto] = useState(null);
  const [fasesStatus, setFasesStatus] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjetoData = async () => {
      setLoading(true);
      try {
        // 1. Busca os dados principais do projeto
        const projRes = await api.get(`/projetos/${projetoId}`);
        setProjeto(projRes.data.data);

        // 2. Busca o status de cada fase em paralelo
        const fasesPromises = {
          planejamento: api.get(`/planejamentos/projeto/${projetoId}`).catch(() => ({ data: null })),
          preparacao: api.get(`/preparacoes/projeto/${projetoId}`).catch(() => ({ data: null })),
          checklist: api.get(`/checklists/projeto/${projetoId}`).catch(() => ({ data: null })),
          implantacao: api.get(`/implantacoes/projeto/${projetoId}`).catch(() => ({ data: null })),
        };

        const responses = await Promise.all(Object.values(fasesPromises));
        const keys = Object.keys(fasesPromises);

        const newFasesStatus = {};
        responses.forEach((res, index) => {
          const faseKey = keys[index];
          const faseData = res?.data?.data;
          
          if (faseData) {
            // Determina o status baseado nos campos de cada fase
            if (faseKey === 'planejamento') newFasesStatus[faseKey] = faseData.aprovado ? 'Aprovado' : 'Em Andamento';
            else if (faseKey === 'preparacao') newFasesStatus[faseKey] = faseData.status_preparacao || 'Não Iniciado';
            else if (faseKey === 'checklist') newFasesStatus[faseKey] = faseData.status_go_nogo || 'Não Iniciado';
            else if (faseKey === 'implantacao') newFasesStatus[faseKey] = faseData.status_implantacao || 'Não Iniciado';
          } else {
            newFasesStatus[faseKey] = 'Não Iniciado';
          }
        });
        
        setFasesStatus(newFasesStatus);
      } catch (error) {
        console.error("Erro ao buscar dados do projeto:", error);
        setProjeto({ nome: `Erro ao carregar projeto ${projetoId}` });
      } finally {
        setLoading(false);
      }
    };

    fetchProjetoData();
  }, [projetoId]);

  const fases = ['planejamento', 'preparacao', 'checklist', 'implantacao'];

  if (loading) {
    return <div className="text-center p-8">Carregando dados do projeto...</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8 text-center">{projeto?.nome}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {fases.map((fase, index) => (
          <FaseCard
            key={fase}
            fase={fase}
            status={fasesStatus[fase] || 'Não Iniciado'}
            // Simplificando a lógica de "fase anterior completa" por enquanto
            isPreviousComplete={true} 
            onClick={() => navigate(`/projeto/${projetoId}/${fase}`)}
          />
        ))}
      </div>
    </div>
  );
};

export default ProjetoHub;