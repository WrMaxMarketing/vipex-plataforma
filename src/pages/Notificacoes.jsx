import { useState } from 'react'
import {
  Bell,
  Tag,
  AlertTriangle,
  Target,
  Plane,
  Check,
  Trash2,
  ExternalLink,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { Link } from 'react-router-dom'

const tipoConfig = {
  oferta: { icon: Tag, color: 'bg-purple-100 text-purple-600', label: 'Oferta' },
  alerta: { icon: AlertTriangle, color: 'bg-red-100 text-red-600', label: 'Alerta' },
  meta: { icon: Target, color: 'bg-emerald-100 text-emerald-600', label: 'Meta' },
  viagem: { icon: Plane, color: 'bg-blue-100 text-blue-600', label: 'Viagem' },
}

export default function Notificacoes() {
  const { notificacoes, marcarNotifLida, marcarTodasLidas, removerNotificacao } = useData()
  const [filtro, setFiltro] = useState('todas')

  const filtradas = notificacoes.filter(n =>
    filtro === 'todas' ? true :
    filtro === 'nao_lidas' ? !n.lida :
    n.tipo === filtro
  )

  const naoLidas = notificacoes.filter(n => !n.lida).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notificações</h1>
          <p className="text-sm text-gray-500">{naoLidas} não lidas de {notificacoes.length} total</p>
        </div>
        {naoLidas > 0 && (
          <button onClick={marcarTodasLidas} className="btn-outline text-sm">
            <Check className="w-4 h-4" /> Marcar todas como lidas
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'todas', label: 'Todas' },
          { key: 'nao_lidas', label: `Não lidas (${naoLidas})` },
          { key: 'oferta', label: 'Ofertas' },
          { key: 'alerta', label: 'Alertas' },
          { key: 'meta', label: 'Metas' },
          { key: 'viagem', label: 'Viagens' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filtro === f.key
                ? 'bg-vipex-dark text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-vipex-gold'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filtradas.map(notif => {
          const config = tipoConfig[notif.tipo]
          const Icon = config.icon
          return (
            <div
              key={notif.id}
              className={`card flex items-start gap-4 ${!notif.lida ? 'border-l-4 border-l-vipex-gold bg-vipex-gold/[0.02]' : ''}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`text-sm ${!notif.lida ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>
                      {notif.mensagem}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`badge ${config.color} text-xs`}>{config.label}</span>
                      <span className="text-xs text-gray-400">
                        {new Date(notif.data).toLocaleDateString('pt-BR')}
                      </span>
                      {notif.clienteNome && (
                        <Link to={`/clientes/${notif.clienteId}`} className="text-xs text-vipex-gold hover:underline ml-2">
                          → {notif.clienteNome}
                        </Link>
                      )}
                      {notif.ofertaTitulo && (
                        <span className="text-xs text-blue-500 ml-2">📋 {notif.ofertaTitulo}</span>
                      )}
                      {notif.linkExterno && (
                        <a href={notif.linkExterno} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline ml-2">
                          <ExternalLink className="w-3 h-3" /> Ver oferta
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!notif.lida && (
                      <button
                        onClick={() => marcarNotifLida(notif.id)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                        title="Marcar como lida"
                      >
                        <Check className="w-4 h-4 text-gray-400" />
                      </button>
                    )}
                    <button
                      onClick={() => removerNotificacao(notif.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remover"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {filtradas.length === 0 && (
          <div className="card text-center py-12">
            <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400">Nenhuma notificação encontrada.</p>
          </div>
        )}
      </div>
    </div>
  )
}
