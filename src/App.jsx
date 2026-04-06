import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Clientes from './pages/Clientes'
import ClienteDetalhe from './pages/ClienteDetalhe'
import Ofertas from './pages/Ofertas'
import Notificacoes from './pages/Notificacoes'
import EstrategiaWizard from './pages/EstrategiaWizard'
import Formularios from './pages/Formularios'
import FormPublico from './pages/FormPublico'

export default function App() {
  return (
    <Routes>
      {/* Rota pública — sem sidebar */}
      <Route path="/f/:token" element={<FormPublico />} />

      {/* Painel admin */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="clientes/:id" element={<ClienteDetalhe />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route path="notificacoes" element={<Notificacoes />} />
        <Route path="estrategia" element={<EstrategiaWizard />} />
        <Route path="formularios" element={<Formularios />} />
      </Route>
    </Routes>
  )
}
