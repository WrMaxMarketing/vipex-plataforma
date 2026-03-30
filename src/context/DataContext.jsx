import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const DataContext = createContext()

export function DataProvider({ children }) {
  const [clientes, setClientes] = useState([])
  const [ofertas, setOfertas] = useState([])
  const [notificacoes, setNotificacoes] = useState([])
  const [programasFidelidade, setProgramasFidelidade] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchClientes = useCallback(async () => {
    const res = await fetch('/api/clientes')
    setClientes(await res.json())
  }, [])

  const fetchOfertas = useCallback(async () => {
    const res = await fetch('/api/ofertas')
    setOfertas(await res.json())
  }, [])

  const fetchNotificacoes = useCallback(async () => {
    const res = await fetch('/api/notificacoes')
    setNotificacoes(await res.json())
  }, [])

  const fetchProgramas = useCallback(async () => {
    const res = await fetch('/api/programas-fidelidade')
    setProgramasFidelidade(await res.json())
  }, [])

  useEffect(() => {
    Promise.all([fetchClientes(), fetchOfertas(), fetchNotificacoes(), fetchProgramas()])
      .finally(() => setLoading(false))
  }, [fetchClientes, fetchOfertas, fetchNotificacoes, fetchProgramas])

  // Client CRUD
  const criarCliente = async (data) => {
    const res = await fetch('/api/clientes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const cliente = await res.json()
    await fetchClientes()
    return cliente
  }

  const atualizarCliente = async (id, data) => {
    const res = await fetch(`/api/clientes/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const cliente = await res.json()
    await fetchClientes()
    return cliente
  }

  const deletarCliente = async (id) => {
    await fetch(`/api/clientes/${id}`, { method: 'DELETE' })
    await fetchClientes()
  }

  // Interações
  const criarInteracao = async (clienteId, data) => {
    const res = await fetch(`/api/clientes/${clienteId}/interacoes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    return res.json()
  }

  const atualizarInteracao = async (id, data) => {
    const res = await fetch(`/api/interacoes/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    return res.json()
  }

  // Notificações
  const marcarNotifLida = async (id) => {
    await fetch(`/api/notificacoes/${id}/lida`, { method: 'PUT' })
    await fetchNotificacoes()
  }

  const marcarTodasLidas = async () => {
    await fetch('/api/notificacoes/marcar-todas-lidas', { method: 'PUT' })
    await fetchNotificacoes()
  }

  const removerNotificacao = async (id) => {
    await fetch(`/api/notificacoes/${id}`, { method: 'DELETE' })
    await fetchNotificacoes()
  }

  // Ofertas
  const criarOferta = async (data) => {
    const res = await fetch('/api/ofertas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const oferta = await res.json()
    await fetchOfertas()
    return oferta
  }

  // Disparos
  const enviarDisparo = async (data) => {
    const res = await fetch('/api/disparos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const disparo = await res.json()
    await fetchNotificacoes()
    return disparo
  }

  const value = {
    clientes, ofertas, notificacoes, programasFidelidade, loading,
    fetchClientes, fetchOfertas, fetchNotificacoes,
    criarCliente, atualizarCliente, deletarCliente,
    criarInteracao, atualizarInteracao,
    marcarNotifLida, marcarTodasLidas, removerNotificacao,
    criarOferta, enviarDisparo,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
