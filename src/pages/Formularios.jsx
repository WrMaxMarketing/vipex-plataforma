import { useState, useEffect } from 'react'
import {
  FileText, Eye, Trash2, CheckCircle2, Clock, Search,
  ChevronDown, ChevronUp, User, MapPin, Wallet, CreditCard, Target, X
} from 'lucide-react'

const STATUS_LABELS = {
  novo: { label: 'Novo', cls: 'badge-red' },
  em_analise: { label: 'Em análise', cls: 'badge-blue' },
  concluido: { label: 'Concluído', cls: 'badge-green' },
}

const CLASSE_LABELS = {
  economica: 'Econômica',
  premium_eco: 'Econômica Premium',
  executiva: 'Executiva',
  primeira: 'Primeira Classe',
}

const OBJETIVO_LABELS = {
  emitir_logo: 'Emitir passagem logo',
  acumular: 'Acumular milhas',
  otimizar_carteira: 'Otimizar carteira',
  aprender: 'Aprender o básico',
}

function DetalheRow({ label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
      <span className="text-xs text-gray-500 w-32 shrink-0 pt-0.5 font-medium">{label}</span>
      <span className="text-sm text-gray-800">{value}</span>
    </div>
  )
}

function ModalDetalhe({ form, onClose, onStatusChange }) {
  const d = form.dados
  const [status, setStatus] = useState(form.status)

  const handleStatus = async (s) => {
    await fetch(`/api/formularios/${form.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: s })
    })
    setStatus(s)
    onStatusChange(form.id, s)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{d.nome || 'Sem nome'}</h2>
            <p className="text-xs text-gray-500">Enviado em {new Date(form.dataCriacao).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-700 mr-2">Status:</span>
            {Object.entries(STATUS_LABELS).map(([key, { label, cls }]) => (
              <button
                key={key}
                onClick={() => handleStatus(key)}
                className={`badge ${status === key ? cls : 'bg-gray-100 text-gray-400'} cursor-pointer`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Viagem */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-vipex-gold" />
              <h3 className="text-sm font-bold text-gray-700">Viagem</h3>
            </div>
            <div className="bg-gray-50 rounded-xl px-4 py-1">
              <DetalheRow label="Nome" value={d.nome} />
              <DetalheRow label="Origem" value={d.origem} />
              <DetalheRow label="Destino" value={d.destino} />
              <DetalheRow label="Período" value={d.dataIda ? new Date(d.dataIda + '-01').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : null} />
              <DetalheRow label="Flexibilidade" value={{ fixo: 'Datas fixas', semanas: 'Flexível em semanas', meses: 'Flexível em meses', livre: 'Completamente aberto' }[d.flexibilidade]} />
              <DetalheRow label="Viajantes" value={`${d.adultos || 1} adulto(s)${d.criancas > 0 ? `, ${d.criancas} criança(s)` : ''}`} />
              <DetalheRow label="Classe" value={CLASSE_LABELS[d.classe]} />
            </div>
          </div>

          {/* Milhas */}
          {(d.programasSelecionados?.length > 0) && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4 text-vipex-gold" />
                <h3 className="text-sm font-bold text-gray-700">Milhas & Pontos</h3>
              </div>
              <div className="bg-gray-50 rounded-xl px-4 py-1">
                {d.programasSelecionados.map(id => (
                  <DetalheRow key={id} label={id} value={(d.saldos?.[id] || '') + ' milhas'} />
                ))}
                <DetalheRow label="Bônus ativo" value={{ sim: 'Sim', nao: 'Não', nao_verificou: 'Não verificou' }[d.bonusTransferencia]} />
              </div>
            </div>
          )}

          {/* Cartões */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4 text-vipex-gold" />
              <h3 className="text-sm font-bold text-gray-700">Cartões</h3>
            </div>
            <div className="bg-gray-50 rounded-xl px-4 py-1">
              <DetalheRow label="Cartões" value={d.cartoesSelecionados?.join(', ') || 'Nenhum'} />
              <DetalheRow label="Gasto mensal" value={{ ate3k: 'Até R$ 3k', '3k_7k': 'R$ 3k–7k', '7k_15k': 'R$ 7k–15k', '15k_30k': 'R$ 15k–30k', acima30k: 'Acima de R$ 30k' }[d.gastoMensal]} />
              <DetalheRow label="Banco principal" value={d.bancoPrincipal} />
              <DetalheRow label="Investimentos" value={d.investimentos} />
            </div>
          </div>

          {/* Objetivo */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-vipex-gold" />
              <h3 className="text-sm font-bold text-gray-700">Objetivo & Perfil</h3>
            </div>
            <div className="bg-gray-50 rounded-xl px-4 py-1">
              <DetalheRow label="Objetivo" value={OBJETIVO_LABELS[d.objetivo]} />
              <DetalheRow label="Preferências" value={d.preferencias?.join(', ')} />
              <DetalheRow label="Freq. viagens" value={d.frequenciaViagens} />
              <DetalheRow label="Renda" value={{ ate5k: 'Até R$5k', '5k_10k': 'R$5k–10k', '10k_20k': 'R$10k–20k', '20k_50k': 'R$20k–50k', acima50k: 'Acima de R$50k' }[d.renda]} />
              {d.observacoes && <DetalheRow label="Observações" value={d.observacoes} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Formularios() {
  const [formularios, setFormularios] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [detalhe, setDetalhe] = useState(null)

  useEffect(() => {
    fetch('/api/formularios')
      .then(r => r.json())
      .then(data => { setFormularios(data); setLoading(false) })
  }, [])

  const handleStatusChange = (id, status) => {
    setFormularios(prev => prev.map(f => f.id === id ? { ...f, status } : f))
  }

  const handleDelete = async (id) => {
    if (!confirm('Remover este formulário?')) return
    await fetch(`/api/formularios/${id}`, { method: 'DELETE' })
    setFormularios(prev => prev.filter(f => f.id !== id))
    if (detalhe?.id === id) setDetalhe(null)
  }

  const filtrados = formularios.filter(f => {
    const matchBusca = !busca || f.nome?.toLowerCase().includes(busca.toLowerCase()) ||
      f.dados?.destino?.toLowerCase().includes(busca.toLowerCase()) ||
      f.dados?.origem?.toLowerCase().includes(busca.toLowerCase())
    const matchStatus = filtroStatus === 'todos' || f.status === filtroStatus
    return matchBusca && matchStatus
  })

  const contadores = {
    todos: formularios.length,
    novo: formularios.filter(f => f.status === 'novo').length,
    em_analise: formularios.filter(f => f.status === 'em_analise').length,
    concluido: formularios.filter(f => f.status === 'concluido').length,
  }

  return (
    <div className="space-y-5">
      {detalhe && (
        <ModalDetalhe
          form={detalhe}
          onClose={() => setDetalhe(null)}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'todos', label: 'Total', icon: FileText, color: 'text-gray-600' },
          { key: 'novo', label: 'Novos', icon: Clock, color: 'text-red-500' },
          { key: 'em_analise', label: 'Em análise', icon: Eye, color: 'text-blue-500' },
          { key: 'concluido', label: 'Concluídos', icon: CheckCircle2, color: 'text-emerald-500' },
        ].map(({ key, label, icon: Icon, color }) => (
          <button
            key={key}
            onClick={() => setFiltroStatus(key)}
            className={`card text-left transition-all ${filtroStatus === key ? 'ring-2 ring-vipex-gold' : ''}`}
          >
            <div className={`${color} mb-1`}><Icon className="w-5 h-5" /></div>
            <p className="text-2xl font-bold text-gray-900">{contadores[key]}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </button>
        ))}
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por nome, origem ou destino..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {/* Lista */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Carregando...</div>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Nenhum formulário encontrado</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtrados.map(f => {
            const d = f.dados
            const { label, cls } = STATUS_LABELS[f.status] || STATUS_LABELS.novo
            return (
              <div key={f.id} className="card flex items-center gap-4 cursor-pointer hover:ring-1 hover:ring-vipex-gold/30"
                onClick={() => setDetalhe(f)}>
                <div className="w-10 h-10 bg-vipex-gold/10 rounded-full flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-vipex-gold" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 text-sm">{d.nome || 'Sem nome'}</p>
                    <span className={`badge ${cls}`}>{label}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {d.origem && d.destino ? `${d.origem} → ${d.destino}` : d.destino || '—'}
                    {d.classe ? ` · ${CLASSE_LABELS[d.classe]}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-gray-400">{new Date(f.dataCriacao).toLocaleDateString('pt-BR')}</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(f.id) }}
                  className="p-2 rounded-xl hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
