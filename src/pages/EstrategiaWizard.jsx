import { useState, useEffect } from 'react'
import {
  Plane, MapPin, Calendar, Users, Star, Wallet, CreditCard,
  Target, ChevronRight, ChevronLeft, CheckCircle2, Send,
  PlaneTakeoff, PlaneLanding, Sparkles, Info,
  Link2, Copy, Trash2, Plus, Eye, EyeOff, Check, Loader2,
  ToggleLeft, ToggleRight, ExternalLink
} from 'lucide-react'

// ─── Dados dos programas e cartões ────────────────────────────────────────────

const PROGRAMAS = [
  { id: 'smiles', nome: 'Smiles', companhia: 'GOL / Star Alliance', cor: 'bg-orange-50 border-orange-200 text-orange-700' },
  { id: 'tudoazul', nome: 'TudoAzul', companhia: 'Azul / TAP', cor: 'bg-blue-50 border-blue-200 text-blue-700' },
  { id: 'latampass', nome: 'Latam Pass', companhia: 'LATAM / oneworld', cor: 'bg-red-50 border-red-200 text-red-700' },
  { id: 'livelo', nome: 'Livelo', companhia: 'Bradesco / BB', cor: 'bg-purple-50 border-purple-200 text-purple-700' },
  { id: 'esfera', nome: 'Esfera', companhia: 'Santander', cor: 'bg-green-50 border-green-200 text-green-700' },
  { id: 'flying_blue', nome: 'Flying Blue', companhia: 'Air France / KLM', cor: 'bg-sky-50 border-sky-200 text-sky-700' },
  { id: 'aeroplan', nome: 'Aeroplan', companhia: 'Air Canada', cor: 'bg-red-50 border-red-200 text-red-600' },
  { id: 'outro', nome: 'Outro', companhia: 'Especificar', cor: 'bg-gray-50 border-gray-200 text-gray-600' },
]

const CARTOES = [
  { id: 'bradesco_aeternum', nome: 'Bradesco Aeternum', pontos: '4,0 pts/$', tier: 'Private' },
  { id: 'santander_unlimited', nome: 'Santander Unlimited', pontos: '4,0 pts/$', tier: 'Private' },
  { id: 'xp_infinite', nome: 'XP Infinite', pontos: 'até 3,0 pts/$', tier: 'Infinite' },
  { id: 'bradesco_principal', nome: 'Bradesco Principal', pontos: '2,5–3,0 pts/$', tier: 'Prime' },
  { id: 'santander_unique', nome: 'Santander Unique', pontos: '2,0–3,0 pts/$', tier: 'Infinite' },
  { id: 'c6_carbon', nome: 'C6 Carbon', pontos: '2,5 pts/$', tier: 'Infinite' },
  { id: 'bradesco_visa_infinite', nome: 'Bradesco Visa Infinite', pontos: '2,2 pts/$', tier: 'Prime' },
  { id: 'outro', nome: 'Outro cartão', pontos: '—', tier: '—' },
]

const CLASSES = [
  { id: 'economica', label: 'Econômica', desc: 'Melhor custo-benefício', icon: '💺' },
  { id: 'premium_eco', label: 'Econômica Premium', desc: 'Mais espaço e conforto', icon: '✈️' },
  { id: 'executiva', label: 'Executiva', desc: 'Poltronas flat-bed', icon: '🥇' },
  { id: 'primeira', label: 'Primeira Classe', desc: 'Experiência máxima', icon: '👑' },
]

const OBJETIVOS = [
  { id: 'emitir_logo', label: 'Emitir passagem logo', desc: 'Já tenho milhas suficientes ou quase', icon: '🚀' },
  { id: 'acumular', label: 'Acumular milhas', desc: 'Quero planejar para uma viagem futura', icon: '📈' },
  { id: 'otimizar_carteira', label: 'Otimizar minha carteira', desc: 'Quero os melhores cartões para meu perfil', icon: '💳' },
  { id: 'aprender', label: 'Aprender o básico', desc: 'Sou iniciante e quero entender tudo', icon: '📚' },
]

