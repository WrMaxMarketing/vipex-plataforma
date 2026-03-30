import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  Filter,
  ChevronRight,
  CreditCard,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import ClienteForm from '../components/ClienteForm'

const formatCurrency = (val) =>
  val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Clientes() {
  const { clientes, programasFidelidade, criarCliente, atualizarCliente } = useData()
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('todos')
  const [filtroPlano, setFiltroPlano] = useState('todos')
  const [formAberto, setFormAberto] = useState(false)
  const [clienteEditando, setClienteEditando] = useState(null)

  const clientesFiltrados = clientes.filter(c => {
    const matchBusca = c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.email.toLowerCase().includes(busca.toLowerCase())
    const matchStatus = filtroStatus === 'todos' || c.status === filtroStatus
    const matchPlano = filtroPlano === 'todos' || c.plano === filtroPlano
    return matchBusca && matchStatus && matchPlano
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
          <p className="text-sm text-gray-500">{clientes.length} clientes cadastrados</p>
        </div>
        <button className="btn-primary" onClick={() => { setClienteEditando(null); setFormAberto(true) }}>
          <Plus className="w-4 h-4" /> Novo Cliente
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome ou email..."
              value={busca}
              onChange={e => setBusca(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filtroStatus}
              onChange={e => setFiltroStatus(e.target.value)}
              className="input-field w-auto"
            >
              <option value="todos">Status: Todos</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
            <select
              value={filtroPlano}
              onChange={e => setFiltroPlano(e.target.value)}
              className="input-field w-auto"
            >
              <option value="todos">Plano: Todos</option>
              <option value="Essencial">Essencial</option>
              <option value="Premium">Premium</option>
              <option value="Concierge">Concierge</option>
            </select>
          </div>
        </div>
      </div>

      {/* Client List */}
      <div className="space-y-3">
        {clientesFiltrados.map(cliente => {
          const totalPontos = cliente.programas.reduce((a, p) => a + p.pontos, 0)
          const hist = cliente.historicoPontos
          const crescimento = hist.length >= 2
            ? ((hist[hist.length - 1].pontos - hist[hist.length - 2].pontos) / hist[hist.length - 2].pontos * 100).toFixed(1)
            : 0
          const crescendo = Number(crescimento) >= 0

          return (
            <Link
              key={cliente.id}
              to={`/clientes/${cliente.id}`}
              className="card block hover:border-vipex-gold/30 cursor-pointer"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Avatar & Info */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-vipex-dark rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-sm">
                      {cliente.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-800 truncate">{cliente.nome}</h3>
                      <span className={`badge ${
                        cliente.status === 'ativo' ? 'badge-green' : 'badge-red'
                      }`}>
                        {cliente.status}
                      </span>
                      <span className="badge-gold">{cliente.plano}</span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{cliente.email}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 lg:gap-8 flex-wrap">
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Pontos Total</p>
                    <p className="font-bold text-gray-800">{totalPontos.toLocaleString('pt-BR')}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Gasto Mensal</p>
                    <p className="font-bold text-gray-800">{formatCurrency(cliente.gastoMensal)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Tendência</p>
                    <div className={`flex items-center justify-center gap-1 font-bold ${
                      crescendo ? 'text-emerald-600' : 'text-red-500'
                    }`}>
                      {crescendo ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {crescimento}%
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">Cartões</p>
                    <div className="flex items-center justify-center gap-1">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <span className="font-bold text-gray-800">{cliente.cartoes.length}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 hidden lg:block" />
                </div>
              </div>
            </Link>
          )
        })}

        {clientesFiltrados.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-gray-400">Nenhum cliente encontrado com os filtros aplicados.</p>
          </div>
        )}
      </div>

      <ClienteForm
        aberto={formAberto}
        onFechar={() => setFormAberto(false)}
        cliente={clienteEditando}
        programasFidelidade={programasFidelidade}
        onSalvar={async (data) => {
          if (clienteEditando) {
            await atualizarCliente(clienteEditando.id, data)
          } else {
            await criarCliente(data)
          }
          setFormAberto(false)
        }}
      />
    </div>
  )
}
