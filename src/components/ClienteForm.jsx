import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Search, CreditCard, Award, User } from 'lucide-react';

const TIPOS_GRUPO = {
  'aereo nacional': 'Aéreos Nacionais',
  'aereo internacional': 'Aéreos Internacionais',
  pontos: 'Programas de Pontos',
  hotel: 'Hotéis',
};

const BANDEIRAS = ['Visa', 'Mastercard', 'Amex', 'Elo', 'Hipercard'];

const dadosIniciais = {
  nome: '',
  email: '',
  telefone: '',
  cpf: '',
  status: 'ativo',
  plano: 'Essencial',
  gastoMensal: '',
  programas: [],
  cartoes: [],
  observacoes: '',
};

export default function ClienteForm({ aberto, onFechar, cliente, programasFidelidade, onSalvar }) {
  const [dados, setDados] = useState(dadosIniciais);
  const [buscaPrograma, setBuscaPrograma] = useState('');

  useEffect(() => {
    if (cliente) {
      setDados({
        nome: cliente.nome || '',
        email: cliente.email || '',
        telefone: cliente.telefone || '',
        cpf: cliente.cpf || '',
        status: cliente.status || 'ativo',
        plano: cliente.plano || 'Essencial',
        gastoMensal: cliente.gastoMensal ?? '',
        programas: cliente.programas || [],
        cartoes: cliente.cartoes || [],
        observacoes: cliente.observacoes || '',
      });
    } else {
      setDados(dadosIniciais);
    }
  }, [cliente, aberto]);

  if (!aberto) return null;

  const handleChange = (campo, valor) => {
    setDados((prev) => ({ ...prev, [campo]: valor }));
  };

  // --- Programas de Fidelidade helpers ---
  const programaSelecionado = (programaId) =>
    dados.programas.find((p) => p.programaId === programaId);

  const togglePrograma = (programaId) => {
    setDados((prev) => {
      const existe = prev.programas.find((p) => p.programaId === programaId);
      if (existe) {
        return { ...prev, programas: prev.programas.filter((p) => p.programaId !== programaId) };
      }
      return {
        ...prev,
        programas: [...prev.programas, { programaId, pontos: 0, categoria: '', meta: 0 }],
      };
    });
  };

  const atualizarPrograma = (programaId, campo, valor) => {
    setDados((prev) => ({
      ...prev,
      programas: prev.programas.map((p) =>
        p.programaId === programaId ? { ...p, [campo]: valor } : p
      ),
    }));
  };

  // --- Cartões helpers ---
  const adicionarCartao = () => {
    setDados((prev) => ({
      ...prev,
      cartoes: [...prev.cartoes, { bandeira: 'Visa', banco: '', tipo: '', programa: '' }],
    }));
  };

  const removerCartao = (index) => {
    setDados((prev) => ({
      ...prev,
      cartoes: prev.cartoes.filter((_, i) => i !== index),
    }));
  };

  const atualizarCartao = (index, campo, valor) => {
    setDados((prev) => ({
      ...prev,
      cartoes: prev.cartoes.map((c, i) => (i === index ? { ...c, [campo]: valor } : c)),
    }));
  };

  // --- Agrupamento e filtragem de programas ---
  const programasFiltrados = (programasFidelidade || []).filter((p) =>
    p.nome.toLowerCase().includes(buscaPrograma.toLowerCase())
  );

  const programasAgrupados = Object.keys(TIPOS_GRUPO).reduce((acc, tipo) => {
    const lista = programasFiltrados.filter((p) => p.tipo === tipo);
    if (lista.length > 0) acc[tipo] = lista;
    return acc;
  }, {});

  const handleSubmit = (e) => {
    e.preventDefault();
    onSalvar({
      ...dados,
      gastoMensal: dados.gastoMensal === '' ? 0 : Number(dados.gastoMensal),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <User size={22} style={{ color: '#C9A84C' }} />
            {cliente ? 'Editar Cliente' : 'Novo Cliente'}
          </h2>
          <button onClick={onFechar} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* === Dados Pessoais === */}
          <section>
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <User size={18} />
              Dados Pessoais
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={dados.nome}
                  onChange={(e) => handleChange('nome', e.target.value)}
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="text"
                  className="input-field"
                  value={dados.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input
                  type="text"
                  className="input-field"
                  value={dados.telefone}
                  onChange={(e) => handleChange('telefone', e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                <input
                  type="text"
                  className="input-field"
                  value={dados.cpf}
                  onChange={(e) => handleChange('cpf', e.target.value)}
                  placeholder="000.000.000-00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  className="input-field"
                  value={dados.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plano</label>
                <select
                  className="input-field"
                  value={dados.plano}
                  onChange={(e) => handleChange('plano', e.target.value)}
                >
                  <option value="Essencial">Essencial</option>
                  <option value="Premium">Premium</option>
                  <option value="Concierge">Concierge</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gasto Mensal (R$)</label>
                <input
                  type="number"
                  className="input-field"
                  value={dados.gastoMensal}
                  onChange={(e) => handleChange('gastoMensal', e.target.value)}
                  placeholder="0,00"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </section>

          {/* === Programas de Fidelidade === */}
          <section>
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Award size={18} style={{ color: '#C9A84C' }} />
              Programas de Fidelidade
            </h3>

            {/* Busca */}
            <div className="relative mb-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="input-field pl-9"
                placeholder="Buscar programa..."
                value={buscaPrograma}
                onChange={(e) => setBuscaPrograma(e.target.value)}
              />
            </div>

            <div className="space-y-6">
              {Object.entries(programasAgrupados).map(([tipo, programas]) => (
                <div key={tipo}>
                  <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
                    {TIPOS_GRUPO[tipo]}
                  </h4>
                  <div className="space-y-3">
                    {programas.map((prog) => {
                      const selecionado = programaSelecionado(prog.id);
                      return (
                        <div
                          key={prog.id}
                          className={`border rounded-xl p-4 transition-colors ${
                            selecionado
                              ? 'border-[#C9A84C] bg-amber-50/50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!selecionado}
                              onChange={() => togglePrograma(prog.id)}
                              className="w-4 h-4 accent-[#C9A84C]"
                            />
                            <span className="font-medium text-gray-800">{prog.nome}</span>
                            {prog.pais && (
                              <span className="text-xs text-gray-500">({prog.pais})</span>
                            )}
                          </label>

                          {selecionado && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 ml-7">
                              <div>
                                <label className="block text-xs text-gray-500 mb-1">Pontos</label>
                                <input
                                  type="number"
                                  className="input-field"
                                  value={selecionado.pontos}
                                  onChange={(e) =>
                                    atualizarPrograma(prog.id, 'pontos', Number(e.target.value))
                                  }
                                  min="0"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500 mb-1">Categoria</label>
                                <select
                                  className="input-field"
                                  value={selecionado.categoria}
                                  onChange={(e) =>
                                    atualizarPrograma(prog.id, 'categoria', e.target.value)
                                  }
                                >
                                  <option value="">Selecione</option>
                                  {(prog.categorias || []).map((cat) => (
                                    <option key={cat} value={cat}>
                                      {cat}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500 mb-1">Meta</label>
                                <input
                                  type="number"
                                  className="input-field"
                                  value={selecionado.meta}
                                  onChange={(e) =>
                                    atualizarPrograma(prog.id, 'meta', Number(e.target.value))
                                  }
                                  min="0"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {Object.keys(programasAgrupados).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  Nenhum programa encontrado.
                </p>
              )}
            </div>
          </section>

          {/* === Cartões de Crédito === */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <CreditCard size={18} style={{ color: '#C9A84C' }} />
                Cartões de Crédito
              </h3>
              <button
                type="button"
                onClick={adicionarCartao}
                className="btn-outline flex items-center gap-1 text-sm"
              >
                <Plus size={16} />
                Adicionar
              </button>
            </div>

            {dados.cartoes.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                Nenhum cartão cadastrado.
              </p>
            )}

            <div className="space-y-3">
              {dados.cartoes.map((cartao, index) => (
                <div key={index} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-600">Cartão {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => removerCartao(index)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Bandeira</label>
                      <select
                        className="input-field"
                        value={cartao.bandeira}
                        onChange={(e) => atualizarCartao(index, 'bandeira', e.target.value)}
                      >
                        {BANDEIRAS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Banco</label>
                      <input
                        type="text"
                        className="input-field"
                        value={cartao.banco}
                        onChange={(e) => atualizarCartao(index, 'banco', e.target.value)}
                        placeholder="Nome do banco"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Tipo</label>
                      <input
                        type="text"
                        className="input-field"
                        value={cartao.tipo}
                        onChange={(e) => atualizarCartao(index, 'tipo', e.target.value)}
                        placeholder="Ex: Platinum, Black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Programa</label>
                      <input
                        type="text"
                        className="input-field"
                        value={cartao.programa}
                        onChange={(e) => atualizarCartao(index, 'programa', e.target.value)}
                        placeholder="Programa vinculado"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* === Observações === */}
          <section>
            <h3 className="font-semibold text-gray-800 mb-4">Observações</h3>
            <textarea
              className="input-field min-h-[100px] resize-y"
              value={dados.observacoes}
              onChange={(e) => handleChange('observacoes', e.target.value)}
              placeholder="Observações sobre o cliente..."
            />
          </section>

          {/* === Botões === */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={onFechar} className="btn-outline">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {cliente ? 'Salvar Alterações' : 'Cadastrar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