// ─── Steps ────────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Viagem', icon: Plane },
  { id: 2, label: 'Milhas', icon: Wallet },
  { id: 3, label: 'Cartões', icon: CreditCard },
  { id: 4, label: 'Objetivo', icon: Target },
  { id: 5, label: 'Revisão', icon: CheckCircle2 },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {STEPS.map((step, idx) => {
        const Icon = step.icon
        const done = currentStep > step.id
        const active = currentStep === step.id
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
                done
                  ? 'bg-vipex-gold border-vipex-gold text-white'
                  : active
                  ? 'bg-white border-vipex-gold text-vipex-gold shadow-md shadow-vipex-gold/20'
                  : 'bg-white border-gray-200 text-gray-400'
              }`}>
                {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${
                active ? 'text-vipex-gold' : done ? 'text-vipex-gold-dark' : 'text-gray-400'
              }`}>
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`w-10 sm:w-16 h-0.5 mx-1 mb-5 transition-all duration-300 ${
                currentStep > step.id ? 'bg-vipex-gold' : 'bg-gray-200'
              }`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function Label({ children, required }) {
  return (
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
      {children}
      {required && <span className="text-vipex-accent ml-1">*</span>}
    </label>
  )
}

function Tip({ children }) {
  return (
    <p className="flex items-start gap-1.5 text-xs text-gray-400 mt-1.5">
      <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
      {children}
    </p>
  )
}

// ─── STEP 1 — Viagem ──────────────────────────────────────────────────────────

function Step1({ data, update }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Origem */}
        <div>
          <Label required>Cidade de origem</Label>
          <div className="relative">
            <PlaneTakeoff className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Ex: São Paulo (GRU)"
              value={data.origem}
              onChange={e => update({ origem: e.target.value })}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Destino */}
        <div>
          <Label required>Destino desejado</Label>
          <div className="relative">
            <PlaneLanding className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Ex: Paris (CDG) ou aberto a sugestões"
              value={data.destino}
              onChange={e => update({ destino: e.target.value })}
              className="input-field pl-10"
            />
          </div>
          <Tip>Pode deixar em aberto se quiser sugestões de sweetspots.</Tip>
        </div>

        {/* Data ida */}
        <div>
          <Label>Data de ida (aproximada)</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="month"
              value={data.dataIda}
              onChange={e => update({ dataIda: e.target.value })}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Flexibilidade */}
        <div>
          <Label>Flexibilidade de datas?</Label>
          <select
            value={data.flexibilidade}
            onChange={e => update({ flexibilidade: e.target.value })}
            className="input-field"
          >
            <option value="">Selecione...</option>
            <option value="fixo">Datas fixas (não tenho flexibilidade)</option>
            <option value="semanas">Flexível em semanas</option>
            <option value="meses">Flexível em meses</option>
            <option value="livre">Completamente aberto</option>
          </select>
          <Tip>Datas flexíveis aumentam muito as chances de emissão.</Tip>
        </div>

        {/* Viajantes */}
        <div>
          <Label required>Número de viajantes</Label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <div className="grid grid-cols-2 gap-2 mt-1">
              <div>
                <span className="text-xs text-gray-500 block mb-1">Adultos</span>
                <select
                  value={data.adultos}
                  onChange={e => update({ adultos: e.target.value })}
                  className="input-field py-2"
                >
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <span className="text-xs text-gray-500 block mb-1">Crianças</span>
                <select
                  value={data.criancas}
                  onChange={e => update({ criancas: e.target.value })}
                  className="input-field py-2"
                >
                  {[0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Nome */}
        <div>
          <Label required>Seu nome</Label>
          <input
            type="text"
            placeholder="Para personalizar a estratégia"
            value={data.nome}
            onChange={e => update({ nome: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      {/* Classe */}
      <div>
        <Label required>Classe desejada</Label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
          {CLASSES.map(c => (
            <button
              key={c.id}
              onClick={() => update({ classe: c.id })}
              className={`p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                data.classe === c.id
                  ? 'border-vipex-gold bg-vipex-gold/5 shadow-sm'
                  : 'border-gray-200 hover:border-vipex-gold/40 bg-white'
              }`}
            >
              <div className="text-xl mb-1">{c.icon}</div>
              <div className="text-sm font-semibold text-gray-800">{c.label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{c.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── STEP 2 — Milhas & Pontos ─────────────────────────────────────────────────

function Step2({ data, update }) {
  const toggle = (id) => {
    const current = data.programasSelecionados || []
    if (current.includes(id)) {
      update({ programasSelecionados: current.filter(p => p !== id) })
    } else {
      update({ programasSelecionados: [...current, id] })
    }
  }

  const setSaldo = (id, value) => {
    update({ saldos: { ...(data.saldos || {}), [id]: value } })
  }

  const selecionados = data.programasSelecionados || []

  return (
    <div className="space-y-5">
      <div>
        <Label>Selecione os programas onde você tem saldo</Label>
        <p className="text-xs text-gray-400 mb-3">Pode selecionar mais de um. Se não tiver nenhum, pule esta etapa.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PROGRAMAS.map(p => (
            <button
              key={p.id}
              onClick={() => toggle(p.id)}
              className={`p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                selecionados.includes(p.id)
                  ? 'border-vipex-gold bg-vipex-gold/5'
                  : 'border-gray-200 hover:border-vipex-gold/40 bg-white'
              }`}
            >
              <div className="text-sm font-semibold text-gray-800">{p.nome}</div>
              <div className="text-xs text-gray-500 mt-0.5 leading-tight">{p.companhia}</div>
            </button>
          ))}
        </div>
      </div>

      {selecionados.length > 0 && (
        <div>
          <Label>Quantas milhas/pontos você tem em cada programa?</Label>
          <div className="space-y-3">
            {selecionados.map(id => {
              const prog = PROGRAMAS.find(p => p.id === id)
              return (
                <div key={id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{prog.nome}</p>
                    <p className="text-xs text-gray-500">{prog.companhia}</p>
                  </div>
                  <div className="w-44">
                    <input
                      type="text"
                      placeholder="Ex: 50.000"
                      value={(data.saldos || {})[id] || ''}
                      onChange={e => setSaldo(id, e.target.value)}
                      className="input-field py-2 text-sm"
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <Tip>Não precisa ser exato. Uma estimativa já ajuda muito na estratégia.</Tip>
        </div>
      )}

      <div>
        <Label>Tem bônus de transferência em andamento?</Label>
        <select
          value={data.bonusTransferencia || ''}
          onChange={e => update({ bonusTransferencia: e.target.value })}
          className="input-field"
        >
          <option value="">Não sei / Não verificou</option>
          <option value="sim">Sim — tenho um bônus ativo</option>
          <option value="nao">Não há bônus no momento</option>
          <option value="nao_verificou">Ainda não verifiquei</option>
        </select>
        <Tip>Bônus de transferência podem dobrar o valor das suas milhas. Vale verificar antes de transferir.</Tip>
      </div>
    </div>
  )
}

// ─── STEP 3 — Cartões ─────────────────────────────────────────────────────────

function Step3({ data, update }) {
  const toggle = (id) => {
    const current = data.cartoesSelecionados || []
    if (current.includes(id)) {
      update({ cartoesSelecionados: current.filter(c => c !== id) })
    } else {
      update({ cartoesSelecionados: [...current, id] })
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Label>Quais cartões você tem hoje?</Label>
        <p className="text-xs text-gray-400 mb-3">Selecione todos que possui.</p>
        <div className="space-y-2">
          {CARTOES.map(c => {
            const selected = (data.cartoesSelecionados || []).includes(c.id)
            return (
              <button
                key={c.id}
                onClick={() => toggle(c.id)}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border-2 transition-all duration-200 ${
                  selected
                    ? 'border-vipex-gold bg-vipex-gold/5'
                    : 'border-gray-200 hover:border-vipex-gold/40 bg-white'
                }`}
              >
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-800">{c.nome}</p>
                  <p className="text-xs text-gray-500">{c.tier}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-vipex-gold-dark bg-vipex-gold/10 px-2 py-0.5 rounded-full">
                    {c.pontos}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <Label required>Gasto mensal no cartão</Label>
          <select
            value={data.gastoMensal || ''}
            onChange={e => update({ gastoMensal: e.target.value })}
            className="input-field"
          >
            <option value="">Selecione...</option>
            <option value="ate3k">Até R$ 3.000</option>
            <option value="3k_7k">R$ 3.000 – R$ 7.000</option>
            <option value="7k_15k">R$ 7.000 – R$ 15.000</option>
            <option value="15k_30k">R$ 15.000 – R$ 30.000</option>
            <option value="acima30k">Acima de R$ 30.000</option>
          </select>
          <Tip>Isso define o ritmo de acúmulo e os cartões elegíveis.</Tip>
        </div>

        <div>
          <Label>Banco principal (conta corrente)</Label>
          <select
            value={data.bancoPrincipal || ''}
            onChange={e => update({ bancoPrincipal: e.target.value })}
            className="input-field"
          >
            <option value="">Selecione...</option>
            <option value="bradesco">Bradesco</option>
            <option value="santander">Santander</option>
            <option value="itau">Itaú</option>
            <option value="bb">Banco do Brasil</option>
            <option value="xp">XP Investimentos</option>
            <option value="nubank">Nubank</option>
            <option value="outro">Outro</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <Label>Tem investimentos?</Label>
          <select
            value={data.investimentos || ''}
            onChange={e => update({ investimentos: e.target.value })}
            className="input-field"
          >
            <option value="">Prefiro não informar</option>
            <option value="bradesco_prime">Bradesco Prime / Private</option>
            <option value="santander_select">Santander Select / Van Gogh / Private</option>
            <option value="xp">XP Investimentos</option>
            <option value="itau_personnalite">Itaú Personnalité / Private</option>
            <option value="outros">Outros</option>
            <option value="nao">Não tenho investimentos</option>
          </select>
          <Tip>Impacta elegibilidade em cartões exclusivos como Bradesco Aeternum e Santander Unlimited.</Tip>
        </div>

        <div>
          <Label>Já teve cartão recusado?</Label>
          <select
            value={data.restricao || ''}
            onChange={e => update({ restricao: e.target.value })}
            className="input-field"
          >
            <option value="">Prefiro não informar</option>
            <option value="nao">Não, nunca</option>
            <option value="sim_antigo">Sim, mas foi resolvido</option>
            <option value="sim_recente">Sim, recentemente</option>
          </select>
        </div>
      </div>
    </div>
  )
}

// ─── STEP 4 — Objetivo & Perfil ───────────────────────────────────────────────

function Step4({ data, update }) {
  return (
    <div className="space-y-5">
      <div>
        <Label required>Qual é o seu principal objetivo agora?</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
          {OBJETIVOS.map(o => (
            <button
              key={o.id}
              onClick={() => update({ objetivo: o.id })}
              className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                data.objetivo === o.id
                  ? 'border-vipex-gold bg-vipex-gold/5 shadow-sm'
                  : 'border-gray-200 hover:border-vipex-gold/40 bg-white'
              }`}
            >
              <div className="text-xl mb-1.5">{o.icon}</div>
              <div className="text-sm font-semibold text-gray-800">{o.label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{o.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>Preferência de experiência de viagem</Label>
        <div className="flex flex-wrap gap-2 mt-1">
          {['Aventura', 'Luxo', 'Gastronomia', 'Cultura', 'Praia / Sol', 'Natureza', 'City break', 'Negócios'].map(pref => (
            <button
              key={pref}
              onClick={() => {
                const atual = data.preferencias || []
                update({
                  preferencias: atual.includes(pref)
                    ? atual.filter(p => p !== pref)
                    : [...atual, pref]
                })
              }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                (data.preferencias || []).includes(pref)
                  ? 'bg-vipex-gold text-white border-vipex-gold'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-vipex-gold/50'
              }`}
            >
              {pref}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <Label>Frequência de viagens por ano</Label>
          <select
            value={data.frequenciaViagens || ''}
            onChange={e => update({ frequenciaViagens: e.target.value })}
            className="input-field"
          >
            <option value="">Selecione...</option>
            <option value="1">1 viagem</option>
            <option value="2_3">2 a 3 viagens</option>
            <option value="4_6">4 a 6 viagens</option>
            <option value="7_mais">7 ou mais viagens</option>
          </select>
        </div>

        <div>
          <Label>Renda mensal aproximada (opcional)</Label>
          <select
            value={data.renda || ''}
            onChange={e => update({ renda: e.target.value })}
            className="input-field"
          >
            <option value="">Prefiro não informar</option>
            <option value="ate5k">Até R$ 5.000</option>
            <option value="5k_10k">R$ 5.000 – R$ 10.000</option>
            <option value="10k_20k">R$ 10.000 – R$ 20.000</option>
            <option value="20k_50k">R$ 20.000 – R$ 50.000</option>
            <option value="acima50k">Acima de R$ 50.000</option>
          </select>
          <Tip>Usado apenas para sugerir cartões com aprovação realista.</Tip>
        </div>
      </div>

      <div>
        <Label>Informações adicionais (opcional)</Label>
        <textarea
          rows={3}
          placeholder="Conte mais sobre sua situação, dúvidas ou o que quiser que o consultor saiba..."
          value={data.observacoes || ''}
          onChange={e => update({ observacoes: e.target.value })}
          className="input-field resize-none"
        />
      </div>
    </div>
  )
}

// ─── STEP 5 — Revisão ─────────────────────────────────────────────────────────

function Step5({ data }) {
  const programasSel = (data.programasSelecionados || []).map(id => PROGRAMAS.find(p => p.id === id)?.nome).filter(Boolean)
  const cartoesSel = (data.cartoesSelecionados || []).map(id => CARTOES.find(c => c.id === id)?.nome).filter(Boolean)
  const classeSel = CLASSES.find(c => c.id === data.classe)
  const objetivoSel = OBJETIVOS.find(o => o.id === data.objetivo)

  const rows = [
    { label: 'Nome', value: data.nome },
    { label: 'Origem', value: data.origem },
    { label: 'Destino', value: data.destino },
    { label: 'Período', value: data.dataIda ? new Date(data.dataIda + '-01').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : '—' },
    { label: 'Flexibilidade', value: { fixo: 'Datas fixas', semanas: 'Flexível em semanas', meses: 'Flexível em meses', livre: 'Completamente aberto' }[data.flexibilidade] },
    { label: 'Viajantes', value: `${data.adultos || 1} adulto(s)${data.criancas > 0 ? `, ${data.criancas} criança(s)` : ''}` },
    { label: 'Classe', value: classeSel ? `${classeSel.icon} ${classeSel.label}` : '—' },
    { label: 'Programas de milhas', value: programasSel.length > 0 ? programasSel.join(', ') : 'Nenhum' },
    { label: 'Cartões atuais', value: cartoesSel.length > 0 ? cartoesSel.join(', ') : 'Nenhum' },
    { label: 'Gasto mensal', value: { ate3k: 'Até R$ 3k', '3k_7k': 'R$ 3k – 7k', '7k_15k': 'R$ 7k – 15k', '15k_30k': 'R$ 15k – 30k', acima30k: 'Acima de R$ 30k' }[data.gastoMensal] },
    { label: 'Objetivo', value: objetivoSel ? `${objetivoSel.icon} ${objetivoSel.label}` : '—' },
    { label: 'Preferências', value: (data.preferencias || []).join(', ') || '—' },
  ]

  return (
    <div className="space-y-5">
      <div className="bg-vipex-gold/5 border border-vipex-gold/20 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-vipex-gold" />
          <p className="text-sm font-semibold text-vipex-gold-dark">Tudo pronto, {data.nome || 'viajante'}!</p>
        </div>
        <p className="text-sm text-gray-600">Confirme os dados abaixo e envie para receber sua estratégia personalizada.</p>
      </div>

      <div className="rounded-2xl border border-gray-100 overflow-hidden">
        {rows.map((row, i) => (
          <div key={i} className={`flex items-start gap-3 px-4 py-3 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
            <span className="text-xs font-semibold text-gray-500 w-36 shrink-0 pt-0.5">{row.label}</span>
            <span className="text-sm text-gray-800 font-medium">{row.value || '—'}</span>
          </div>
        ))}
        {data.observacoes && (
          <div className="flex items-start gap-3 px-4 py-3 bg-white border-t border-gray-100">
            <span className="text-xs font-semibold text-gray-500 w-36 shrink-0 pt-0.5">Observações</span>
            <span className="text-sm text-gray-800">{data.observacoes}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── GERENCIADOR DE LINKS (painel admin) ──────────────────────────────────────

function GerenciadorLinks() {
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)
  const [criando, setCriando] = useState(false)
  const [novoTitulo, setNovoTitulo] = useState('')
  const [copiado, setCopiado] = useState(null)

  const baseUrl = window.location.origin

  useEffect(() => {
    fetch('/api/links')
      .then(r => r.json())
      .then(d => { setLinks(d); setLoading(false) })
  }, [])

  const criarLink = async () => {
    if (!novoTitulo.trim()) return
    setCriando(true)
    const res = await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: novoTitulo })
    })
    const novo = await res.json()
    setLinks(prev => [{ ...novo, totalRespostas: 0 }, ...prev])
    setNovoTitulo('')
    setCriando(false)
  }

  const toggleAtivo = async (link) => {
    const res = await fetch(`/api/links/${link.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...link, ativo: link.ativo ? 0 : 1 })
    })
    const atualizado = await res.json()
    setLinks(prev => prev.map(l => l.id === atualizado.id ? { ...l, ativo: atualizado.ativo } : l))
  }

  const deletarLink = async (id) => {
    if (!confirm('Remover este link?')) return
    await fetch(`/api/links/${id}`, { method: 'DELETE' })
    setLinks(prev => prev.filter(l => l.id !== id))
  }

  const copiar = (token) => {
    navigator.clipboard.writeText(`${baseUrl}/f/${token}`)
    setCopiado(token)
    setTimeout(() => setCopiado(null), 2000)
  }

  return (
    <div className="card space-y-5">
      <div className="flex items-center gap-2">
        <Link2 className="w-5 h-5 text-vipex-gold" />
        <h2 className="text-lg font-bold text-gray-900">Links de Formulário</h2>
      </div>

      {/* Criar novo link */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Nome do link (ex: Cliente João, Campanha Junho...)"
          value={novoTitulo}
          onChange={e => setNovoTitulo(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && criarLink()}
          className="input-field flex-1"
        />
        <button
          onClick={criarLink}
          disabled={criando || !novoTitulo.trim()}
          className={`btn-primary shrink-0 ${(!novoTitulo.trim() || criando) ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          {criando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Gerar link
        </button>
      </div>

      {/* Lista de links */}
      {loading ? (
        <p className="text-sm text-gray-400 text-center py-4">Carregando...</p>
      ) : links.length === 0 ? (
        <div className="text-center py-8">
          <Link2 className="w-10 h-10 text-gray-200 mx-auto mb-2" />
          <p className="text-sm text-gray-400">Nenhum link criado ainda.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {links.map(link => {
            const url = `${baseUrl}/f/${link.token}`
            return (
              <div key={link.id} className={`rounded-xl border p-4 transition-all ${link.ativo ? 'bg-white border-gray-100' : 'bg-gray-50 border-gray-200 opacity-60'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-sm font-semibold text-gray-800">{link.titulo}</p>
                      <span className={`badge text-xs ${link.ativo ? 'badge-green' : 'bg-gray-100 text-gray-400'}`}>
                        {link.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                      <span className="badge bg-vipex-gold/10 text-vipex-gold-dark text-xs">
                        {link.totalRespostas || 0} {link.totalRespostas === 1 ? 'resposta' : 'respostas'}
                      </span>
                    </div>
                    {/* URL copiável */}
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-3 py-1.5 mt-2">
                      <span className="text-xs text-gray-500 truncate flex-1 font-mono">{url}</span>
                      <button
                        onClick={() => copiar(link.token)}
                        className="shrink-0 p-1 rounded hover:bg-gray-200 transition-colors"
                        title="Copiar link"
                      >
                        {copiado === link.token
                          ? <Check className="w-3.5 h-3.5 text-emerald-500" />
                          : <Copy className="w-3.5 h-3.5 text-gray-400" />
                        }
                      </button>
                      <a href={url} target="_blank" rel="noreferrer"
                        className="shrink-0 p-1 rounded hover:bg-gray-200 transition-colors"
                        title="Abrir link"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                      </a>
                    </div>
                    <p className="text-xs text-gray-400 mt-1.5">
                      Criado em {new Date(link.dataCriacao).toLocaleDateString('pt-BR')}
                      {link.usos > 0 && ` · ${link.usos} acessos`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => toggleAtivo(link)}
                      className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
                      title={link.ativo ? 'Desativar' : 'Ativar'}
                    >
                      {link.ativo
                        ? <ToggleRight className="w-5 h-5 text-vipex-gold" />
                        : <ToggleLeft className="w-5 h-5 text-gray-400" />
                      }
                    </button>
                    <button
                      onClick={() => deletarLink(link.id)}
                      className="p-2 rounded-xl hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors"
                      title="Remover"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

const INITIAL_DATA = {
  nome: '', origem: '', destino: '', dataIda: '',
  flexibilidade: '', adultos: 1, criancas: 0, classe: '',
  programasSelecionados: [], saldos: {}, bonusTransferencia: '',
  cartoesSelecionados: [], gastoMensal: '', bancoPrincipal: '',
  investimentos: '', restricao: '',
  objetivo: '', preferencias: [], frequenciaViagens: '', renda: '', observacoes: '',
}

// modoPublico=true: exibido via link público (sem painel admin)
// token: token do link (passado pelo FormPublico)
export default function EstrategiaWizard({ token, modoPublico = false }) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState(INITIAL_DATA)
  const [submitted, setSubmitted] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errEnvio, setErrEnvio] = useState('')
  const [preview, setPreview] = useState(false)

  const update = (fields) => setData(prev => ({ ...prev, ...fields }))

  const canAdvance = () => {
    if (step === 1) return data.nome && data.origem && data.destino && data.classe
    if (step === 4) return !!data.objetivo
    return true
  }

  const next = () => { if (canAdvance()) setStep(s => Math.min(s + 1, 5)) }
  const prev = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async () => {
    setEnviando(true)
    setErrEnvio('')
    try {
      const res = await fetch('/api/formularios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token || null, dados: data })
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Erro ao enviar')
      setSubmitted(true)
    } catch (e) {
      setErrEnvio(e.message)
    } finally {
      setEnviando(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <div className="w-20 h-20 bg-vipex-gold/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-vipex-gold" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Formulário enviado!</h2>
        <p className="text-gray-500 mb-6">
          Recebemos os dados de <strong>{data.nome}</strong>. Nossa equipe irá elaborar sua estratégia personalizada e entrar em contato em breve.
        </p>
        <div className="bg-vipex-gold/5 border border-vipex-gold/20 rounded-2xl p-5 text-left mb-8">
          <p className="text-sm font-semibold text-vipex-gold-dark mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> O que acontece agora?
          </p>
          <ol className="text-sm text-gray-600 space-y-1.5 list-decimal list-inside">
            <li>Nosso consultor analisa seu perfil e saldos</li>
            <li>Identificamos o melhor sweetspot para o seu destino</li>
            <li>Montamos o Plano A e Plano B de emissão</li>
            <li>Você recebe o relatório em PDF com os próximos passos</li>
          </ol>
        </div>
        {!modoPublico && (
          <button
            onClick={() => { setSubmitted(false); setStep(1); setData(INITIAL_DATA) }}
            className="btn-outline"
          >
            Fazer nova consulta
          </button>
        )}
      </div>
    )
  }

  const titles = {
    1: { title: 'Sua viagem', sub: 'Para onde você quer ir? Vamos começar pelo destino dos seus sonhos.' },
    2: { title: 'Milhas & Pontos', sub: 'Informe os programas onde você tem saldo acumulado.' },
    3: { title: 'Cartões de crédito', sub: 'Quais cartões você usa hoje? Isso define o seu potencial de acúmulo.' },
    4: { title: 'Perfil & Objetivo', sub: 'O que você quer alcançar? Isso define toda a estratégia.' },
    5: { title: 'Revise e envie', sub: 'Confira as informações antes de enviar para o consultor.' },
  }

  // ── Modo admin (sem token) ─────────────────────────────────────────────────
  if (!modoPublico) {
    return (
      <div className="space-y-6">
        {/* Gerenciador de Links */}
        <GerenciadorLinks />

        {/* Toggle preview do formulário */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-800">Pré-visualização do formulário</h2>
            <p className="text-xs text-gray-400">Veja exatamente como o cliente vai enxergar o formulário</p>
          </div>
          <button
            onClick={() => setPreview(p => !p)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-vipex-gold/40 hover:text-vipex-gold transition-all"
          >
            {preview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {preview ? 'Ocultar preview' : 'Ver preview'}
          </button>
        </div>

        {preview && <WizardForm step={step} data={data} update={update} next={next} prev={prev} canAdvance={canAdvance} handleSubmit={handleSubmit} enviando={enviando} errEnvio={errEnvio} titles={titles} />}
      </div>
    )
  }

  // ── Modo público ──────────────────────────────────────────────────────────
  return <WizardForm step={step} data={data} update={update} next={next} prev={prev} canAdvance={canAdvance} handleSubmit={handleSubmit} enviando={enviando} errEnvio={errEnvio} titles={titles} />
}

function WizardForm({ step, data, update, next, prev, canAdvance, handleSubmit, enviando, errEnvio, titles }) {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-vipex-gold" />
          <h1 className="text-xl font-bold text-gray-900">Estratégia Personalizada de Milhas</h1>
        </div>
        <p className="text-sm text-gray-500">Preencha as informações abaixo para receber sua estratégia sob medida.</p>
      </div>

      {/* Step Indicator */}
      <StepIndicator currentStep={step} />

      {/* Card */}
      <div className="card">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">{titles[step].title}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{titles[step].sub}</p>
        </div>

        {step === 1 && <Step1 data={data} update={update} />}
        {step === 2 && <Step2 data={data} update={update} />}
        {step === 3 && <Step3 data={data} update={update} />}
        {step === 4 && <Step4 data={data} update={update} />}
        {step === 5 && <Step5 data={data} />}

        {errEnvio && (
          <p className="mt-4 text-sm text-red-500 text-center">{errEnvio}</p>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-100">
          <button
            onClick={prev}
            disabled={step === 1}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
              step === 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar
          </button>

          <span className="text-xs text-gray-400">{step} de {STEPS.length}</span>

          {step < 5 ? (
            <button
              onClick={next}
              disabled={!canAdvance()}
              className={`btn-primary ${!canAdvance() ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              Próximo
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={enviando} className={`btn-primary ${enviando ? 'opacity-60 cursor-not-allowed' : ''}`}>
              {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {enviando ? 'Enviando...' : 'Enviar para consultor'}
            </button>
          )}
        </div>
      </div>

      {/* Step 1 required note */}
      {step === 1 && (
        <p className="text-xs text-gray-400 mt-3 text-center">
          Campos marcados com <span className="text-vipex-accent">*</span> são obrigatórios para avançar.
        </p>
      )}
    </div>
  )
}
