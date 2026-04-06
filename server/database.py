import sqlite3
import os
from pathlib import Path

DB_PATH = Path(__file__).parent / "vipex.db"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS clientes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT DEFAULT '',
            telefone TEXT DEFAULT '',
            cpf TEXT DEFAULT '',
            dataCadastro TEXT DEFAULT (date('now')),
            status TEXT DEFAULT 'ativo' CHECK(status IN ('ativo','inativo')),
            plano TEXT DEFAULT 'Essencial' CHECK(plano IN ('Essencial','Premium','Concierge')),
            gastoMensal REAL DEFAULT 0,
            observacoes TEXT DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS cartoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            clienteId INTEGER NOT NULL,
            bandeira TEXT NOT NULL,
            banco TEXT NOT NULL,
            tipo TEXT NOT NULL,
            programa TEXT NOT NULL,
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS programas_cliente (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            clienteId INTEGER NOT NULL,
            programaId TEXT NOT NULL,
            pontos INTEGER DEFAULT 0,
            categoria TEXT DEFAULT '',
            meta INTEGER DEFAULT 0,
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS historico_pontos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            clienteId INTEGER NOT NULL,
            mes TEXT NOT NULL,
            pontos INTEGER DEFAULT 0,
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS viagens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            clienteId INTEGER NOT NULL,
            destino TEXT NOT NULL,
            data TEXT,
            status TEXT DEFAULT 'planejada' CHECK(status IN ('planejada','realizada','cancelada')),
            milhasUsadas INTEGER DEFAULT 0,
            programa TEXT DEFAULT '',
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS interacoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            clienteId INTEGER NOT NULL,
            tipo TEXT NOT NULL CHECK(tipo IN ('sugestao_viagem','sugestao_aproveitamento','contato','disparo_oferta','feedback','outro')),
            titulo TEXT NOT NULL,
            descricao TEXT DEFAULT '',
            canal TEXT DEFAULT '' CHECK(canal IN ('','whatsapp','email','telefone','presencial')),
            status TEXT DEFAULT 'enviado' CHECK(status IN ('enviado','respondido','aceito','recusado','pendente')),
            resposta TEXT DEFAULT '',
            dataEnvio TEXT DEFAULT (datetime('now')),
            dataResposta TEXT,
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS ofertas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            descricao TEXT DEFAULT '',
            programa TEXT DEFAULT '',
            tipo TEXT DEFAULT 'bonus_transferencia',
            bonus REAL,
            preco REAL,
            multiplicador REAL,
            dataInicio TEXT,
            dataFim TEXT,
            status TEXT DEFAULT 'ativa',
            prioridade TEXT DEFAULT 'media' CHECK(prioridade IN ('alta','media','baixa')),
            linkOferta TEXT DEFAULT '',
            clientesNotificados INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS notificacoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tipo TEXT NOT NULL CHECK(tipo IN ('oferta','alerta','meta','viagem','disparo')),
            mensagem TEXT NOT NULL,
            data TEXT DEFAULT (date('now')),
            lida INTEGER DEFAULT 0,
            clienteId INTEGER,
            ofertaId INTEGER,
            linkExterno TEXT DEFAULT '',
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE SET NULL,
            FOREIGN KEY (ofertaId) REFERENCES ofertas(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS disparos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tipo TEXT NOT NULL CHECK(tipo IN ('massa','personalizado')),
            canal TEXT NOT NULL CHECK(canal IN ('whatsapp','email','ambos')),
            titulo TEXT NOT NULL,
            mensagem TEXT NOT NULL,
            ofertaId INTEGER,
            status TEXT DEFAULT 'pendente' CHECK(status IN ('pendente','enviado','parcial','falha')),
            dataEnvio TEXT DEFAULT (datetime('now')),
            n8nWebhookUrl TEXT DEFAULT '',
            n8nExecutionId TEXT DEFAULT '',
            totalDestinatarios INTEGER DEFAULT 0,
            totalEnviados INTEGER DEFAULT 0,
            totalRespostas INTEGER DEFAULT 0,
            FOREIGN KEY (ofertaId) REFERENCES ofertas(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS disparo_destinatarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            disparoId INTEGER NOT NULL,
            clienteId INTEGER NOT NULL,
            status TEXT DEFAULT 'pendente' CHECK(status IN ('pendente','enviado','entregue','respondido','erro')),
            aproveitou INTEGER DEFAULT -1,
            dataEnvio TEXT,
            dataResposta TEXT,
            FOREIGN KEY (disparoId) REFERENCES disparos(id) ON DELETE CASCADE,
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS links_formulario (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            token TEXT NOT NULL UNIQUE,
            titulo TEXT DEFAULT 'Formulário de Estratégia',
            descricao TEXT DEFAULT '',
            ativo INTEGER DEFAULT 1,
            usos INTEGER DEFAULT 0,
            limiteUsos INTEGER DEFAULT 0,
            expiraEm TEXT,
            dataCriacao TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS formularios_estrategia (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            token TEXT,
            nome TEXT,
            dados TEXT NOT NULL,
            status TEXT DEFAULT 'novo' CHECK(status IN ('novo','em_analise','concluido')),
            dataCriacao TEXT DEFAULT (datetime('now')),
            clienteId INTEGER,
            FOREIGN KEY (clienteId) REFERENCES clientes(id) ON DELETE SET NULL
        );
    """)
    conn.commit()

    # Seed if empty
    count = conn.execute("SELECT COUNT(*) FROM clientes").fetchone()[0]
    if count == 0:
        _seed(conn)

    conn.close()


def _seed(conn: sqlite3.Connection):
    def ic(nome, email, tel, cpf, data, status, plano, gasto, obs):
        cur = conn.execute(
            "INSERT INTO clientes (nome,email,telefone,cpf,dataCadastro,status,plano,gastoMensal,observacoes) VALUES (?,?,?,?,?,?,?,?,?)",
            (nome, email, tel, cpf, data, status, plano, gasto, obs),
        )
        return cur.lastrowid

    def cartao(cid, bandeira, banco, tipo, prog):
        conn.execute("INSERT INTO cartoes (clienteId,bandeira,banco,tipo,programa) VALUES (?,?,?,?,?)",
                     (cid, bandeira, banco, tipo, prog))

    def prog(cid, pid, pts, cat, meta):
        conn.execute("INSERT INTO programas_cliente (clienteId,programaId,pontos,categoria,meta) VALUES (?,?,?,?,?)",
                     (cid, pid, pts, cat, meta))

    def hist(cid, mes, pts):
        conn.execute("INSERT INTO historico_pontos (clienteId,mes,pontos) VALUES (?,?,?)", (cid, mes, pts))

    def viagem(cid, dest, data, status, mil, prog_):
        conn.execute("INSERT INTO viagens (clienteId,destino,data,status,milhasUsadas,programa) VALUES (?,?,?,?,?,?)",
                     (cid, dest, data, status, mil, prog_))

    def inter(cid, tipo, titulo, desc, canal, status, data):
        conn.execute("INSERT INTO interacoes (clienteId,tipo,titulo,descricao,canal,status,dataEnvio) VALUES (?,?,?,?,?,?,?)",
                     (cid, tipo, titulo, desc, canal, status, data))

    def oferta(titulo, desc, prog_, tipo, bonus, preco, mult, di, df, prio, link, notif):
        conn.execute("""INSERT INTO ofertas (titulo,descricao,programa,tipo,bonus,preco,multiplicador,
                        dataInicio,dataFim,prioridade,linkOferta,clientesNotificados)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
                     (titulo, desc, prog_, tipo, bonus, preco, mult, di, df, prio, link, notif))

    def notif(tipo, msg, data, lida, cid, oid, link):
        conn.execute("INSERT INTO notificacoes (tipo,mensagem,data,lida,clienteId,ofertaId,linkExterno) VALUES (?,?,?,?,?,?,?)",
                     (tipo, msg, data, lida, cid, oid, link))

    # Cliente 1
    c1 = ic('Carlos Eduardo Silva', 'carlos.silva@email.com', '(11) 99876-5432', '123.456.789-00',
            '2024-03-15', 'ativo', 'Premium', 45000,
            'Cliente VIP. Prefere voos diretos. Interesse em primeira classe para viagens longas.')
    cartao(c1, 'Visa', 'Itaú', 'Black', 'Livelo')
    cartao(c1, 'Mastercard', 'Bradesco', 'Black', 'Livelo')
    prog(c1, 'latam_pass', 185000, 'Black', 250000)
    prog(c1, 'smiles', 92000, 'Diamante', 150000)
    prog(c1, 'livelo', 340000, 'N/A', 500000)
    for mes, pts in [('Set/24',280000),('Out/24',310000),('Nov/24',365000),('Dez/24',420000),('Jan/25',478000),('Fev/25',530000),('Mar/25',617000)]:
        hist(c1, mes, pts)
    viagem(c1, 'Paris', '2025-06-15', 'planejada', 120000, 'LATAM Pass')
    viagem(c1, 'Miami', '2024-12-20', 'realizada', 45000, 'Smiles')
    viagem(c1, 'Tokyo', '2025-10-01', 'planejada', 0, 'Pendente')
    inter(c1, 'sugestao_viagem', 'Sugestão viagem Paris primeira classe',
          'Sugerido pacote LATAM Pass Black primeira classe GRU-CDG.', 'whatsapp', 'aceito', '2025-02-10 14:30:00')
    inter(c1, 'sugestao_aproveitamento', 'Transferência Livelo → LATAM com bônus 80%',
          'Aproveitamento do bônus de 80% na transferência de 100K pontos Livelo.', 'email', 'respondido', '2025-03-15 09:00:00')

    # Cliente 2
    c2 = ic('Ana Beatriz Oliveira', 'ana.oliveira@email.com', '(21) 98765-4321', '987.654.321-00',
            '2024-05-20', 'ativo', 'Premium', 32000, 'Viaja frequentemente a trabalho. Prefere classe executiva.')
    cartao(c2, 'Amex', 'Amex', 'Centurion', 'Membership Rewards')
    prog(c2, 'latam_pass', 95000, 'Gold', 150000)
    prog(c2, 'azul_fidelidade', 67000, 'Safira', 100000)
    for mes, pts in [('Set/24',80000),('Out/24',95000),('Nov/24',108000),('Dez/24',120000),('Jan/25',135000),('Fev/25',148000),('Mar/25',162000)]:
        hist(c2, mes, pts)
    viagem(c2, 'Londres', '2025-08-10', 'planejada', 80000, 'LATAM Pass')
    inter(c2, 'contato', 'Consulta upgrade categoria Azul',
          'Cliente perguntou sobre requisitos para Diamante Azul.', 'telefone', 'respondido', '2025-03-01 10:15:00')

    # Cliente 3
    c3 = ic('Roberto Mendes Junior', 'roberto.mendes@email.com', '(31) 97654-3210', '456.789.123-00',
            '2024-01-10', 'ativo', 'Concierge', 78000,
            'Maior cliente. Viaja com família (esposa + 2 filhos). Sempre primeira classe.')
    cartao(c3, 'Visa', 'Itaú', 'Infinite', 'Livelo')
    cartao(c3, 'Mastercard', 'BTG', 'Black', 'Livelo')
    cartao(c3, 'Amex', 'Amex', 'Platinum', 'Membership Rewards')
    prog(c3, 'latam_pass', 520000, 'Black', 600000)
    prog(c3, 'smiles', 310000, 'Diamante', 400000)
    prog(c3, 'livelo', 890000, 'N/A', 1000000)
    prog(c3, 'azul_fidelidade', 145000, 'Diamante', 200000)
    for mes, pts in [('Set/24',1200000),('Out/24',1350000),('Nov/24',1480000),('Dez/24',1590000),('Jan/25',1700000),('Fev/25',1780000),('Mar/25',1865000)]:
        hist(c3, mes, pts)
    viagem(c3, 'Maldivas', '2025-04-20', 'planejada', 200000, 'Smiles')
    viagem(c3, 'Nova York', '2025-01-05', 'realizada', 60000, 'LATAM Pass')
    viagem(c3, 'Dubai', '2024-11-15', 'realizada', 150000, 'Smiles')
    inter(c3, 'sugestao_viagem', 'Pacote família Maldivas',
          'Sugerido resort all-inclusive em Maldivas para 4 pessoas via Smiles.', 'whatsapp', 'aceito', '2025-01-20 16:00:00')
    inter(c3, 'sugestao_aproveitamento', 'Compra de milhas Smiles R$19,90',
          'Informado sobre promoção de compra de milhas Smiles.', 'email', 'respondido', '2025-03-18 08:00:00')
    inter(c3, 'feedback', 'Feedback viagem Nova York',
          'Cliente reportou excelente experiência. Primeira classe LATAM.', 'presencial', 'respondido', '2025-01-15 11:00:00')

    # Cliente 4
    c4 = ic('Fernanda Costa Lima', 'fernanda.lima@email.com', '(41) 96543-2109', '321.654.987-00',
            '2024-08-01', 'ativo', 'Essencial', 22000,
            'Cliente nova. Boa evolução de pontos. Potencial para upgrade de plano.')
    cartao(c4, 'Visa', 'Nubank', 'Ultravioleta', 'Livelo')
    prog(c4, 'latam_pass', 42000, 'Gold', 80000)
    prog(c4, 'livelo', 68000, 'N/A', 100000)
    for mes, pts in [('Set/24',45000),('Out/24',55000),('Nov/24',62000),('Dez/24',70000),('Jan/25',82000),('Fev/25',95000),('Mar/25',110000)]:
        hist(c4, mes, pts)
    viagem(c4, 'Santiago', '2025-07-12', 'planejada', 30000, 'LATAM Pass')

    # Cliente 5
    c5 = ic('Marcos Antônio Ribeiro', 'marcos.ribeiro@email.com', '(11) 95432-1098', '654.321.987-00',
            '2023-11-05', 'inativo', 'Premium', 0,
            'Cliente inativo desde Jan/25. Pontos expirando. Necessário contato urgente.')
    cartao(c5, 'Visa', 'Santander', 'Infinite', 'Esfera')
    prog(c5, 'latam_pass', 28000, 'Gold', 80000)
    prog(c5, 'smiles', 15000, 'Prata', 50000)
    for mes, pts in [('Set/24',55000),('Out/24',52000),('Nov/24',50000),('Dez/24',48000),('Jan/25',45000),('Fev/25',44000),('Mar/25',43000)]:
        hist(c5, mes, pts)
    inter(c5, 'contato', 'Tentativa reativação',
          'Tentativa de contato para reativar cliente. Sem resposta.', 'whatsapp', 'enviado', '2025-02-15 10:00:00')

    # Ofertas
    oferta('LATAM Pass com 80% de bônus na transferência',
           'Transfira pontos Livelo para LATAM Pass com 80% de bônus. Válido até 30/03/2025.',
           'LATAM Pass', 'bonus_transferencia', 80, None, None, '2025-03-20', '2025-03-30', 'alta',
           'https://latampass.latam.com', 3)
    oferta('Smiles com milhas a R$19,90 o milheiro',
           'Compra de milhas Smiles com preço promocional para clientes Diamante.',
           'Smiles', 'compra_milhas', None, 19.90, None, '2025-03-18', '2025-03-25', 'media',
           'https://www.smiles.com.br', 2)
    oferta('Azul: passagens a partir de 8.000 pontos',
           'Passagens nacionais Azul com resgate a partir de 8.000 pontos trecho.',
           'Azul Fidelidade', 'passagem_promo', None, None, None, '2025-03-22', '2025-04-05', 'alta',
           'https://www.voeazul.com.br/br/pt/ofertas/pontos', 2)
    oferta('Livelo: 10 pontos por real no iFood',
           'Acúmulo acelerado de pontos Livelo em compras no iFood durante o mês.',
           'Livelo', 'acumulo_acelerado', None, None, 10, '2025-03-01', '2025-03-31', 'baixa',
           'https://www.livelo.com.br', 4)

    # Notificações
    notif('oferta', 'Nova promoção LATAM Pass 80% bônus disponível', '2025-03-20', 0, None, 1, 'https://latampass.latam.com')
    notif('alerta', 'Pontos de Marcos Ribeiro expirando em 30 dias', '2025-03-19', 0, 5, None, '')
    notif('meta', 'Roberto Mendes atingiu 90% da meta Livelo', '2025-03-18', 1, 3, None, '')
    notif('viagem', 'Viagem de Carlos Silva para Paris em 87 dias', '2025-03-17', 1, 1, None, '')
    notif('oferta', 'Smiles com milhas a R$19,90 - notificar clientes Diamante', '2025-03-18', 0, None, 2, 'https://www.smiles.com.br')

    conn.commit()
