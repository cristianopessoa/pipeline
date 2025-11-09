export const CHECKLIST_STRUCTURE = {
    secao1_equipamentos_comunicacao: {
        title: "Seção 1.1: Equipamentos de Comunicação",
        items: [
            { id: "item_1_1_1", label: "Switch Huawei S5732-H48UM2CZ-V2", type: "boolean" },
            { id: "item_1_1_2", label: "Cabos de força padrão NBR 14136", type: "boolean" },
            // ... (outros 6 itens)
        ],
    },
    secao1_ferramentas_manuais: {
        title: "Seção 1.2: Ferramentas Manuais",
        items: [
            { id: "item_1_2_1", label: "Chave Philips", type: "boolean" },
            // ... (outros 5 itens)
        ],
    },
    secao1_cabos_acessorios: {
        title: "Seção 1.3: Cabos e Acessórios",
        items: [
            { id: "item_1_3_1", label: "Cabos UTP CAT 6 (cores diversas)", type: "boolean" },
            // ... (outros 5 itens)
        ],
    },
    secao2_energia_rack: {
        title: "Seção 2: Infraestrutura Elétrica e de Rack",
        items: [
            { id: "item_2_1", label: "Tomadas elétricas padrão NBR 14136 disponíveis", type: "boolean" },
            // ... (outros 8 itens)
        ],
    },
    secao3_equipamentos_antigos: {
        title: "Seção 3: Etiquetagem e Identificação",
        items: [
            { id: "item_3_1", label: "Equipamentos antigos devidamente identificados", type: "boolean" },
            // ... (outros 10 itens)
        ],
    },
    secao4_tomadas: {
        title: "Seção 4: Vistoria Visual dos Racks",
        items: [
            { id: "item_4_1", label: "Tomadas e réguas de energia em bom estado", type: "boolean" },
            // ... (outros 12 itens)
        ],
    },
    secao5_fotos_antes: {
        title: "Seção 5: Registro Fotográfico",
        items: [
            { id: "item_5_1", label: "Fotos frontais e traseiras dos racks", type: "boolean" },
            { id: "item_5_2", label: "Fotos dos equipamentos a serem substituídos", type: "boolean" },
        ],
    },
    secao6_antes_vistoria: {
        title: "Seção 6: Comunicação e Coordenação",
        items: [
            { id: "item_6_1", label: "Comunicação com a equipe local do BB", type: "boolean" },
            // ... (outros 12 itens)
        ],
    },
};