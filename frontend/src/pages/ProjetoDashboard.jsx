import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaClipboardList, FaTools, FaCheckDouble, FaTruckLoading } from 'react-icons/fa';

// Mock de dados da API, substituir pela chamada real
const fetchProjectDetails = async (id) => ({
    id,
    nome: `Projeto de Migração - Site ${id}`,
    statusGeral: 45,
    fases: {
        planejamento: { status: 'Concluído', responsavel: 'Ana', atualizado: '2025-11-07' },
        preparacao: { status: 'Em Andamento', responsavel: 'Bruno', atualizado: '2025-11-08' },
        checklist: { status: 'Pendente', responsavel: 'Carlos', atualizado: null },
        implantacao: { status: 'Não Iniciado', responsavel: null, atualizado: null },
    }
});

const FaseCard = ({ icon, titulo, fase, onClick }) => {
    const statusCores = {
        'Concluído': 'bg-green-100 text-green-800 border-green-300',
        'Em Andamento': 'bg-blue-100 text-blue-800 border-blue-300',
        'Pendente': 'bg-yellow-100 text-yellow-800 border-yellow-300',
        'Não Iniciado': 'bg-gray-100 text-gray-600 border-gray-300',
    };

    return (
        <div
            onClick={onClick}
            className={`p-6 rounded-lg border-2 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer ${statusCores[fase.status]}`}
        >
            <div className="flex items-center mb-4">
                {icon}
                <h3 className="text-2xl font-bold ml-4">{titulo}</h3>
            </div>
            <p><strong>Status:</strong> {fase.status}</p>
            <p><strong>Responsável:</strong> {fase.responsavel || 'N/A'}</p>
            {fase.atualizado && <p className="text-sm mt-2">Última atualização: {fase.atualizado}</p>}
        </div>
    );
};

const ProjetoDashboard = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [projeto, setProjeto] = useState(null);

    useEffect(() => {
        fetchProjectDetails(id).then(setProjeto);
    }, [id]);

    const handleFaseClick = (faseNome, faseAnteriorStatus) => {
        if (faseAnteriorStatus !== 'Concluído') {
            if (!window.confirm(`Atenção: A fase anterior (${faseNome}) não foi concluída. Deseja continuar mesmo assim?`)) {
                return;
            }
        }
        navigate(`/projetos/${id}/${faseNome.toLowerCase()}`);
    };

    if (!projeto) return <div>Carregando...</div>;

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <h1 className="text-4xl font-bold mb-2">{projeto.nome}</h1>
            <p className="text-lg text-gray-600 mb-6">Selecione uma fase para visualizar ou editar as tarefas.</p>

            <div className="mb-8">
                <p className="font-semibold">Progresso Geral</p>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                        className="bg-blue-600 h-4 rounded-full"
                        style={{ width: `${projeto.statusGeral}%` }}
                    ></div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FaseCard
                    icon={<FaClipboardList size={32} className="text-blue-500" />}
                    titulo="Planejamento"
                    fase={projeto.fases.planejamento}
                    onClick={() => navigate(`/projetos/${id}/planejamento`)}
                />
                <FaseCard
                    icon={<FaTools size={32} className="text-purple-500" />}
                    titulo="Preparação"
                    fase={projeto.fases.preparacao}
                    onClick={() => handleFaseClick('Planejamento', projeto.fases.planejamento.status)}
                />
                <FaseCard
                    icon={<FaCheckDouble size={32} className="text-orange-500" />}
                    titulo="Checklist"
                    fase={projeto.fases.checklist}
                    onClick={() => handleFaseClick('Preparação', projeto.fases.preparacao.status)}
                />
                <FaseCard
                    icon={<FaTruckLoading size={32} className="text-green-500" />}
                    titulo="Implantação"
                    fase={projeto.fases.implantacao}
                    onClick={() => handleFaseClick('Checklist', projeto.fases.checklist.status)}
                />
            </div>
        </div>
    );
};

export default ProjetoDashboard;