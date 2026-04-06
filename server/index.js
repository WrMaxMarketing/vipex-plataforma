import express from 'express'
import cors from 'cors'
import db from './database.js'

const app = express()
app.use(cors())
app.use(express.json())

// === PROGRAMAS DE FIDELIDADE (referência estática) ===
const PROGRAMAS_FIDELIDADE = [
  // Nacionais - Aéreos
  { id: 'latam_pass', nome: 'LATAM Pass', tipo: 'aereo', pais: 'Brasil', categorias: ['Red','Silver','Gold','Platinum','Black'] },
  { id: 'smiles', nome: 'Smiles (GOL)', tipo: 'aereo', pais: 'Brasil', categorias: ['Prata','Ouro','Diamante'] },
  { id: 'azul_fidelidade', nome: 'Azul Fidelidade', tipo: 'aereo', pais: 'Brasil', categorias: ['Safira','Diamante'] },
  // Nacionais - Pontos
  { id: 'livelo', nome: 'Livelo', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  { id: 'esfera', nome: 'Esfera (Santander)', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  { id: 'iupp', nome: 'iupp (Itaú)', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  { id: 'membership_rewards', nome: 'Membership Rewards (Amex)', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  { id: 'btg_pontos', nome: 'BTG Pactual Pontos', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  { id: 'c6_atomos', nome: 'C6 Átomos', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  { id: 'porto_seguro', nome: 'Porto Seguro Pontos', tipo: 'pontos', pais: 'Brasil', categorias: ['N/A'] },
  // Internacionais - Star Alliance
  { id: 'united_mileageplus', nome: 'United MileagePlus', tipo: 'aereo', pais: 'EUA', categorias: ['Member','Premier Silver','Premier Gold','Premier Platinum','Premier 1K'] },
  { id: 'air_canada_aeroplan', nome: 'Air Canada Aeroplan', tipo: 'aereo', pais: 'Canadá', categorias: ['Member','25K','35K','50K','75K','Super Elite'] },
  { id: 'avianca_lifemiles', nome: 'Avianca LifeMiles', tipo: 'aereo', pais: 'Colômbia', categorias: ['Red','Silver','Gold','Diamond'] },
  { id: 'turkish_miles_smiles', nome: 'Turkish Miles&Smiles', tipo: 'aereo', pais: 'Turquia', categorias: ['Classic','Classic Plus','Elite','Elite Plus'] },
  { id: 'tap_miles_go', nome: 'TAP Miles&Go', tipo: 'aereo', pais: 'Portugal', categorias: ['Miles&Go','Silver','Gold'] },
  { id: 'singapore_krisflyer', nome: 'Singapore KrisFlyer', tipo: 'aereo', pais: 'Singapura', categorias: ['Member','Silver','Gold'] },
  { id: 'ana_mileage_club', nome: 'ANA Mileage Club', tipo: 'aereo', pais: 'Japão', categorias: ['Member','Bronze','Platinum','Diamond','Super Flyers'] },
  // Internacionais - oneworld
  { id: 'american_aadvantage', nome: 'American AAdvantage', tipo: 'aereo', pais: 'EUA', categorias: ['Member','Gold','Platinum','Platinum Pro','Executive Platinum'] },
  { id: 'british_avios', nome: 'British Airways Avios', tipo: 'aereo', pais: 'Reino Unido', categorias: ['Blue','Bronze','Silver','Gold'] },
  { id: 'iberia_plus', nome: 'Iberia Plus', tipo: 'aereo', pais: 'Espanha', categorias: ['Classic','Silver','Gold','Platinum','Infinita'] },
  { id: 'qatar_privilege', nome: 'Qatar Privilege Club', tipo: 'aereo', pais: 'Qatar', categorias: ['Burgundy','Silver','Gold','Platinum'] },
  { id: 'cathay_marco_polo', nome: 'Cathay Pacific Marco Polo', tipo: 'aereo', pais: 'Hong Kong', categorias: ['Green','Silver','Gold','Diamond'] },
  // Internacionais - SkyTeam
  { id: 'delta_skymiles', nome: 'Delta SkyMiles', tipo: 'aereo', pais: 'EUA', categorias: ['Member','Silver','Gold','Platinum','Diamond'] },
  { id: 'air_france_flyingblue', nome: 'Air France-KLM Flying Blue', tipo: 'aereo', pais: 'França', categorias: ['Explorer','Silver','Gold','Platinum','Ultimate'] },
  { id: 'korean_skypass', nome: 'Korean Air SKYPASS', tipo: 'aereo', pais: 'Coreia', categorias: ['Member','Morning Calm','Morning Calm Premium','Million Miler'] },
  // Internacionais - Pontos
  { id: 'chase_ur', nome: 'Chase Ultimate Rewards', tipo: 'pontos', pais: 'EUA', categorias: ['N/A'] },
  { id: 'citi_thankyou', nome: 'Citi ThankYou Points', tipo: 'pontos', pais: 'EUA', categorias: ['N/A'] },
  { id: 'amex_mr_us', nome: 'Amex MR (US)', tipo: 'pontos', pais: 'EUA', categorias: ['N/A'] },
  // Hotéis
  { id: 'marriott_bonvoy', nome: 'Marriott Bonvoy', tipo: 'hotel', pais: 'Internacional', categorias: ['Member','Silver','Gold','Platinum','Titanium','Ambassador'] },
  { id: 'hilton_honors', nome: 'Hilton Honors', tipo: 'hotel', pais: 'Internacional', categorias: ['Member','Silver','Gold','Diamond'] },
  { id: 'ihg_rewards', nome: 'IHG One Rewards', tipo: 'hotel', pais: 'Internacional', categorias: ['Club','Silver','Gold','Platinum','Diamond'] },
  { id: 'accor_live', nome: 'Accor Live Limitless', tipo: 'hotel', pais: 'Internacional', categorias: ['Classic','Silver','Gold','Platinum','Diamond'] },
]

app.get('/api/programas-fidelidade', (req, res) => {
  res.json(PROGRAMAS_FIDELIDADE)
})

// === CLIENTES ===
function getClienteFull(id) {
  const cliente = db.prepare('SELECT * FROM clientes WHERE id = ?').get(id)
  if (!cliente) return null
  cliente.cartoes = db.prepare('SELECT * FROM cartoes WHERE clienteId = ?').all(id)
  cliente.programas = db.prepare('SELECT pc.*, ? as _x FROM programas_cliente pc WHERE pc.clienteId = ?').all('', id).map(p => {
    const ref = PROGRAMAS_FIDELIDADE.find(pf => pf.id === p.programaId)
    return { ...p, nome: ref ? ref.nome : p.programaId }
  })
  cliente.historicoPontos = db.prepare('SELECT * FROM historico_pontos WHERE clienteId = ? ORDER BY id').all(id)
  cliente.viagens = db.prepare('SELECT * FROM viagens WHERE clienteId = ? ORDER BY data DESC').all(id)
  cliente.interacoes = db.prepare('SELECT * FROM interacoes WHERE clienteId = ? ORDER BY dataEnvio DESC').all(id)
  return cliente
}

app.get('/api/clientes', (req, res) => {
  const rows = db.prepare('SELECT * FROM clientes ORDER BY nome').all()
  const result = rows.map(c => {
    c.cartoes = db.prepare('SELECT * FROM cartoes WHERE clienteId = ?').all(c.id)
    c.programas = db.prepare('SELECT * FROM programas_cliente WHERE clienteId = ?').all(c.id).map(p => {
      const ref = PROGRAMAS_FIDELIDADE.find(pf => pf.id === p.programaId)
      return { ...p, nome: ref ? ref.nome : p.programaId }
    })
    c.historicoPontos = db.prepare('SELECT * FROM historico_pontos WHERE clienteId = ? ORDER BY id').all(c.id)
    c.viagens = db.prepare('SELECT * FROM viagens WHERE clienteId = ?').all(c.id)
    return c
  })
  res.json(result)
})

app.get('/api/clientes/:id', (req, res) => {
  const cliente = getClienteFull(Number(req.params.id))
  if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado' })
  res.json(cliente)
})

app.post('/api/clientes', (req, res) => {
  const { nome, email, telefone, cpf, status, plano, gastoMensal, observacoes, cartoes, programas } = req.body
  const result = db.prepare(`
    INSERT INTO clientes (nome, email, telefone, cpf, status, plano, gastoMensal, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(nome, email || '', telefone || '', cpf || '', status || 'ativo', plano || 'Essencial', gastoMensal || 0, observacoes || '')
  const clienteId = result.lastInsertRowid

  if (cartoes?.length) {
    const ins = db.prepare('INSERT INTO cartoes (clienteId, bandeira, banco, tipo, programa) VALUES (?,?,?,?,?)')
    cartoes.forEach(c => ins.run(clienteId, c.bandeira, c.banco, c.tipo, c.programa))
  }
  if (programas?.length) {
    const ins = db.prepare('INSERT INTO programas_cliente (clienteId, programaId, pontos, categoria, meta) VALUES (?,?,?,?,?)')
    programas.forEach(p => ins.run(clienteId, p.programaId, p.pontos || 0, p.categoria || '', p.meta || 0))
  }
  // Initial history entry
  if (programas?.length) {
    const totalPontos = programas.reduce((a, p) => a + (p.pontos || 0), 0)
    const now = new Date()
    const mes = now.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', '').replace(' de ', '/')
    db.prepare('INSERT INTO historico_pontos (clienteId, mes, pontos) VALUES (?,?,?)').run(clienteId, mes, totalPontos)
  }

  res.json(getClienteFull(Number(clienteId)))
})

app.put('/api/clientes/:id', (req, res) => {
  const id = Number(req.params.id)
  const { nome, email, telefone, cpf, status, plano, gastoMensal, observacoes, cartoes, programas } = req.body

  db.prepare(`
    UPDATE clientes SET nome=?, email=?, telefone=?, cpf=?, status=?, plano=?, gastoMensal=?, observacoes=?
    WHERE id=?
  `).run(nome, email || '', telefone || '', cpf || '', status || 'ativo', plano || 'Essencial', gastoMensal || 0, observacoes || '', id)

  if (cartoes) {
    db.prepare('DELETE FROM cartoes WHERE clienteId = ?').run(id)
    const ins = db.prepare('INSERT INTO cartoes (clienteId, bandeira, banco, tipo, programa) VALUES (?,?,?,?,?)')
    cartoes.forEach(c => ins.run(id, c.bandeira, c.banco, c.tipo, c.programa))
  }
  if (programas) {
    db.prepare('DELETE FROM programas_cliente WHERE clienteId = ?').run(id)
    const ins = db.prepare('INSERT INTO programas_cliente (clienteId, programaId, pontos, categoria, meta) VALUES (?,?,?,?,?)')
    programas.forEach(p => ins.run(id, p.programaId, p.pontos || 0, p.categoria || '', p.meta || 0))
  }

  res.json(getClienteFull(id))
})

app.delete('/api/clientes/:id', (req, res) => {
  db.prepare('DELETE FROM clientes WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

// === INTERAÇÕES ===
app.get('/api/clientes/:id/interacoes', (req, res) => {
  const rows = db.prepare('SELECT * FROM interacoes WHERE clienteId = ? ORDER BY dataEnvio DESC').all(Number(req.params.id))
  res.json(rows)
})

app.post('/api/clientes/:id/interacoes', (req, res) => {
  const { tipo, titulo, descricao, canal, status } = req.body
  const result = db.prepare(`
    INSERT INTO interacoes (clienteId, tipo, titulo, descricao, canal, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(Number(req.params.id), tipo, titulo, descricao || '', canal || '', status || 'pendente')
  const row = db.prepare('SELECT * FROM interacoes WHERE id = ?').get(result.lastInsertRowid)
  res.json(row)
})

app.put('/api/interacoes/:id', (req, res) => {
  const { tipo, titulo, descricao, canal, status, resposta, dataResposta } = req.body
  db.prepare(`
    UPDATE interacoes SET tipo=?, titulo=?, descricao=?, canal=?, status=?, resposta=?, dataResposta=?
    WHERE id=?
  `).run(tipo, titulo, descricao || '', canal || '', status, resposta || '', dataResposta || null, Number(req.params.id))
  const row = db.prepare('SELECT * FROM interacoes WHERE id = ?').get(Number(req.params.id))
  res.json(row)
})

// === OFERTAS ===
app.get('/api/ofertas', (req, res) => {
  res.json(db.prepare('SELECT * FROM ofertas ORDER BY id DESC').all())
})

app.post('/api/ofertas', (req, res) => {
  const { titulo, descricao, programa, tipo, bonus, preco, multiplicador, dataInicio, dataFim, prioridade, linkOferta } = req.body
  const result = db.prepare(`
    INSERT INTO ofertas (titulo, descricao, programa, tipo, bonus, preco, multiplicador, dataInicio, dataFim, prioridade, linkOferta)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(titulo, descricao||'', programa||'', tipo||'bonus_transferencia', bonus||null, preco||null, multiplicador||null, dataInicio||'', dataFim||'', prioridade||'media', linkOferta||'')
  res.json(db.prepare('SELECT * FROM ofertas WHERE id = ?').get(result.lastInsertRowid))
})

// === NOTIFICAÇÕES ===
app.get('/api/notificacoes', (req, res) => {
  const rows = db.prepare(`
    SELECT n.*, c.nome as clienteNome, o.titulo as ofertaTitulo
    FROM notificacoes n
    LEFT JOIN clientes c ON n.clienteId = c.id
    LEFT JOIN ofertas o ON n.ofertaId = o.id
    ORDER BY n.data DESC, n.id DESC
  `).all()
  res.json(rows)
})

app.put('/api/notificacoes/:id/lida', (req, res) => {
  db.prepare('UPDATE notificacoes SET lida = 1 WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

app.put('/api/notificacoes/marcar-todas-lidas', (req, res) => {
  db.prepare('UPDATE notificacoes SET lida = 1').run()
  res.json({ ok: true })
})

app.delete('/api/notificacoes/:id', (req, res) => {
  db.prepare('DELETE FROM notificacoes WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

// === DISPAROS (com integração N8N) ===
app.get('/api/disparos', (req, res) => {
  const rows = db.prepare('SELECT * FROM disparos ORDER BY dataEnvio DESC').all()
  res.json(rows)
})

app.post('/api/disparos', async (req, res) => {
  const { tipo, canal, titulo, mensagem, ofertaId, clienteIds, n8nWebhookUrl } = req.body

  const result = db.prepare(`
    INSERT INTO disparos (tipo, canal, titulo, mensagem, ofertaId, n8nWebhookUrl, totalDestinatarios)
    VALUES (?,?,?,?,?,?,?)
  `).run(tipo, canal, titulo, mensagem, ofertaId || null, n8nWebhookUrl || '', clienteIds?.length || 0)

  const disparoId = result.lastInsertRowid
  const insDest = db.prepare('INSERT INTO disparo_destinatarios (disparoId, clienteId) VALUES (?,?)')
  if (clienteIds?.length) {
    clienteIds.forEach(cid => insDest.run(disparoId, cid))
  }

  // If N8N webhook is provided, trigger it
  if (n8nWebhookUrl) {
    try {
      const destinatarios = clienteIds?.map(cid => {
        const c = db.prepare('SELECT nome, email, telefone FROM clientes WHERE id = ?').get(cid)
        return c
      }).filter(Boolean)

      const payload = { disparoId: Number(disparoId), tipo, canal, titulo, mensagem, destinatarios }
      fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(async r => {
        const data = await r.json().catch(() => ({}))
        db.prepare('UPDATE disparos SET status = ?, n8nExecutionId = ? WHERE id = ?')
          .run('enviado', data.executionId || '', Number(disparoId))
      }).catch(() => {
        db.prepare('UPDATE disparos SET status = ? WHERE id = ?').run('falha', Number(disparoId))
      })
      db.prepare('UPDATE disparos SET status = ? WHERE id = ?').run('enviado', Number(disparoId))
    } catch {
      db.prepare('UPDATE disparos SET status = ? WHERE id = ?').run('falha', Number(disparoId))
    }
  } else {
    db.prepare('UPDATE disparos SET status = ? WHERE id = ?').run('enviado', Number(disparoId))
  }

  // Create notification for each client
  if (clienteIds?.length) {
    const insNotif = db.prepare(`INSERT INTO notificacoes (tipo, mensagem, clienteId, ofertaId) VALUES ('disparo',?,?,?)`)
    clienteIds.forEach(cid => insNotif.run(`Disparo: ${titulo}`, cid, ofertaId || null))
  }

  const disparo = db.prepare('SELECT * FROM disparos WHERE id = ?').get(Number(disparoId))
  disparo.destinatarios = db.prepare('SELECT dd.*, c.nome, c.email FROM disparo_destinatarios dd JOIN clientes c ON dd.clienteId = c.id WHERE dd.disparoId = ?').all(Number(disparoId))
  res.json(disparo)
})

// N8N callback - update disparo status and responses
app.post('/api/disparos/:id/callback', (req, res) => {
  const { clienteId, status, aproveitou } = req.body
  const disparoId = Number(req.params.id)

  if (clienteId) {
    db.prepare(`
      UPDATE disparo_destinatarios SET status = ?, aproveitou = ?, dataResposta = datetime('now')
      WHERE disparoId = ? AND clienteId = ?
    `).run(status || 'respondido', aproveitou !== undefined ? aproveitou : -1, disparoId, clienteId)

    if (aproveitou !== undefined && aproveitou !== -1) {
      db.prepare('UPDATE disparos SET totalRespostas = totalRespostas + 1 WHERE id = ?').run(disparoId)
    }
  }

  res.json({ ok: true })
})

app.get('/api/disparos/:id', (req, res) => {
  const disparo = db.prepare('SELECT * FROM disparos WHERE id = ?').get(Number(req.params.id))
  if (!disparo) return res.status(404).json({ error: 'Disparo não encontrado' })
  disparo.destinatarios = db.prepare(`
    SELECT dd.*, c.nome, c.email, c.telefone
    FROM disparo_destinatarios dd
    JOIN clientes c ON dd.clienteId = c.id
    WHERE dd.disparoId = ?
  `).all(Number(req.params.id))
  res.json(disparo)
})

// === LINKS DE FORMULÁRIO ===

function gerarToken() {
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10)
}

app.get('/api/links', (req, res) => {
  const links = db.prepare('SELECT * FROM links_formulario ORDER BY id DESC').all()
  const result = links.map(l => ({
    ...l,
    totalRespostas: db.prepare('SELECT COUNT(*) as c FROM formularios_estrategia WHERE token = ?').get(l.token).c
  }))
  res.json(result)
})

app.post('/api/links', (req, res) => {
  const { titulo, descricao, limiteUsos, expiraEm } = req.body
  const token = gerarToken()
  const result = db.prepare(`
    INSERT INTO links_formulario (token, titulo, descricao, limiteUsos, expiraEm)
    VALUES (?, ?, ?, ?, ?)
  `).run(token, titulo || 'Formulário de Estratégia', descricao || '', limiteUsos || 0, expiraEm || null)
  res.json(db.prepare('SELECT * FROM links_formulario WHERE id = ?').get(result.lastInsertRowid))
})

app.put('/api/links/:id', (req, res) => {
  const { titulo, descricao, ativo, limiteUsos, expiraEm } = req.body
  db.prepare(`
    UPDATE links_formulario SET titulo=?, descricao=?, ativo=?, limiteUsos=?, expiraEm=? WHERE id=?
  `).run(titulo, descricao || '', ativo !== undefined ? ativo : 1, limiteUsos || 0, expiraEm || null, Number(req.params.id))
  const link = db.prepare('SELECT * FROM links_formulario WHERE id = ?').get(Number(req.params.id))
  res.json(link)
})

app.delete('/api/links/:id', (req, res) => {
  db.prepare('DELETE FROM links_formulario WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

app.get('/api/links/:token/validar', (req, res) => {
  const link = db.prepare('SELECT * FROM links_formulario WHERE token = ?').get(req.params.token)
  if (!link) return res.status(404).json({ error: 'Link não encontrado' })
  if (!link.ativo) return res.status(403).json({ error: 'Link inativo' })
  if (link.expiraEm && new Date(link.expiraEm) < new Date()) return res.status(403).json({ error: 'Link expirado' })
  if (link.limiteUsos > 0 && link.usos >= link.limiteUsos) return res.status(403).json({ error: 'Limite de usos atingido' })
  res.json({ valido: true, titulo: link.titulo, descricao: link.descricao })
})

// === FORMULÁRIOS DE ESTRATÉGIA ===

app.get('/api/formularios', (req, res) => {
  const rows = db.prepare('SELECT * FROM formularios_estrategia ORDER BY id DESC').all()
  res.json(rows.map(r => ({ ...r, dados: JSON.parse(r.dados) })))
})

app.get('/api/formularios/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM formularios_estrategia WHERE id = ?').get(Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Não encontrado' })
  res.json({ ...row, dados: JSON.parse(row.dados) })
})

app.post('/api/formularios', (req, res) => {
  const { token, dados } = req.body
  if (!dados) return res.status(400).json({ error: 'Dados obrigatórios' })

  // Validate and increment token usage
  if (token) {
    const link = db.prepare('SELECT * FROM links_formulario WHERE token = ?').get(token)
    if (!link || !link.ativo) return res.status(403).json({ error: 'Link inválido ou inativo' })
    if (link.expiraEm && new Date(link.expiraEm) < new Date()) return res.status(403).json({ error: 'Link expirado' })
    if (link.limiteUsos > 0 && link.usos >= link.limiteUsos) return res.status(403).json({ error: 'Limite atingido' })
    db.prepare('UPDATE links_formulario SET usos = usos + 1 WHERE token = ?').run(token)
  }

  const result = db.prepare(`
    INSERT INTO formularios_estrategia (token, nome, dados, status)
    VALUES (?, ?, ?, 'novo')
  `).run(token || null, dados.nome || '', JSON.stringify(dados))

  // Create notification for admin
  db.prepare(`INSERT INTO notificacoes (tipo, mensagem, data, lida) VALUES ('alerta', ?, date('now'), 0)`)
    .run(`Novo formulário recebido de ${dados.nome || 'visitante'}`)

  res.json({ id: result.lastInsertRowid, ok: true })
})

app.put('/api/formularios/:id/status', (req, res) => {
  const { status } = req.body
  db.prepare('UPDATE formularios_estrategia SET status = ? WHERE id = ?').run(status, Number(req.params.id))
  res.json({ ok: true })
})

app.delete('/api/formularios/:id', (req, res) => {
  db.prepare('DELETE FROM formularios_estrategia WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`VipEx API rodando em http://localhost:${PORT}`)
})
