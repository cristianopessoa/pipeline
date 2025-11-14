/**
 * Service para integração com API Grok (xAI)
 * Módulo independente - não afeta outros services
 * Para usar: adicione VITE_GROK_API_KEY no .env
 */

const GROK_API_URL = import.meta.env.VITE_GROK_API_URL || 'https://api.x.ai/v1/chat/completions';
const API_KEY = import.meta.env.VITE_GROK_API_KEY;

class GrokService {
  async chat(messages, options = {}) {
    if (!API_KEY) {
      throw new Error('Chave da API Grok não configurada. Adicione VITE_GROK_API_KEY no .env');
    }

    const defaultOptions = {
      model: 'grok-beta',  // Ou o modelo disponível (ver docs xAI)
      temperature: 0.7,
      max_tokens: 1000,
      ...options
    };

    try {
      const response = await fetch(GROK_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          ...defaultOptions
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erro na API Grok: ${response.status} - ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || 'Resposta vazia da API';
    } catch (error) {
      console.error('Erro ao chamar Grok API:', error);
      throw error;
    }
  }

  // Exemplos de uso modular para o projeto RedeMan
  async analisarTarefa(descricaoTarefa) {
    const prompt = `Analise esta tarefa de migração de switches Huawei: "${descricaoTarefa}". Forneça sugestões de passos, riscos e tempo estimado. Responda em português com lista numerada.`;
    return this.chat([{ role: 'user', content: prompt }]);
  }

  async sugerirConfigSwitch(modeloSwitch) {
    const prompt = `Sugira configurações iniciais para um switch Huawei modelo ${modeloSwitch}. Inclua VLANs básicas, segurança e best practices para migração. Responda em português.`;
    return this.chat([{ role: 'user', content: prompt }]);
  }

  async validarPlanejamento(projetoDescricao) {
    const prompt = `Valide este planejamento de projeto de migração: "${projetoDescricao}". Identifique gaps, riscos e melhorias. Responda em português com lista numerada.`;
    return this.chat([{ role: 'user', content: prompt }]);
  }

  async gerarRelatorioSite(siteData) {
    const prompt = `Gere um relatório resumido para o site: Código ${siteData.codigo}, Nome ${siteData.nome}, Cidade ${siteData.cidade}. Inclua status de switches e recomendações. Responda em português.`;
    return this.chat([{ role: 'user', content: prompt }]);
  }
}

export default new GrokService();