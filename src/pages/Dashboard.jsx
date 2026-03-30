import { Link } from 'react-router-dom'
import {
  Users,
  TrendingUp,
  Plane,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  Target,
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { useData } from '../context/DataContext'

const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(0) + 'K'
  return num.toString()
}

export default function Dashboard() {
  const { clientes, ofertas, notificacoes, loading } = useData()

  if (loading) return <div className="text-center py-12 text-gray-400">Carregando...</div>

  const totalPontos = clientes.reduce((acc, c) =>
    acc + c.programas.reduce((a, p) => a + p.pontos, 0), 0
  )

  const evolucaoGeral = clientes[0]?.historicoPontos?.map((_, i) => ({
    mes: clientes[0].historicoPontos[i].mes,
    pontos: clientes.reduce((acc, c) => acc + (c.historicoPontos[i]?.pontos || 0), 0),
  })) || []

  const programasDistribuicao = ['LATAM Pass', 'Smiles', 'Livelo', 'Azul Fidelidade'].map(nome => ({
    nome: nome.length > 10 ? nome.substring(0, 10) + '...' : nome,
    nomeCompleto: nome,
    pontos: clientes.reduce((acc, c) => {
      const prog = c.programas.find(p => p.nome === nome)
      return acc + (prog?.pontos || 0)
    }, 0),
  })).filter(p => p.pontos > 0)

  const clientesAtivos = clientes.filter(c => c.status === 'ativo').length
  const viagensProximas = clientes.flatMap(c => c.viagens).filter(v => v.status === 'planejada').length
  const ofertasAtivas = ofertas.filter(o => o.status === 'ativa').length
  const alertasNaoLidos = notificacoes.filter(n => !n.lida).length

  const stats = [
    {
      label: 'Clientes Ativos',
      value: clientesAtivos,
      total: clientes.length,
      icon: Users,
      color: 'bg-blue-500',
      trend: '+2 este mês',
      up: true,
    },
    {
      label: 'Total de Pontos',
      value: formatNumber(totalPontos),
      icon: Star,
      color: 'bg-vipex-gold',
      trend: '+12% vs mês anterior',
      up: true,
    },
    {
      label: 'Viagens Planejadas',
      value: viagensProximas,
      icon: Plane,
      color: 'bg-emerald-500',
      trend: `${viagensProximas} nos próximos 6 meses`,
      up: true,
    },
    {
      label: 'Alertas Pendentes',
      value: alertasNaoLidos,
      icon: AlertTriangle,
      color: 'bg-vipex-accent',
      trend: `${ofertasAtivas} ofertas ativas`,
      up: false,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {stat.value}
                  {stat.total && (
                    <span className="text-sm font-normal text-gray-400">/{stat.total}</span>
                  )}
                </p>
              </div>
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3">
              {stat.up ? (
                <ArrowUpRight className="w-4 h-4 text-emerald-500" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-vipex-accent" />
              )}
              <span className={`text-xs font-medium ${stat.up ? 'text-emerald-600' : 'text-vipex-accent'}`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-800">Evolução Total de Pontos</h3>
              <p className="text-sm text-gray-500">Todos os clientes combinados</p>
            </div>
            <div className="badge-gold">
              <TrendingUp className="w-3 h-3 mr-1" /> Crescendo
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolucaoGeral}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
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
                <Area
                  type="monotone"
                  dataKey="pontos"
                  stroke="#C9A84C"
                  strokeWidth={2.5}
                  fill="url(#goldGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="card">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800">Pontos por Programa</h3>
            <p className="text-sm text-gray-500">Distribuição atual</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={programasDistribuicao} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tickFormatter={formatNumber} tick={{ fontSize: 11 }} stroke="#9ca3af" />
                <YAxis type="category" dataKey="nome" tick={{ fontSize: 11 }} stroke="#9ca3af" width={80} />
                <Tooltip
                  formatter={(value) => [value.toLocaleString('pt-BR') + ' pts', 'Pontos']}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.nomeCompleto || label}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="pontos" fill="#C9A84C" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Clients */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Top Clientes por Pontos</h3>
            <Link to="/clientes" className="text-sm text-vipex-gold font-medium hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="space-y-3">
            {[...clientes]
              .sort((a, b) =>
                b.programas.reduce((s, p) => s + p.pontos, 0) -
                a.programas.reduce((s, p) => s + p.pontos, 0)
              )
              .slice(0, 4)
              .map((cliente, index) => {
                const total = cliente.programas.reduce((s, p) => s + p.pontos, 0)
                const meta = cliente.programas.reduce((s, p) => s + p.meta, 0)
                const percent = Math.min(100, Math.round((total / meta) * 100))
                return (
                  <Link
                    key={cliente.id}
                    to={`/clientes/${cliente.id}`}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-vipex-dark rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-800 truncate">{cliente.nome}</p>
                        <span className="text-sm font-semibold text-vipex-gold ml-2">
                          {formatNumber(total)} pts
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-vipex-gold rounded-full transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400 w-8">{percent}%</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
          </div>
        </div>

        {/* Recent Offers */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Ofertas Ativas</h3>
            <Link to="/ofertas" className="text-sm text-vipex-gold font-medium hover:underline">
              Ver todas →
            </Link>
          </div>
          <div className="space-y-3">
            {ofertas.filter(o => o.status === 'ativa').slice(0, 4).map((oferta) => (
              <div key={oferta.id} className="p-3 rounded-xl border border-gray-100 hover:border-vipex-gold/30 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 text-sm">{oferta.titulo}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Até {new Date(oferta.dataFim).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <span className={`badge ${
                    oferta.prioridade === 'alta' ? 'badge-red' :
                    oferta.prioridade === 'media' ? 'badge-gold' : 'badge-blue'
                  }`}>
                    {oferta.prioridade}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Target className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {oferta.clientesNotificados} clientes notificados
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
