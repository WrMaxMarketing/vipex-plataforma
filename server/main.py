import json
import secrets
from datetime import datetime
from typing import Any, Optional

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import get_db, init_db

# ── App ────────────────────────────────────────────────────────────────────────

app = FastAPI(title="VipEx API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db()


# ── Helpers ────────────────────────────────────────────────────────────────────

def row_to_dict(row) -> dict:
    return dict(row) if row else None


def rows_to_list(rows) -> list[dict]:
    return [dict(r) for r in rows]


PROGRAMAS_FIDELIDADE = [
    {"id": "latam_pass", "nome": "LATAM Pass", "tipo": "aereo", "pais": "Brasil", "categorias": ["Red","Silver","Gold","Platinum","Black"]},
    {"id": "smiles", "nome": "Smiles (GOL)", "tipo": "aereo", "pais": "Brasil", "categorias": ["Prata","Ouro","Diamante"]},
    {"id": "azul_fidelidade", "nome": "Azul Fidelidade", "tipo": "aereo", "pais": "Brasil", "categorias": ["Safira","Diamante"]},
    {"id": "livelo", "nome": "Livelo", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "esfera", "nome": "Esfera (Santander)", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "iupp", "nome": "iupp (Itaú)", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "membership_rewards", "nome": "Membership Rewards (Amex)", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "btg_pontos", "nome": "BTG Pactual Pontos", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "c6_atomos", "nome": "C6 Átomos", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "porto_seguro", "nome": "Porto Seguro Pontos", "tipo": "pontos", "pais": "Brasil", "categorias": ["N/A"]},
    {"id": "united_mileageplus", "nome": "United MileagePlus", "tipo": "aereo", "pais": "EUA", "categorias": ["Member","Premier Silver","Premier Gold","Premier Platinum","Premier 1K"]},
    {"id": "air_canada_aeroplan", "nome": "Air Canada Aeroplan", "tipo": "aereo", "pais": "Canadá", "categorias": ["Member","25K","35K","50K","75K","Super Elite"]},
    {"id": "avianca_lifemiles", "nome": "Avianca LifeMiles", "tipo": "aereo", "pais": "Colômbia", "categorias": ["Red","Silver","Gold","Diamond"]},
    {"id": "turkish_miles_smiles", "nome": "Turkish Miles&Smiles", "tipo": "aereo", "pais": "Turquia", "categorias": ["Classic","Classic Plus","Elite","Elite Plus"]},
    {"id": "tap_miles_go", "nome": "TAP Miles&Go", "tipo": "aereo", "pais": "Portugal", "categorias": ["Miles&Go","Silver","Gold"]},
    {"id": "singapore_krisflyer", "nome": "Singapore KrisFlyer", "tipo": "aereo", "pais": "Singapura", "categorias": ["Member","Silver","Gold"]},
    {"id": "ana_mileage_club", "nome": "ANA Mileage Club", "tipo": "aereo", "pais": "Japão", "categorias": ["Member","Bronze","Platinum","Diamond","Super Flyers"]},
    {"id": "american_aadvantage", "nome": "American AAdvantage", "tipo": "aereo", "pais": "EUA", "categorias": ["Member","Gold","Platinum","Platinum Pro","Executive Platinum"]},
    {"id": "british_avios", "nome": "British Airways Avios", "tipo": "aereo", "pais": "Reino Unido", "categorias": ["Blue","Bronze","Silver","Gold"]},
    {"id": "iberia_plus", "nome": "Iberia Plus", "tipo": "aereo", "pais": "Espanha", "categorias": ["Classic","Silver","Gold","Platinum","Infinita"]},
    {"id": "qatar_privilege", "nome": "Qatar Privilege Club", "tipo": "aereo", "pais": "Qatar", "categorias": ["Burgundy","Silver","Gold","Platinum"]},
    {"id": "cathay_marco_polo", "nome": "Cathay Pacific Marco Polo", "tipo": "aereo", "pais": "Hong Kong", "categorias": ["Green","Silver","Gold","Diamond"]},
    {"id": "delta_skymiles", "nome": "Delta SkyMiles", "tipo": "aereo", "pais": "EUA", "categorias": ["Member","Silver","Gold","Platinum","Diamond"]},
    {"id": "air_france_flyingblue", "nome": "Air France-KLM Flying Blue", "tipo": "aereo", "pais": "França", "categorias": ["Explorer","Silver","Gold","Platinum","Ultimate"]},
    {"id": "korean_skypass", "nome": "Korean Air SKYPASS", "tipo": "aereo", "pais": "Coreia", "categorias": ["Member","Morning Calm","Morning Calm Premium","Million Miler"]},
    {"id": "chase_ur", "nome": "Chase Ultimate Rewards", "tipo": "pontos", "pais": "EUA", "categorias": ["N/A"]},
    {"id": "citi_thankyou", "nome": "Citi ThankYou Points", "tipo": "pontos", "pais": "EUA", "categorias": ["N/A"]},
    {"id": "amex_mr_us", "nome": "Amex MR (US)", "tipo": "pontos", "pais": "EUA", "categorias": ["N/A"]},
    {"id": "marriott_bonvoy", "nome": "Marriott Bonvoy", "tipo": "hotel", "pais": "Internacional", "categorias": ["Member","Silver","Gold","Platinum","Titanium","Ambassador"]},
    {"id": "hilton_honors", "nome": "Hilton Honors", "tipo": "hotel", "pais": "Internacional", "categorias": ["Member","Silver","Gold","Diamond"]},
    {"id": "ihg_rewards", "nome": "IHG One Rewards", "tipo": "hotel", "pais": "Internacional", "categorias": ["Club","Silver","Gold","Platinum","Diamond"]},
    {"id": "accor_live", "nome": "Accor Live Limitless", "tipo": "hotel", "pais": "Internacional", "categorias": ["Classic","Silver","Gold","Platinum","Diamond"]},
]


# ── Programas ──────────────────────────────────────────────────────────────────

@app.get("/api/programas-fidelidade")
def listar_programas():
    return PROGRAMAS_FIDELIDADE


# ── Clientes ───────────────────────────────────────────────────────────────────

def get_cliente_full(conn, cliente_id: int) -> Optional[dict]:
    cliente = row_to_dict(conn.execute("SELECT * FROM clientes WHERE id = ?", (cliente_id,)).fetchone())
    if not cliente:
        return None
    cliente["cartoes"] = rows_to_list(conn.execute("SELECT * FROM cartoes WHERE clienteId = ?", (cliente_id,)).fetchall())
    programas = rows_to_list(conn.execute("SELECT * FROM programas_cliente WHERE clienteId = ?", (cliente_id,)).fetchall())
    for p in programas:
        ref = next((pf for pf in PROGRAMAS_FIDELIDADE if pf["id"] == p["programaId"]), None)
        p["nome"] = ref["nome"] if ref else p["programaId"]
    cliente["programas"] = programas
    cliente["historicoPontos"] = rows_to_list(conn.execute("SELECT * FROM historico_pontos WHERE clienteId = ? ORDER BY id", (cliente_id,)).fetchall())
    cliente["viagens"] = rows_to_list(conn.execute("SELECT * FROM viagens WHERE clienteId = ? ORDER BY data DESC", (cliente_id,)).fetchall())
    cliente["interacoes"] = rows_to_list(conn.execute("SELECT * FROM interacoes WHERE clienteId = ? ORDER BY dataEnvio DESC", (cliente_id,)).fetchall())
    return cliente


@app.get("/api/clientes")
def listar_clientes():
    conn = get_db()
    clientes = rows_to_list(conn.execute("SELECT * FROM clientes ORDER BY nome").fetchall())
    for c in clientes:
        c["cartoes"] = rows_to_list(conn.execute("SELECT * FROM cartoes WHERE clienteId = ?", (c["id"],)).fetchall())
        programas = rows_to_list(conn.execute("SELECT * FROM programas_cliente WHERE clienteId = ?", (c["id"],)).fetchall())
        for p in programas:
            ref = next((pf for pf in PROGRAMAS_FIDELIDADE if pf["id"] == p["programaId"]), None)
            p["nome"] = ref["nome"] if ref else p["programaId"]
        c["programas"] = programas
        c["historicoPontos"] = rows_to_list(conn.execute("SELECT * FROM historico_pontos WHERE clienteId = ? ORDER BY id", (c["id"],)).fetchall())
        c["viagens"] = rows_to_list(conn.execute("SELECT * FROM viagens WHERE clienteId = ?", (c["id"],)).fetchall())
    conn.close()
    return clientes


@app.get("/api/clientes/{cliente_id}")
def buscar_cliente(cliente_id: int):
    conn = get_db()
    cliente = get_cliente_full(conn, cliente_id)
    conn.close()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    return cliente


class ClienteBody(BaseModel):
    nome: str
    email: Optional[str] = ""
    telefone: Optional[str] = ""
    cpf: Optional[str] = ""
    status: Optional[str] = "ativo"
    plano: Optional[str] = "Essencial"
    gastoMensal: Optional[float] = 0
    observacoes: Optional[str] = ""
    cartoes: Optional[list[dict]] = []
    programas: Optional[list[dict]] = []


@app.post("/api/clientes")
def criar_cliente(body: ClienteBody):
    conn = get_db()
    cur = conn.execute(
        "INSERT INTO clientes (nome,email,telefone,cpf,status,plano,gastoMensal,observacoes) VALUES (?,?,?,?,?,?,?,?)",
        (body.nome, body.email, body.telefone, body.cpf, body.status, body.plano, body.gastoMensal, body.observacoes),
    )
    cliente_id = cur.lastrowid
    for c in (body.cartoes or []):
        conn.execute("INSERT INTO cartoes (clienteId,bandeira,banco,tipo,programa) VALUES (?,?,?,?,?)",
                     (cliente_id, c.get("bandeira"), c.get("banco"), c.get("tipo"), c.get("programa")))
    for p in (body.programas or []):
        conn.execute("INSERT INTO programas_cliente (clienteId,programaId,pontos,categoria,meta) VALUES (?,?,?,?,?)",
                     (cliente_id, p.get("programaId"), p.get("pontos", 0), p.get("categoria", ""), p.get("meta", 0)))
    if body.programas:
        total = sum(p.get("pontos", 0) for p in body.programas)
        now = datetime.now()
        mes = now.strftime("%b/%y").capitalize()
        conn.execute("INSERT INTO historico_pontos (clienteId,mes,pontos) VALUES (?,?,?)", (cliente_id, mes, total))
    conn.commit()
    result = get_cliente_full(conn, cliente_id)
    conn.close()
    return result


@app.put("/api/clientes/{cliente_id}")
def atualizar_cliente(cliente_id: int, body: ClienteBody):
    conn = get_db()
    conn.execute(
        "UPDATE clientes SET nome=?,email=?,telefone=?,cpf=?,status=?,plano=?,gastoMensal=?,observacoes=? WHERE id=?",
        (body.nome, body.email, body.telefone, body.cpf, body.status, body.plano, body.gastoMensal, body.observacoes, cliente_id),
    )
    if body.cartoes is not None:
        conn.execute("DELETE FROM cartoes WHERE clienteId = ?", (cliente_id,))
        for c in body.cartoes:
            conn.execute("INSERT INTO cartoes (clienteId,bandeira,banco,tipo,programa) VALUES (?,?,?,?,?)",
                         (cliente_id, c.get("bandeira"), c.get("banco"), c.get("tipo"), c.get("programa")))
    if body.programas is not None:
        conn.execute("DELETE FROM programas_cliente WHERE clienteId = ?", (cliente_id,))
        for p in body.programas:
            conn.execute("INSERT INTO programas_cliente (clienteId,programaId,pontos,categoria,meta) VALUES (?,?,?,?,?)",
                         (cliente_id, p.get("programaId"), p.get("pontos", 0), p.get("categoria", ""), p.get("meta", 0)))
    conn.commit()
    result = get_cliente_full(conn, cliente_id)
    conn.close()
    return result


@app.delete("/api/clientes/{cliente_id}")
def deletar_cliente(cliente_id: int):
    conn = get_db()
    conn.execute("DELETE FROM clientes WHERE id = ?", (cliente_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


# ── Interações ─────────────────────────────────────────────────────────────────

@app.get("/api/clientes/{cliente_id}/interacoes")
def listar_interacoes(cliente_id: int):
    conn = get_db()
    rows = rows_to_list(conn.execute("SELECT * FROM interacoes WHERE clienteId = ? ORDER BY dataEnvio DESC", (cliente_id,)).fetchall())
    conn.close()
    return rows


class InteracaoBody(BaseModel):
    tipo: str
    titulo: str
    descricao: Optional[str] = ""
    canal: Optional[str] = ""
    status: Optional[str] = "pendente"


@app.post("/api/clientes/{cliente_id}/interacoes")
def criar_interacao(cliente_id: int, body: InteracaoBody):
    conn = get_db()
    cur = conn.execute(
        "INSERT INTO interacoes (clienteId,tipo,titulo,descricao,canal,status) VALUES (?,?,?,?,?,?)",
        (cliente_id, body.tipo, body.titulo, body.descricao, body.canal, body.status),
    )
    row = row_to_dict(conn.execute("SELECT * FROM interacoes WHERE id = ?", (cur.lastrowid,)).fetchone())
    conn.commit()
    conn.close()
    return row


class InteracaoUpdateBody(BaseModel):
    tipo: str
    titulo: str
    descricao: Optional[str] = ""
    canal: Optional[str] = ""
    status: str
    resposta: Optional[str] = ""
    dataResposta: Optional[str] = None


@app.put("/api/interacoes/{interacao_id}")
def atualizar_interacao(interacao_id: int, body: InteracaoUpdateBody):
    conn = get_db()
    conn.execute(
        "UPDATE interacoes SET tipo=?,titulo=?,descricao=?,canal=?,status=?,resposta=?,dataResposta=? WHERE id=?",
        (body.tipo, body.titulo, body.descricao, body.canal, body.status, body.resposta, body.dataResposta, interacao_id),
    )
    row = row_to_dict(conn.execute("SELECT * FROM interacoes WHERE id = ?", (interacao_id,)).fetchone())
    conn.commit()
    conn.close()
    return row


# ── Ofertas ────────────────────────────────────────────────────────────────────

@app.get("/api/ofertas")
def listar_ofertas():
    conn = get_db()
    rows = rows_to_list(conn.execute("SELECT * FROM ofertas ORDER BY id DESC").fetchall())
    conn.close()
    return rows


class OfertaBody(BaseModel):
    titulo: str
    descricao: Optional[str] = ""
    programa: Optional[str] = ""
    tipo: Optional[str] = "bonus_transferencia"
    bonus: Optional[float] = None
    preco: Optional[float] = None
    multiplicador: Optional[float] = None
    dataInicio: Optional[str] = ""
    dataFim: Optional[str] = ""
    prioridade: Optional[str] = "media"
    linkOferta: Optional[str] = ""


@app.post("/api/ofertas")
def criar_oferta(body: OfertaBody):
    conn = get_db()
    cur = conn.execute(
        "INSERT INTO ofertas (titulo,descricao,programa,tipo,bonus,preco,multiplicador,dataInicio,dataFim,prioridade,linkOferta) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        (body.titulo, body.descricao, body.programa, body.tipo, body.bonus, body.preco, body.multiplicador,
         body.dataInicio, body.dataFim, body.prioridade, body.linkOferta),
    )
    row = row_to_dict(conn.execute("SELECT * FROM ofertas WHERE id = ?", (cur.lastrowid,)).fetchone())
    conn.commit()
    conn.close()
    return row


# ── Notificações ───────────────────────────────────────────────────────────────

@app.get("/api/notificacoes")
def listar_notificacoes():
    conn = get_db()
    rows = rows_to_list(conn.execute("""
        SELECT n.*, c.nome as clienteNome, o.titulo as ofertaTitulo
        FROM notificacoes n
        LEFT JOIN clientes c ON n.clienteId = c.id
        LEFT JOIN ofertas o ON n.ofertaId = o.id
        ORDER BY n.data DESC, n.id DESC
    """).fetchall())
    conn.close()
    return rows


@app.put("/api/notificacoes/{notif_id}/lida")
def marcar_lida(notif_id: int):
    conn = get_db()
    conn.execute("UPDATE notificacoes SET lida = 1 WHERE id = ?", (notif_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


@app.put("/api/notificacoes/marcar-todas-lidas")
def marcar_todas_lidas():
    conn = get_db()
    conn.execute("UPDATE notificacoes SET lida = 1")
    conn.commit()
    conn.close()
    return {"ok": True}


@app.delete("/api/notificacoes/{notif_id}")
def deletar_notificacao(notif_id: int):
    conn = get_db()
    conn.execute("DELETE FROM notificacoes WHERE id = ?", (notif_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


# ── Disparos ───────────────────────────────────────────────────────────────────

@app.get("/api/disparos")
def listar_disparos():
    conn = get_db()
    rows = rows_to_list(conn.execute("SELECT * FROM disparos ORDER BY dataEnvio DESC").fetchall())
    conn.close()
    return rows


class DisparoBody(BaseModel):
    tipo: str
    canal: str
    titulo: str
    mensagem: str
    ofertaId: Optional[int] = None
    clienteIds: Optional[list[int]] = []
    n8nWebhookUrl: Optional[str] = ""


@app.post("/api/disparos")
async def criar_disparo(body: DisparoBody):
    conn = get_db()
    cur = conn.execute(
        "INSERT INTO disparos (tipo,canal,titulo,mensagem,ofertaId,n8nWebhookUrl,totalDestinatarios) VALUES (?,?,?,?,?,?,?)",
        (body.tipo, body.canal, body.titulo, body.mensagem, body.ofertaId, body.n8nWebhookUrl, len(body.clienteIds or [])),
    )
    disparo_id = cur.lastrowid

    for cid in (body.clienteIds or []):
        conn.execute("INSERT INTO disparo_destinatarios (disparoId,clienteId) VALUES (?,?)", (disparo_id, cid))

    if body.n8nWebhookUrl:
        destinatarios = []
        for cid in (body.clienteIds or []):
            c = row_to_dict(conn.execute("SELECT nome,email,telefone FROM clientes WHERE id = ?", (cid,)).fetchone())
            if c:
                destinatarios.append(c)
        try:
            payload = {"disparoId": disparo_id, "tipo": body.tipo, "canal": body.canal,
                       "titulo": body.titulo, "mensagem": body.mensagem, "destinatarios": destinatarios}
            async with httpx.AsyncClient() as client:
                r = await client.post(body.n8nWebhookUrl, json=payload, timeout=10)
                data = r.json() if r.status_code == 200 else {}
                conn.execute("UPDATE disparos SET status=?,n8nExecutionId=? WHERE id=?",
                             ("enviado", data.get("executionId", ""), disparo_id))
        except Exception:
            conn.execute("UPDATE disparos SET status=? WHERE id=?", ("falha", disparo_id))
    else:
        conn.execute("UPDATE disparos SET status=? WHERE id=?", ("enviado", disparo_id))

    if body.clienteIds:
        for cid in body.clienteIds:
            conn.execute("INSERT INTO notificacoes (tipo,mensagem,clienteId,ofertaId) VALUES ('disparo',?,?,?)",
                         (f"Disparo: {body.titulo}", cid, body.ofertaId))

    conn.commit()
    disparo = row_to_dict(conn.execute("SELECT * FROM disparos WHERE id = ?", (disparo_id,)).fetchone())
    disparo["destinatarios"] = rows_to_list(conn.execute(
        "SELECT dd.*,c.nome,c.email FROM disparo_destinatarios dd JOIN clientes c ON dd.clienteId=c.id WHERE dd.disparoId=?",
        (disparo_id,)).fetchall())
    conn.close()
    return disparo


@app.post("/api/disparos/{disparo_id}/callback")
def callback_disparo(disparo_id: int, body: dict):
    conn = get_db()
    cliente_id = body.get("clienteId")
    status = body.get("status", "respondido")
    aproveitou = body.get("aproveitou", -1)
    if cliente_id:
        conn.execute(
            "UPDATE disparo_destinatarios SET status=?,aproveitou=?,dataResposta=datetime('now') WHERE disparoId=? AND clienteId=?",
            (status, aproveitou, disparo_id, cliente_id),
        )
        if aproveitou not in (None, -1):
            conn.execute("UPDATE disparos SET totalRespostas=totalRespostas+1 WHERE id=?", (disparo_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


@app.get("/api/disparos/{disparo_id}")
def buscar_disparo(disparo_id: int):
    conn = get_db()
    disparo = row_to_dict(conn.execute("SELECT * FROM disparos WHERE id = ?", (disparo_id,)).fetchone())
    if not disparo:
        raise HTTPException(status_code=404, detail="Disparo não encontrado")
    disparo["destinatarios"] = rows_to_list(conn.execute(
        "SELECT dd.*,c.nome,c.email,c.telefone FROM disparo_destinatarios dd JOIN clientes c ON dd.clienteId=c.id WHERE dd.disparoId=?",
        (disparo_id,)).fetchall())
    conn.close()
    return disparo


# ── Links de formulário ────────────────────────────────────────────────────────

@app.get("/api/links")
def listar_links():
    conn = get_db()
    links = rows_to_list(conn.execute("SELECT * FROM links_formulario ORDER BY id DESC").fetchall())
    for link in links:
        link["totalRespostas"] = conn.execute(
            "SELECT COUNT(*) FROM formularios_estrategia WHERE token = ?", (link["token"],)
        ).fetchone()[0]
    conn.close()
    return links


class LinkBody(BaseModel):
    titulo: Optional[str] = "Formulário de Estratégia"
    descricao: Optional[str] = ""
    limiteUsos: Optional[int] = 0
    expiraEm: Optional[str] = None


@app.post("/api/links")
def criar_link(body: LinkBody):
    token = secrets.token_urlsafe(12)
    conn = get_db()
    cur = conn.execute(
        "INSERT INTO links_formulario (token,titulo,descricao,limiteUsos,expiraEm) VALUES (?,?,?,?,?)",
        (token, body.titulo, body.descricao, body.limiteUsos, body.expiraEm),
    )
    row = row_to_dict(conn.execute("SELECT * FROM links_formulario WHERE id = ?", (cur.lastrowid,)).fetchone())
    conn.commit()
    conn.close()
    return row


class LinkUpdateBody(BaseModel):
    titulo: Optional[str] = "Formulário de Estratégia"
    descricao: Optional[str] = ""
    ativo: Optional[int] = 1
    limiteUsos: Optional[int] = 0
    expiraEm: Optional[str] = None


@app.put("/api/links/{link_id}")
def atualizar_link(link_id: int, body: LinkUpdateBody):
    conn = get_db()
    conn.execute(
        "UPDATE links_formulario SET titulo=?,descricao=?,ativo=?,limiteUsos=?,expiraEm=? WHERE id=?",
        (body.titulo, body.descricao, body.ativo, body.limiteUsos, body.expiraEm, link_id),
    )
    row = row_to_dict(conn.execute("SELECT * FROM links_formulario WHERE id = ?", (link_id,)).fetchone())
    conn.commit()
    conn.close()
    return row


@app.delete("/api/links/{link_id}")
def deletar_link(link_id: int):
    conn = get_db()
    conn.execute("DELETE FROM links_formulario WHERE id = ?", (link_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


@app.get("/api/links/{token}/validar")
def validar_link(token: str):
    conn = get_db()
    link = row_to_dict(conn.execute("SELECT * FROM links_formulario WHERE token = ?", (token,)).fetchone())
    conn.close()
    if not link:
        raise HTTPException(status_code=404, detail="Link não encontrado")
    if not link["ativo"]:
        raise HTTPException(status_code=403, detail="Link inativo")
    if link["expiraEm"] and link["expiraEm"] < datetime.now().strftime("%Y-%m-%d"):
        raise HTTPException(status_code=403, detail="Link expirado")
    if link["limiteUsos"] > 0 and link["usos"] >= link["limiteUsos"]:
        raise HTTPException(status_code=403, detail="Limite de usos atingido")
    return {"valido": True, "titulo": link["titulo"], "descricao": link["descricao"]}


# ── Formulários de estratégia ──────────────────────────────────────────────────

@app.get("/api/formularios")
def listar_formularios():
    conn = get_db()
    rows = rows_to_list(conn.execute("SELECT * FROM formularios_estrategia ORDER BY id DESC").fetchall())
    conn.close()
    for r in rows:
        r["dados"] = json.loads(r["dados"])
    return rows


@app.get("/api/formularios/{form_id}")
def buscar_formulario(form_id: int):
    conn = get_db()
    row = row_to_dict(conn.execute("SELECT * FROM formularios_estrategia WHERE id = ?", (form_id,)).fetchone())
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Não encontrado")
    row["dados"] = json.loads(row["dados"])
    return row


class FormularioBody(BaseModel):
    token: Optional[str] = None
    dados: dict


@app.post("/api/formularios")
def criar_formulario(body: FormularioBody):
    conn = get_db()
    if body.token:
        link = row_to_dict(conn.execute("SELECT * FROM links_formulario WHERE token = ?", (body.token,)).fetchone())
        if not link or not link["ativo"]:
            conn.close()
            raise HTTPException(status_code=403, detail="Link inválido ou inativo")
        if link["expiraEm"] and link["expiraEm"] < datetime.now().strftime("%Y-%m-%d"):
            conn.close()
            raise HTTPException(status_code=403, detail="Link expirado")
        if link["limiteUsos"] > 0 and link["usos"] >= link["limiteUsos"]:
            conn.close()
            raise HTTPException(status_code=403, detail="Limite atingido")
        conn.execute("UPDATE links_formulario SET usos=usos+1 WHERE token=?", (body.token,))

    nome = body.dados.get("nome", "")
    cur = conn.execute(
        "INSERT INTO formularios_estrategia (token,nome,dados,status) VALUES (?,?,?,'novo')",
        (body.token, nome, json.dumps(body.dados)),
    )
    conn.execute(
        "INSERT INTO notificacoes (tipo,mensagem,data,lida) VALUES ('alerta',?,date('now'),0)",
        (f"Novo formulário recebido de {nome or 'visitante'}",),
    )
    conn.commit()
    conn.close()
    return {"id": cur.lastrowid, "ok": True}


class StatusBody(BaseModel):
    status: str


@app.put("/api/formularios/{form_id}/status")
def atualizar_status_formulario(form_id: int, body: StatusBody):
    conn = get_db()
    conn.execute("UPDATE formularios_estrategia SET status=? WHERE id=?", (body.status, form_id))
    conn.commit()
    conn.close()
    return {"ok": True}


@app.delete("/api/formularios/{form_id}")
def deletar_formulario(form_id: int):
    conn = get_db()
    conn.execute("DELETE FROM formularios_estrategia WHERE id = ?", (form_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


# ── Entry point ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=3001, reload=True)
