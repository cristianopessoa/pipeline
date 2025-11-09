import { useState, useEffect } from 'react';
import CodeEditor from '../common/CodeEditor';

export default function SiteForm({ site, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    nome: '',
    sigla: '',
    tipo_site: 'normal',
    qtd_switch_core: 1,
    qtd_switch_distribuicao: 2,
    qtd_switch_acesso: 2,
    status: 'aguardando',
    observacoes: ''
  });

  const [coreSwitches, setCoreSwitches] = useState([{ serial: '', versao: '', ip: '' }])
  const [distribuicaoSwitches, setDistribuicaoSwitches] = useState([{ serial: '', versao: '', ip: '' }, { serial: '', versao: '', ip: '' }])
  const [acessoSwitches, setAcessoSwitches] = useState([{ serial: '', versao: '', ip: '' }, { serial: '', versao: '', ip: '' }])

  const [scriptCore, setScriptCore] = useState('')
  const [scriptDistribuicao, setScriptDistribuicao] = useState('')
  const [scriptAcesso, setScriptAcesso] = useState('')

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (site) {
      setFormData({
        nome: site.nome || '',
        sigla: site.sigla || '',
        tipo_site: site.tipo_site || 'normal',
        qtd_switch_core: site.qtd_switch_core || 1,
        qtd_switch_distribuicao: site.qtd_switch_distribuicao || 2,
        qtd_switch_acesso: site.qtd_switch_acesso || 2,
        status: site.status || 'aguardando',
        observacoes: site.observacoes || ''
      });

      // Pré-carregar detalhes dos switches se existirem no objeto do site
      if (Array.isArray(site.core_switches) && site.core_switches.length) {
        setCoreSwitches(site.core_switches.map(s => ({ serial: s.serial || '', versao: s.versao || '', ip: s.ip || '' })))
      }
      if (Array.isArray(site.distribuicao_switches) && site.distribuicao_switches.length) {
        setDistribuicaoSwitches(site.distribuicao_switches.map(s => ({ serial: s.serial || '', versao: s.versao || '', ip: s.ip || '' })))
      }
      if (Array.isArray(site.acesso_switches) && site.acesso_switches.length) {
        setAcessoSwitches(site.acesso_switches.map(s => ({ serial: s.serial || '', versao: s.versao || '', ip: s.ip || '' })))
      }
      setScriptCore(site.script_core || '')
      setScriptDistribuicao(site.script_distribuicao || '')
      setScriptAcesso(site.script_acesso || '')
    }
  }, [site]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  const handleTipoSiteChange = (tipo) => {
    setFormData(prev => ({
      ...prev,
      tipo_site: tipo,
      // Reset valores ao mudar tipo
      qtd_switch_core: tipo === 'core' ? Math.max(prev.qtd_switch_core || 1, 1) : prev.qtd_switch_core,
      qtd_switch_distribuicao: tipo === 'normal' ? 2 : 0,
      qtd_switch_acesso: tipo === 'normal' ? 2 : 0
    }));
  };

  // Sincronizar arrays de switches com as quantidades
  useEffect(() => {
    if (formData.tipo_site === 'core') {
      const count = Math.max(parseInt(formData.qtd_switch_core) || 1, 1)
      setCoreSwitches(prev => {
        const arr = [...prev]
        while (arr.length < count) arr.push({ serial: '', versao: '', ip: '' })
        while (arr.length > count) arr.pop()
        return arr
      })
    } else {
      const dist = Math.max(parseInt(formData.qtd_switch_distribuicao) || 0, 0)
      const acc = Math.max(parseInt(formData.qtd_switch_acesso) || 0, 0)
      setDistribuicaoSwitches(prev => {
        const arr = [...prev]
        while (arr.length < dist) arr.push({ serial: '', versao: '', ip: '' })
        while (arr.length > dist) arr.pop()
        return arr
      })
      setAcessoSwitches(prev => {
        const arr = [...prev]
        while (arr.length < acc) arr.push({ serial: '', versao: '', ip: '' })
        while (arr.length > acc) arr.pop()
        return arr
      })
    }
  }, [formData.tipo_site, formData.qtd_switch_core, formData.qtd_switch_distribuicao, formData.qtd_switch_acesso])

  const updateSwitchItem = (listName, index, field, value) => {
    const updater = (arr) => arr.map((item, i) => i === index ? { ...item, [field]: value } : item)
    if (listName === 'core') setCoreSwitches(prev => updater(prev))
    if (listName === 'dist') setDistribuicaoSwitches(prev => updater(prev))
    if (listName === 'acc') setAcessoSwitches(prev => updater(prev))
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSubmit = {
        ...formData,
        core_switches: formData.tipo_site === 'core' ? coreSwitches : [],
        distribucao_switches: formData.tipo_site === 'normal' ? distribucaoSwitches : undefined,
        distribuicao_switches: formData.tipo_site === 'normal' ? distribucaoSwitches : [],
        acesso_switches: formData.tipo_site === 'normal' ? acessoSwitches : [],
        script_core: formData.tipo_site === 'core' ? scriptCore : '',
        script_distribuicao: scriptDistribuicao,
        script_acesso: scriptAcesso
      };

      await onSubmit(dataToSubmit);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar site. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informações Principais */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome do Site *
          </label>
          <input
            type="text"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: Agência Centro"
          />
        </div>
      </div>

      {/* Localização removida: cidade, estado e campus */}

      {/* Sigla e Endereço */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Sigla do Site
          </label>
          <input
            type="text"
            name="sigla"
            value={formData.sigla}
            onChange={handleChange}
            maxLength={10}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: SPCC"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="aguardando">Aguardando</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {/* Endereço removido */}

      {/* Tipo de Site - Radio Buttons */}
      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Tipo de Site *
        </label>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="tipo_site"
              value="normal"
              checked={formData.tipo_site === 'normal'}
              onChange={() => handleTipoSiteChange('normal')}
              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Site Normal</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="tipo_site"
              value="core"
              checked={formData.tipo_site === 'core'}
              onChange={() => handleTipoSiteChange('core')}
              className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
            />
            <span className="text-sm font-medium text-gray-700">Site Core</span>
          </label>
        </div>
      </div>

      {/* Equipamentos - Condicional baseado no tipo */}
      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-sm font-medium text-gray-900 mb-4">
          Quantidade de Equipamentos
        </h3>

        {formData.tipo_site === 'normal' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Switches de Distribuição
              </label>
              <input
                type="number"
                name="qtd_switch_distribuicao"
                value={formData.qtd_switch_distribuicao}
                onChange={handleChange}
                min="0"
                max="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">Padrão: 2 switches</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Switches de Acesso
              </label>
              <input
                type="number"
                name="qtd_switch_acesso"
                value={formData.qtd_switch_acesso}
                onChange={handleChange}
                min="0"
                max="50"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">Padrão: 2 switches</p>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Switches Core
            </label>
            <input
              type="number"
              name="qtd_switch_core"
              value={formData.qtd_switch_core}
              onChange={handleChange}
              min="0"
              max="10"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              placeholder="Digite a quantidade de switches core"
            />
            <p className="text-xs text-gray-500 mt-1">Somente para sites Core</p>
          </div>
        )}

        {/* Detalhes dos Switches */}
        {formData.tipo_site === 'core' ? (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Detalhes — Switches Core</h3>
            <div className="space-y-3">
              {coreSwitches.map((sw, idx) => (
                <div key={`core-${idx}`} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border rounded">
                  <input
                    type="text"
                    placeholder={`Serial #${idx+1}`}
                    value={sw.serial}
                    onChange={(e) => updateSwitchItem('core', idx, 'serial', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder={`Versão #${idx+1}`}
                    value={sw.versao}
                    onChange={(e) => updateSwitchItem('core', idx, 'versao', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded"
                  />
                  <input
                    type="text"
                    placeholder={`IP #${idx+1}`}
                    value={sw.ip}
                    onChange={(e) => updateSwitchItem('core', idx, 'ip', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Detalhes — Switches de Distribuição</h3>
              <div className="space-y-3">
                {distribuicaoSwitches.map((sw, idx) => (
                  <div key={`dist-${idx}`} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border rounded">
                    <input
                      type="text"
                      placeholder={`Serial #${idx+1}`}
                      value={sw.serial}
                      onChange={(e) => updateSwitchItem('dist', idx, 'serial', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded"
                    />
                    <input
                      type="text"
                      placeholder={`Versão #${idx+1}`}
                      value={sw.versao}
                      onChange={(e) => updateSwitchItem('dist', idx, 'versao', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded"
                    />
                    <input
                      type="text"
                      placeholder={`IP #${idx+1}`}
                      value={sw.ip}
                      onChange={(e) => updateSwitchItem('dist', idx, 'ip', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Detalhes — Switches de Acesso</h3>
              <div className="space-y-3">
                {acessoSwitches.map((sw, idx) => (
                  <div key={`acc-${idx}`} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border rounded">
                    <input
                      type="text"
                      placeholder={`Serial #${idx+1}`}
                      value={sw.serial}
                      onChange={(e) => updateSwitchItem('acc', idx, 'serial', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded"
                    />
                    <input
                      type="text"
                      placeholder={`Versão #${idx+1}`}
                      value={sw.versao}
                      onChange={(e) => updateSwitchItem('acc', idx, 'versao', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded"
                    />
                    <input
                      type="text"
                      placeholder={`IP #${idx+1}`}
                      value={sw.ip}
                      onChange={(e) => updateSwitchItem('acc', idx, 'ip', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Scripts de Configuração / Observações */}
      <div className="space-y-4">
        {formData.tipo_site === 'core' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Script — Core</label>
            <CodeEditor
              value={scriptCore}
              onChange={setScriptCore}
              language="bash"
              minHeight={180}
              variant="terminal"
              placeholder="Cole aqui o script de configuração dos switches CORE..."
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Script — Distribuição</label>
          <CodeEditor
            value={scriptDistribuicao}
            onChange={setScriptDistribuicao}
            language="bash"
            minHeight={180}
            variant="terminal"
            placeholder="Cole aqui o script de configuração dos switches de DISTRIBUIÇÃO..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Script — Acesso</label>
          <CodeEditor
            value={scriptAcesso}
            onChange={setScriptAcesso}
            language="bash"
            minHeight={180}
            variant="terminal"
            placeholder="Cole aqui o script de configuração dos switches de ACESSO..."
          />
        </div>
      </div>

      {/* Botões */}
      <div className="flex justify-end gap-2 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          disabled={loading}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Salvando...' : site ? 'Atualizar Site' : 'Criar Site'}
        </button>
      </div>
    </form>
  );
}