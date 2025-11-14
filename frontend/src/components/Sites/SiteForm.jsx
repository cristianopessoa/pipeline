import { useState, useEffect } from 'react';
import CodeEditor from '../common/CodeEditor';

export default function SiteForm({ site, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    codigo: '',
    nome: '',
    cidade: '',
    estado: '',
    campus: '',
    sigla: '',
    tipo_site: 'normal',
    qtd_device_core: 1,
qtd_device_distribuicao: 2,
qtd_device_acesso: 2,
    status: 'aguardando',
    observacoes: ''
  });

  const [coreDevices, setCoreDevices] = useState([{ serial: '', versao: '', ip: '' }])
const [distribuicaoDevices, setDistribuicaoDevices] = useState([{ serial: '', versao: '', ip: '' }, { serial: '', versao: '', ip: '' }])
const [acessoDevices, setAcessoDevices] = useState([{ serial: '', versao: '', ip: '' }, { serial: '', versao: '', ip: '' }])

  const [scriptCore, setScriptCore] = useState('')
  const [scriptDistribuicao, setScriptDistribuicao] = useState('')
  const [scriptAcesso, setScriptAcesso] = useState('')

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (site) {
      setFormData({
        codigo: site.codigo || '',
        nome: site.nome || '',
        cidade: site.cidade || '',
        estado: site.estado || '',
        campus: site.campus || '',
        sigla: site.sigla || '',
        tipo_site: site.tipo_site || 'normal',
        qtd_device_core: site.qtd_device_core || 1,
qtd_device_distribuicao: site.qtd_device_distribuicao || 2,
qtd_device_acesso: site.qtd_device_acesso || 2,
        status: site.status || 'aguardando',
        observacoes: site.observacoes || ''
      });

      // Pré-carregar detalhes dos devices se existirem no objeto do site
if (Array.isArray(site.core_devices) && site.core_devices.length) {
setCoreDevices(site.core_devices.map(s => ({ serial: s.serial || '', versao: s.versao || '', ip: s.ip || '' })))
}
if (Array.isArray(site.distribuicao_devices) && site.distribuicao_devices.length) {
setDistribuicaoDevices(site.distribuicao_devices.map(s => ({ serial: s.serial || '', versao: s.versao || '', ip: s.ip || '' })))
}
if (Array.isArray(site.acesso_devices) && site.acesso_devices.length) {
setAcessoDevices(site.acesso_devices.map(s => ({ serial: s.serial || '', versao: s.versao || '', ip: s.ip || '' })))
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
      qtd_device_core: tipo === 'core' ? Math.max(prev.qtd_device_core || 1, 1) : prev.qtd_device_core,
qtd_device_distribuicao: tipo === 'normal' ? 2 : 0,
qtd_device_acesso: tipo === 'normal' ? 2 : 0
    }));
  };

  // Sincronizar arrays de devices com as quantidades
  useEffect(() => {
    if (formData.tipo_site === 'core') {
      const count = Math.max(parseInt(formData.qtd_device_core) || 1, 1)
setCoreDevices(prev => {
        const arr = [...prev]
        while (arr.length < count) arr.push({ serial: '', versao: '', ip: '' })
        while (arr.length > count) arr.pop()
        return arr
      })
    } else {
      const dist = Math.max(parseInt(formData.qtd_device_distribuicao) || 0, 0)
const acc = Math.max(parseInt(formData.qtd_device_acesso) || 0, 0)
setDistribuicaoDevices(prev => {
        const arr = [...prev]
        while (arr.length < dist) arr.push({ serial: '', versao: '', ip: '' })
        while (arr.length > dist) arr.pop()
        return arr
      })
      setAcessoDevices(prev => {
        const arr = [...prev]
        while (arr.length < acc) arr.push({ serial: '', versao: '', ip: '' })
        while (arr.length > acc) arr.pop()
        return arr
      })
    }
  }, [formData.tipo_site, formData.qtd_device_core, formData.qtd_device_distribuicao, formData.qtd_device_acesso])

  const updateDeviceItem = (listName, index, field, value) => {
    const updater = (arr) => arr.map((item, i) => i === index ? { ...item, [field]: value } : item)
    if (listName === 'core') setCoreDevices(prev => updater(prev))
if (listName === 'dist') setDistribuicaoDevices(prev => updater(prev))
if (listName === 'acc') setAcessoDevices(prev => updater(prev))
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSubmit = {
        ...formData,
        core_devices: formData.tipo_site === 'core' ? coreDevices : [],
        distribuicao_devices: formData.tipo_site === 'normal' ? distribuicaoDevices : [],
        acesso_devices: formData.tipo_site === 'normal' ? acessoDevices : [],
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
    <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg shadow p-4 md:p-5">
      {/* Informações Principais */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Código do Site *
          </label>
          <input
            type="text"
            name="codigo"
            value={formData.codigo}
            onChange={handleChange}
            required
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: S001"
          />
        </div>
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
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: Agência Centro"
          />
        </div>
      </div>

      {/* Localização */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Cidade *</label>
          <input
            type="text"
            name="cidade"
            value={formData.cidade}
            onChange={handleChange}
            required
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: São Paulo"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Estado *</label>
          <input
            type="text"
            name="estado"
            value={formData.estado}
            onChange={handleChange}
            required
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: SP"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Campus *</label>
          <input
            type="text"
            name="campus"
            value={formData.campus}
            onChange={handleChange}
            required
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Ex: Campus Central"
          />
        </div>
      </div>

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
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
            className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
              className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-2 focus:ring-primary-500"
            />
            <span className="text-sm font-medium text-gray-700">Site Normal</span>
          </label>
        </div>
      </div>

      {/* Equipamentos - Condicional baseado no tipo */}
      <div className="p-4 bg-primary-50 rounded-lg border border-primary-200">
        <h3 className="text-sm font-medium text-gray-900 mb-4">
          Quantidade de Equipamentos
        </h3>

        {formData.tipo_site === 'normal' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Devices de Distribuição
              </label>
              <input
                type="number"
                name="qtd_device_distribuicao"
value={formData.qtd_device_distribuicao}
                onChange={handleChange}
                min="0"
                max="10"
                className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">Padrão: 2 devices</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Devices de Acesso
              </label>
              <input
                type="number"
                name="qtd_device_acesso"
                value={formData.qtd_device_acesso}
                onChange={handleChange}
                min="0"
                max="50"
                className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">Padrão: 2 devices</p>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Devices Core
            </label>
            <input
              type="number"
              name="qtd_device_core"
              value={formData.qtd_device_core}
              onChange={handleChange}
              min="0"
              max="10"
              className="block w-full px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              placeholder="Digite a quantidade de devices core"
            />
            <p className="text-xs text-gray-500 mt-1">Somente para sites Core</p>
          </div>
        )}

        {/* Detalhes dos Devices */}
        {formData.tipo_site === 'core' ? (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Detalhes — Devices Core</h3>
            <div className="space-y-3">
              {coreDevices.map((sw, idx) => (
                <div key={`core-${idx}`} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-white border border-gray-200 rounded-lg">
                  <input
                    type="text"
                    placeholder={`Serial #${idx+1}`}
                    value={sw.serial}
                    onChange={(e) => updateDeviceItem('core', idx, 'serial', e.target.value)}
                    className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <input
                    type="text"
                    placeholder={`Versão #${idx+1}`}
                    value={sw.versao}
                    onChange={(e) => updateDeviceItem('core', idx, 'versao', e.target.value)}
                    className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <input
                    type="text"
                    placeholder={`IP #${idx+1}`}
                    value={sw.ip}
                    onChange={(e) => updateDeviceItem('core', idx, 'ip', e.target.value)}
                    className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Detalhes — Devices de Distribuição</h3>
              <div className="space-y-3">
                {distribuicaoDevices.map((sw, idx) => (
                  <div key={`dist-${idx}`} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-white border border-gray-200 rounded-lg">
                    <input
                      type="text"
                      placeholder={`Serial #${idx+1}`}
                      value={sw.serial}
                      onChange={(e) => updateDeviceItem('dist', idx, 'serial', e.target.value)}
                      className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <input
                      type="text"
                      placeholder={`Versão #${idx+1}`}
                      value={sw.versao}
                      onChange={(e) => updateDeviceItem('dist', idx, 'versao', e.target.value)}
                      className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <input
                      type="text"
                      placeholder={`IP #${idx+1}`}
                      value={sw.ip}
                      onChange={(e) => updateDeviceItem('dist', idx, 'ip', e.target.value)}
                      className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Detalhes — Switches de Acesso</h3>
              <div className="space-y-3">
                {acessoDevices.map((sw, idx) => (
                  <div key={`acc-${idx}`} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-white border border-gray-200 rounded-lg">
                    <input
                      type="text"
                      placeholder={`Serial #${idx+1}`}
                      value={sw.serial}
                      onChange={(e) => updateDeviceItem('acc', idx, 'serial', e.target.value)}
                      className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <input
                      type="text"
                      placeholder={`Versão #${idx+1}`}
                      value={sw.versao}
                      onChange={(e) => updateDeviceItem('acc', idx, 'versao', e.target.value)}
                      className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <input
                      type="text"
                      placeholder={`IP #${idx+1}`}
                      value={sw.ip}
                      onChange={(e) => updateDeviceItem('acc', idx, 'ip', e.target.value)}
                      className="px-3 py-2 text-sm text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
          className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-200"
          disabled={loading}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Salvando...' : site ? 'Atualizar Site' : 'Criar Site'}
        </button>
      </div>
    </form>
  );
}
