import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  CreditCard,
  Plane,
  Star,
  Target,
  TrendingUp,
  TrendingDown,
  Calendar,
  MapPin,
  Edit3,
  Send,
  Award,
  MessageSquare,
  Plus,
  Check,
  X,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { useData } from '../context/DataContext'
import ClienteForm from '../components/ClienteForm'

const COLORS = ['#C9A84C', '#1A1A2E', '#E94560', '#0F3460', '#16213E']

const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(0) + 'K'
  return num.toString()
}

export default function ClienteDetalhe() {
  const { id } = useParams()
  const { clientes, programasFidelidade, atualizarCliente, criarInteracao, atualizarInteracao } = useData()
  const cliente = clientes.find(c => c.id === Number(id))

  const [formAberto, setFormAberto] = useState(false)
  const [interacoes, setInteracoes] = useState([])
  const [novaInteracao, setNovaInteracao] = useState(false)
  const [interacaoForm, setInteracaoForm] = useState({ tipo: 'contato', titulo: '', descricao: '', canal: 'whatsapp', status: 'pendente' })
  const [expandedInteracao, setExpandedInteracao] = useState(null)

  useEffect(() => {
    if (cliente) {
      fetch(`/api/clientes/${cliente.id}/interacoes`).then(r => r.json()).then(setInteracoes)
    }
  }, [cliente?.id])

  if (!cliente) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500">Cliente não encontrado.</p>
        <Link to="/clientes" className="text-vipex-gold hover:underline mt-2 inline-block">
          ← Voltar para clientes
        </Link>
      </div>
    )
  }

  const totalPontos = cliente.programas.reduce((a, p) => a + p.pontos, 0)
  const totalMeta = cliente.programas.reduce((a, p) => a + p.meta, 0)
  const percentGeral = Math.round((totalPontos / totalMeta) * 100)

  const hist = cliente.historicoPontos
  const crescimento = hist.length >= 2
    ? ((hist[hist.length - 1].pontos - hist[hist.length - 2].pontos) / hist[hist.length - 2].pontos * 100).toFixed(1)
    : 0

  const pieData = cliente.programas.map(p => ({
    name: p.nome,
    value: p.pontos,
  }))

  return (
    <div className="space-y-6">
      {/* Back & Header */}
      <Link to="/clientes" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-vipex-gold transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar para clientes
      </Link>

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-16 h-16 bg-vipex-dark rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xl">
              {cliente.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-800">{cliente.nome}</h1>
              <span className={`badge ${cliente.status === 'ativo' ? 'badge-green' : 'badge-red'}`}>
                {cliente.status}
              </span>
              <span className="badge-gold">{cliente.plano}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
              <a href={`mailto:${cliente.email}`} className="flex items-center gap-1 hover:text-vipex-gold transition-colors">
                <Mail className="w-4 h-4" /> {cliente.email}
              </a>
              <span className="flex items-center gap-1">
                <Phone className="w-4 h-4" /> {cliente.telefone}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" /> Cliente desde {new Date(cliente.dataCadastro).toLocaleDateString('pt-BR')}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setFormAberto(true)} className="btn-outline text-sm">
              <Edit3 className="w-4 h-4" /> Editar
            </button>
            <button className="btn-primary text-sm">
              <Send className="w-4 h-4" /> Mensagem
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <Star className="w-6 h-6 text-vipex-gold mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-800">{totalPontos.toLocaleString('pt-BR')}</p>
          <p className="text-xs text-gray-400 mt-1">Pontos Totais</p>
        </div>
        <div className="card text-center">
          <Target className="w-6 h-6 text-vipex-dark-medium mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-800">{percentGeral}%</p>
          <p className="text-xs text-gray-400 mt-1">Meta Geral</p>
        </div>
        <div className="card text-center">
          {Number(crescimento) >= 0
            ? <TrendingUp className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
            : <TrendingDown className="w-6 h-6 text-red-500 mx-auto mb-2" />
          }
          <p className={`text-2xl font-bold ${Number(crescimento) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {crescimento}%
          </p>
          <p className="text-xs text-gray-400 mt-1">Crescimento Mensal</p>
        </div>
        <div className="card text-center">
          <CreditCard className="w-6 h-6 text-gray-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-gray-800">
            {cliente.gastoMensal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <p className="text-xs text-gray-400 mt-1">Gasto Mensal</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-gray-800 mb-1">Evolução de Pontos</h3>
          <p className="text-sm text-gray-500 mb-4">Histórico total consolidado</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cliente.historicoPontos}>
                <defs>
                  <linearGradient id="clientGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <YAxis tickFormatter={formatNumber} tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <Tooltip
                  formatter={(value) => [value.toLocaleString('pt-BR') + ' pts', 'Pontos']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                />
                <Area type="monotone" dataKey="pontos" stroke="#C9A84C" strokeWidth={2.5} fill="url(#clientGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-1">Distribuição por Programa</h3>
          <p className="text-sm text-gray-500 mb-4">Proporção atual de pontos</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [value.toLocaleString('pt-BR') + ' pts']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {pieData.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-gray-600 flex-1">{item.name}</span>
                <span className="font-medium text-gray-800">{formatNumber(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Programs Detail */}
      <div className="card">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-vipex-gold" /> Programas de Fidelidade
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cliente.programas.map(prog => {
            const percent = Math.min(100, Math.round((prog.pontos / prog.meta) * 100))
            return (
              <div key={prog.nome} className="p-4 rounded-xl border border-gray-100 hover:border-vipex-gold/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-800">{prog.nome}</h4>
                  {prog.categoria !== 'N/A' && (
                    <span className="badge-gold text-xs">{prog.categoria}</span>
                  )}
                </div>
                <p className="text-2xl font-bold text-vipex-gold">
                  {prog.pontos.toLocaleString('pt-BR')}
                </p>
                <p className="text-xs text-gray-400 mb-3">
                  Meta: {prog.meta.toLocaleString('pt-BR')} pontos
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        percent >= 90 ? 'bg-emerald-500' :
                        percent >= 60 ? 'bg-vipex-gold' : 'bg-vipex-dark-medium'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-500 w-10 text-right">{percent}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Cards & Trips Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credit Cards */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gray-400" /> Cartões de Crédito
          </h3>
          <div className="space-y-3">
            {cliente.cartoes.map((cartao, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-transparent">
                <div className="w-12 h-8 bg-vipex-dark rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-vipex-gold" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{cartao.bandeira} {cartao.tipo}</p>
                  <p className="text-xs text-gray-500">{cartao.banco} · {cartao.programa}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trips */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Plane className="w-5 h-5 text-blue-500" /> Viagens
          </h3>
          {cliente.viagens.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Nenhuma viagem registrada.</p>
          ) : (
            <div className="space-y-3">
              {cliente.viagens.map((viagem, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl border border-gray-100">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    viagem.status === 'realizada' ? 'bg-emerald-100' : 'bg-blue-100'
                  }`}>
                    <MapPin className={`w-5 h-5 ${
                      viagem.status === 'realizada' ? 'text-emerald-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-800">{viagem.destino}</p>
                      <span className={`badge ${
                        viagem.status === 'realizada' ? 'badge-green' : 'badge-blue'
                      }`}>
                        {viagem.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(viagem.data).toLocaleDateString('pt-BR')}
                      {viagem.milhasUsadas > 0 && ` · ${viagem.milhasUsadas.toLocaleString('pt-BR')} milhas · ${viagem.programa}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {cliente.observacoes && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-2">Observações</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{cliente.observacoes}</p>
        </div>
      )}

      {/* Histórico de Interações */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-vipex-gold" /> Histórico de Interações
          </h3>
          <button onClick={() => setNovaInteracao(true)} className="btn-outline text-sm">
            <Plus className="w-4 h-4" /> Nova Interação
          </button>
        </div>

        {/* New interaction form */}
        {novaInteracao && (
          <div className="mb-4 p-4 rounded-xl border-2 border-vipex-gold/30 bg-vipex-gold/5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <select value={interacaoForm.tipo} onChange={e => setInteracaoForm(p => ({...p, tipo: e.target.value}))} className="input-field">
                <option value="sugestao_viagem">Sugestão de Viagem</option>
                <option value="sugestao_aproveitamento">Sugestão de Aproveitamento</option>
                <option value="contato">Contato</option>
                <option value="disparo_oferta">Disparo de Oferta</option>
                <option value="feedback">Feedback</option>
                <option value="outro">Outro</option>
              </select>
              <select value={interacaoForm.canal} onChange={e => setInteracaoForm(p => ({...p, canal: e.target.value}))} className="input-field">
                <option value="whatsapp">WhatsApp</option>
                <option value="email">E-mail</option>
                <option value="telefone">Telefone</option>
                <option value="presencial">Presencial</option>
              </select>
            </div>
            <input type="text" placeholder="Título da interação..." value={interacaoForm.titulo} onChange={e => setInteracaoForm(p => ({...p, titulo: e.target.value}))} className="input-field mb-3" />
            <textarea placeholder="Descrição detalhada..." value={interacaoForm.descricao} onChange={e => setInteracaoForm(p => ({...p, descricao: e.target.value}))} className="input-field mb-3 min-h-[80px]" />
            <select value={interacaoForm.status} onChange={e => setInteracaoForm(p => ({...p, status: e.target.value}))} className="input-field mb-3">
              <option value="pendente">Pendente</option>
              <option value="enviado">Enviado</option>
              <option value="respondido">Respondido</option>
              <option value="aceito">Aceito</option>
              <option value="recusado">Recusado</option>
            </select>
            <div className="flex gap-2">
              <button onClick={async () => {
                if (!interacaoForm.titulo) return
                const nova = await criarInteracao(cliente.id, interacaoForm)
                setInteracoes(prev => [nova, ...prev])
                setNovaInteracao(false)
                setInteracaoForm({ tipo: 'contato', titulo: '', descricao: '', canal: 'whatsapp', status: 'pendente' })
              }} className="btn-primary text-sm"><Check className="w-4 h-4" /> Salvar</button>
              <button onClick={() => setNovaInteracao(false)} className="btn-outline text-sm">Cancelar</button>
            </div>
          </div>
        )}

        {/* Interactions list */}
        {interacoes.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">Nenhuma interação registrada.</p>
        ) : (
          <div className="space-y-2">
            {interacoes.map(inter => {
              const tipoLabels = {
                sugestao_viagem: 'Sugestão de Viagem',
                sugestao_aproveitamento: 'Sugestão de Aproveitamento',
                contato: 'Contato',
                disparo_oferta: 'Disparo de Oferta',
                feedback: 'Feedback',
                outro: 'Outro'
              }
              const statusColors = {
                pendente: 'bg-gray-100 text-gray-600',
                enviado: 'bg-blue-100 text-blue-700',
                respondido: 'bg-purple-100 text-purple-700',
                aceito: 'bg-emerald-100 text-emerald-700',
                recusado: 'bg-red-100 text-red-700'
              }
              const canalIcons = { whatsapp: '📱', email: '📧', telefone: '📞', presencial: '🤝' }
              const expanded = expandedInteracao === inter.id
              return (
                <div key={inter.id} className="p-3 rounded-xl border border-gray-100 hover:border-vipex-gold/20 transition-colors">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => setExpandedInteracao(expanded ? null : inter.id)}>
                    <span className="text-lg">{canalIcons[inter.canal] || '💬'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-800 text-sm">{inter.titulo}</p>
                        <span className={`badge text-xs ${statusColors[inter.status]}`}>{inter.status}</span>
                        <span className="badge bg-gray-50 text-gray-500 text-xs">{tipoLabels[inter.tipo]}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(inter.dataEnvio).toLocaleDateString('pt-BR')} {new Date(inter.dataEnvio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                  {expanded && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      {inter.descricao && <p className="text-sm text-gray-600 mb-2">{inter.descricao}</p>}
                      {inter.resposta && (
                        <div className="bg-gray-50 rounded-lg p-3 mb-2">
                          <p className="text-xs text-gray-400 mb-1">Resposta:</p>
                          <p className="text-sm text-gray-700">{inter.resposta}</p>
                          {inter.dataResposta && <p className="text-xs text-gray-400 mt-1">{new Date(inter.dataResposta).toLocaleDateString('pt-BR')}</p>}
                        </div>
                      )}
                      {(inter.status === 'enviado' || inter.status === 'pendente') && (
                        <div className="flex gap-2 mt-2">
                          <button onClick={async () => {
                            const updated = await atualizarInteracao(inter.id, { ...inter, status: 'aceito', dataResposta: new Date().toISOString() })
                            setInteracoes(prev => prev.map(i => i.id === inter.id ? updated : i))
                          }} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors">
                            Aceito
                          </button>
                          <button onClick={async () => {
                            const updated = await atualizarInteracao(inter.id, { ...inter, status: 'recusado', dataResposta: new Date().toISOString() })
                            setInteracoes(prev => prev.map(i => i.id === inter.id ? updated : i))
                          }} className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors">
                            Recusado
                          </button>
                          <button onClick={async () => {
                            const updated = await atualizarInteracao(inter.id, { ...inter, status: 'respondido', dataResposta: new Date().toISOString() })
                            setInteracoes(prev => prev.map(i => i.id === inter.id ? updated : i))
                          }} className="text-xs px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors">
                            Respondido
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <ClienteForm
        aberto={formAberto}
        onFechar={() => setFormAberto(false)}
        cliente={cliente}
        programasFidelidade={programasFidelidade}
        onSalvar={async (data) => {
          await atualizarCliente(cliente.id, data)
          setFormAberto(false)
        }}
      />
    </div>
  )
}
