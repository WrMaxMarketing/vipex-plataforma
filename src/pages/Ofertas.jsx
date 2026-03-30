import { useState } from 'react'
import {
  Tag,
  Clock,
  Users,
  Plus,
  Send,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  ExternalLink,
  Link as LinkIcon,
  ListOrdered,
} from 'lucide-react'
import { useData } from '../context/DataContext'

export default function Ofertas() {
  const { ofertas, clientes, enviarDisparo, criarOferta } = useData()
  const [filtro, setFiltro] = useState('todas')
  const [modalAberto, setModalAberto] = useState(false)
  const [ofertaSelecionada, setOfertaSelecionada] = useState(null)
  const [disparoAberto, setDisparoAberto] = useState(false)
  const [disparoTipo, setDisparoTipo] = useState('massa')
  const [disparoCanal, setDisparoCanal] = useState('whatsapp')
  const [disparoMensagem, setDisparoMensagem] = useState('')
  const [disparoTitulo, setDisparoTitulo] = useState('')
  const [disparoOfertaId, setDisparoOfertaId] = useState('')
  const [clientesSelecionados, setClientesSelecionados] = useState([])
  const [n8nWebhook, setN8nWebhook] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [novaOfertaAberta, setNovaOfertaAberta] = useState(false)
  const [novaOferta, setNovaOferta] = useState({ titulo:'', descricao:'', programa:'', tipo:'bonus_transferencia', dataInicio:'', dataFim:'', prioridade:'media', linkOferta:'' })

  const ofertasFiltradas = ofertas.filter(o =>
    filtro === 'todas' || o.prioridade === filtro
  )

  const tipoLabel = {
    bonus_transferencia: 'Bônus Transferência',
    compra_milhas: 'Compra de Milhas',
    passagem_promo: 'Passagem Promocional',
    acumulo_acelerado: 'Acúmulo Acelerado',
  }

  const tipoColor = {
    bonus_transferencia: 'bg-purple-50 text-purple-700',
    compra_milhas: 'bg-blue-50 text-blue-700',
    passagem_promo: 'bg-emerald-50 text-emerald-700',
    acumulo_acelerado: 'bg-amber-50 text-amber-700',
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Ofertas & Promoções</h1>
          <p className="text-sm text-gray-500">Gerencie e notifique seus clientes sobre as melhores oportunidades</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setDisparoAberto(true)} className="btn-outline">
            <Send className="w-4 h-4" /> Disparo em Massa
          </button>
          <button onClick={() => setNovaOfertaAberta(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Nova Oferta
          </button>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="flex gap-2 flex-wrap">
        {['todas', 'alta', 'media', 'baixa'].map(f => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filtro === f
                ? 'bg-vipex-dark text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-vipex-gold'
            }`}
          >
            {f === 'todas' ? 'Todas' : f.charAt(0).toUpperCase() + f.slice(1)} Prioridade
          </button>
        ))}
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ofertasFiltradas.map(oferta => {
          const diasRestantes = Math.ceil(
            (new Date(oferta.dataFim) - new Date()) / (1000 * 60 * 60 * 24)
          )
          const expirandoEm = diasRestantes <= 3

          return (
            <div key={oferta.id} className="card hover:border-vipex-gold/30">
              <div className="flex items-start justify-between gap-3 mb-3">
                <span className={`badge ${tipoColor[oferta.tipo]}`}>
                  {tipoLabel[oferta.tipo]}
                </span>
                <span className={`badge ${
                  oferta.prioridade === 'alta' ? 'badge-red' :
                  oferta.prioridade === 'media' ? 'badge-gold' : 'badge-blue'
                }`}>
                  {oferta.prioridade}
                </span>
              </div>

              <h3 className="font-semibold text-gray-800 mb-2">{oferta.titulo}</h3>
              <p className="text-sm text-gray-500 mb-4">{oferta.descricao}</p>

              <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                <div className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  {oferta.programa}
                </div>
                <div className={`flex items-center gap-1 ${expirandoEm ? 'text-red-500 font-medium' : ''}`}>
                  <Clock className="w-3.5 h-3.5" />
                  {diasRestantes > 0 ? `${diasRestantes} dias restantes` : 'Expirada'}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {oferta.clientesNotificados} notificados
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setOfertaSelecionada(oferta)
                    setModalAberto(true)
                  }}
                  className="btn-outline text-sm py-2 px-4"
                >
                  <Send className="w-3.5 h-3.5" /> Notificar Clientes
                </button>
                {oferta.linkOferta ? (
                  <a
                    href={oferta.linkOferta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-vipex-gold hover:text-vipex-gold/80 px-4 py-2 transition-colors font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Ver Promoção
                  </a>
                ) : (
                  <span className="text-sm text-gray-400 px-4 py-2">Sem link</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal de Notificação */}
      {modalAberto && ofertaSelecionada && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Notificar Clientes</h3>
            <p className="text-sm text-gray-500 mb-4">
              Enviar notificação sobre: <strong>{ofertaSelecionada.titulo}</strong>
            </p>

            {/* Passo a passo que será enviado */}
            <div className="mb-5 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                <ListOrdered className="w-4 h-4 text-vipex-gold" /> Passo a passo para o cliente
              </h4>
              <div className="space-y-2 text-sm text-gray-600">
                {ofertaSelecionada.tipo === 'bonus_transferencia' && (
                  <>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">1.</span> Acesse o programa de pontos de origem (ex: Livelo, iupp, Esfera)</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">2.</span> Selecione "Transferir pontos" para {ofertaSelecionada.programa}</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">3.</span> Escolha a quantidade de pontos a transferir</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">4.</span> Confirme a transferência com bônus de {ofertaSelecionada.bonus}%</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">5.</span> Os pontos bônus serão creditados em até 72h</p>
                  </>
                )}
                {ofertaSelecionada.tipo === 'compra_milhas' && (
                  <>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">1.</span> Acesse o site do programa {ofertaSelecionada.programa}</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">2.</span> Vá em "Comprar milhas" ou "Clube de milhas"</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">3.</span> Selecione o pacote desejado (preço promocional: R${ofertaSelecionada.preco}/milheiro)</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">4.</span> Finalize o pagamento com cartão de crédito</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">5.</span> Milhas serão creditadas imediatamente na sua conta</p>
                  </>
                )}
                {ofertaSelecionada.tipo === 'passagem_promo' && (
                  <>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">1.</span> Acesse o site da companhia {ofertaSelecionada.programa}</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">2.</span> Busque voos na seção "Resgate de pontos/milhas"</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">3.</span> Selecione as datas e destinos com tarifas promocionais</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">4.</span> Escolha o voo e confirme o resgate com seus pontos</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">5.</span> Receba a confirmação por e-mail em até 24h</p>
                  </>
                )}
                {ofertaSelecionada.tipo === 'acumulo_acelerado' && (
                  <>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">1.</span> Acesse o app ou site do programa {ofertaSelecionada.programa}</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">2.</span> Ative a promoção de acúmulo acelerado ({ofertaSelecionada.multiplicador}x pontos)</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">3.</span> Realize suas compras normalmente usando o cartão vinculado</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">4.</span> Os pontos extras serão creditados automaticamente</p>
                    <p className="flex gap-2"><span className="font-bold text-vipex-gold min-w-[24px]">5.</span> Acompanhe o saldo atualizado no extrato do programa</p>
                  </>
                )}
              </div>
              {ofertaSelecionada.linkOferta && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <a
                    href={ofertaSelecionada.linkOferta}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-vipex-gold hover:text-vipex-gold/80 transition-colors"
                  >
                    <LinkIcon className="w-4 h-4" /> {ofertaSelecionada.linkOferta}
                  </a>
                  <p className="text-xs text-gray-400 mt-1">Este link será incluído na mensagem enviada ao cliente</p>
                </div>
              )}
            </div>

            <div className="space-y-3 mb-5">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-vipex-gold cursor-pointer transition-colors">
                <input type="checkbox" className="w-4 h-4 accent-vipex-gold" defaultChecked />
                <span className="text-sm text-gray-700">Todos os clientes com programa {ofertaSelecionada.programa}</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-vipex-gold cursor-pointer transition-colors">
                <input type="checkbox" className="w-4 h-4 accent-vipex-gold" />
                <span className="text-sm text-gray-700">Apenas clientes Premium e Concierge</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-vipex-gold cursor-pointer transition-colors">
                <input type="checkbox" className="w-4 h-4 accent-vipex-gold" />
                <span className="text-sm text-gray-700">Enviar via WhatsApp</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-vipex-gold cursor-pointer transition-colors">
                <input type="checkbox" className="w-4 h-4 accent-vipex-gold" defaultChecked />
                <span className="text-sm text-gray-700">Enviar via E-mail</span>
              </label>
            </div>

            <div className="mb-4">
              <label className="text-xs text-gray-500 mb-1 block">Webhook N8N (automação)</label>
              <input type="url" placeholder="https://n8n.seudominio.com/webhook/..." value={n8nWebhook} onChange={e => setN8nWebhook(e.target.value)} className="input-field" />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setModalAberto(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                disabled={enviando}
                onClick={async () => {
                  setEnviando(true)
                  const clienteIds = clientes.filter(c => c.status === 'ativo').map(c => c.id)
                  const mensagemCompleta = `${ofertaSelecionada.descricao}\n\n` +
                    `Acesse a promoção: ${ofertaSelecionada.linkOferta || 'Link não disponível'}`
                  await enviarDisparo({
                    tipo: 'massa',
                    canal: 'whatsapp',
                    titulo: ofertaSelecionada.titulo,
                    mensagem: mensagemCompleta,
                    ofertaId: ofertaSelecionada.id,
                    clienteIds,
                    n8nWebhookUrl: n8nWebhook
                  })
                  setEnviando(false)
                  setModalAberto(false)
                }}
                className="flex-1 btn-primary justify-center disabled:opacity-50"
              >
                <Send className="w-4 h-4" /> {enviando ? 'Enviando...' : 'Enviar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Disparo */}
      {disparoAberto && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Novo Disparo</h3>

            {/* Tipo */}
            <div className="flex gap-2 mb-4">
              <button onClick={() => setDisparoTipo('massa')} className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${disparoTipo === 'massa' ? 'bg-vipex-dark text-white' : 'border border-gray-200 text-gray-600'}`}>
                Massa (Todos)
              </button>
              <button onClick={() => setDisparoTipo('personalizado')} className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${disparoTipo === 'personalizado' ? 'bg-vipex-dark text-white' : 'border border-gray-200 text-gray-600'}`}>
                Personalizado
              </button>
            </div>

            {/* Canal */}
            <div className="flex gap-2 mb-4">
              {['whatsapp', 'email', 'ambos'].map(c => (
                <button key={c} onClick={() => setDisparoCanal(c)} className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${disparoCanal === c ? 'bg-vipex-gold text-white' : 'border border-gray-200 text-gray-600'}`}>
                  {c === 'whatsapp' ? 'WhatsApp' : c === 'email' ? 'E-mail' : 'Ambos'}
                </button>
              ))}
            </div>

            {/* Vincular oferta */}
            <div className="mb-4">
              <label className="text-xs text-gray-500 mb-1 block">Vincular a uma oferta (opcional)</label>
              <select value={disparoOfertaId} onChange={e => {
                setDisparoOfertaId(e.target.value)
                if (e.target.value) {
                  const of = ofertas.find(o => o.id === Number(e.target.value))
                  if (of) {
                    setDisparoTitulo(of.titulo)
                    setDisparoMensagem(`${of.descricao}\n\nAcesse a promoção: ${of.linkOferta || ''}`)
                  }
                }
              }} className="input-field">
                <option value="">Nenhuma oferta vinculada</option>
                {ofertas.map(o => (
                  <option key={o.id} value={o.id}>{o.titulo}</option>
                ))}
              </select>
            </div>

            <input type="text" placeholder="Título do disparo..." value={disparoTitulo} onChange={e => setDisparoTitulo(e.target.value)} className="input-field mb-3" />
            <textarea placeholder="Mensagem (inclua o passo a passo e link da promoção)..." value={disparoMensagem} onChange={e => setDisparoMensagem(e.target.value)} className="input-field mb-3 min-h-[100px]" />

            {/* Preview do link da oferta vinculada */}
            {disparoOfertaId && (() => {
              const of = ofertas.find(o => o.id === Number(disparoOfertaId))
              return of?.linkOferta ? (
                <div className="mb-3 p-3 rounded-xl bg-vipex-gold/5 border border-vipex-gold/20">
                  <p className="text-xs text-gray-500 mb-1">Link da promoção incluído:</p>
                  <a href={of.linkOferta} target="_blank" rel="noopener noreferrer" className="text-sm text-vipex-gold font-medium flex items-center gap-1.5 hover:underline">
                    <LinkIcon className="w-3.5 h-3.5" /> {of.linkOferta}
                  </a>
                </div>
              ) : null
            })()}

            {/* N8N Webhook */}
            <div className="mb-4">
              <label className="text-xs text-gray-500 mb-1 block">Webhook N8N (opcional - para automação)</label>
              <input type="url" placeholder="https://n8n.seudominio.com/webhook/..." value={n8nWebhook} onChange={e => setN8nWebhook(e.target.value)} className="input-field" />
            </div>

            {/* Client selection for personalized */}
            {disparoTipo === 'personalizado' && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Selecionar clientes:</p>
                <div className="max-h-48 overflow-y-auto space-y-1 border border-gray-200 rounded-xl p-2">
                  {clientes.filter(c => c.status === 'ativo').map(c => (
                    <label key={c.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input type="checkbox" checked={clientesSelecionados.includes(c.id)} onChange={e => {
                        if (e.target.checked) setClientesSelecionados(prev => [...prev, c.id])
                        else setClientesSelecionados(prev => prev.filter(id => id !== c.id))
                      }} className="w-4 h-4 accent-vipex-gold" />
                      <span className="text-sm text-gray-700">{c.nome}</span>
                      <span className="text-xs text-gray-400 ml-auto">{c.email}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setDisparoAberto(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button disabled={enviando || !disparoTitulo} onClick={async () => {
                setEnviando(true)
                const clienteIds = disparoTipo === 'massa'
                  ? clientes.filter(c => c.status === 'ativo').map(c => c.id)
                  : clientesSelecionados
                await enviarDisparo({
                  tipo: disparoTipo,
                  canal: disparoCanal,
                  titulo: disparoTitulo,
                  mensagem: disparoMensagem,
                  ofertaId: disparoOfertaId ? Number(disparoOfertaId) : null,
                  clienteIds,
                  n8nWebhookUrl: n8nWebhook
                })
                setEnviando(false)
                setDisparoAberto(false)
                setDisparoTitulo('')
                setDisparoMensagem('')
                setDisparoOfertaId('')
                setClientesSelecionados([])
              }} className="flex-1 btn-primary justify-center disabled:opacity-50">
                {enviando ? 'Enviando...' : 'Enviar Disparo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nova Oferta */}
      {novaOfertaAberta && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Nova Oferta</h3>
            <input type="text" placeholder="Título" value={novaOferta.titulo} onChange={e => setNovaOferta(p=>({...p,titulo:e.target.value}))} className="input-field mb-3" />
            <textarea placeholder="Descrição" value={novaOferta.descricao} onChange={e => setNovaOferta(p=>({...p,descricao:e.target.value}))} className="input-field mb-3" />
            <div className="grid grid-cols-2 gap-3 mb-3">
              <input type="text" placeholder="Programa" value={novaOferta.programa} onChange={e => setNovaOferta(p=>({...p,programa:e.target.value}))} className="input-field" />
              <select value={novaOferta.tipo} onChange={e => setNovaOferta(p=>({...p,tipo:e.target.value}))} className="input-field">
                <option value="bonus_transferencia">Bônus Transferência</option>
                <option value="compra_milhas">Compra de Milhas</option>
                <option value="passagem_promo">Passagem Promocional</option>
                <option value="acumulo_acelerado">Acúmulo Acelerado</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div><label className="text-xs text-gray-500">Início</label><input type="date" value={novaOferta.dataInicio} onChange={e => setNovaOferta(p=>({...p,dataInicio:e.target.value}))} className="input-field" /></div>
              <div><label className="text-xs text-gray-500">Fim</label><input type="date" value={novaOferta.dataFim} onChange={e => setNovaOferta(p=>({...p,dataFim:e.target.value}))} className="input-field" /></div>
            </div>
            <select value={novaOferta.prioridade} onChange={e => setNovaOferta(p=>({...p,prioridade:e.target.value}))} className="input-field mb-3">
              <option value="alta">Alta</option>
              <option value="media">Média</option>
              <option value="baixa">Baixa</option>
            </select>
            <input type="url" placeholder="Link da oferta (URL)" value={novaOferta.linkOferta} onChange={e => setNovaOferta(p=>({...p,linkOferta:e.target.value}))} className="input-field mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setNovaOfertaAberta(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50">Cancelar</button>
              <button onClick={async () => {
                if (!novaOferta.titulo) return
                await criarOferta(novaOferta)
                setNovaOfertaAberta(false)
                setNovaOferta({ titulo:'', descricao:'', programa:'', tipo:'bonus_transferencia', dataInicio:'', dataFim:'', prioridade:'media', linkOferta:'' })
              }} className="flex-1 btn-primary justify-center">Criar Oferta</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
