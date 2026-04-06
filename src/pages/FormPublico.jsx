import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plane, AlertCircle, Loader2 } from 'lucide-react'
import EstrategiaWizard from './EstrategiaWizard'

export default function FormPublico() {
  const { token } = useParams()
  const [estado, setEstado] = useState('validando') // validando | valido | invalido
  const [info, setInfo] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    fetch(`/api/links/${token}/validar`)
      .then(r => r.json())
      .then(data => {
        if (data.valido) {
          setInfo(data)
          setEstado('valido')
        } else {
          setErro(data.error || 'Link inválido')
          setEstado('invalido')
        }
      })
      .catch(() => {
        setErro('Erro ao verificar link')
        setEstado('invalido')
      })
  }, [token])

  if (estado === 'validando') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-vipex-gold animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Verificando link...</p>
        </div>
      </div>
    )
  }

  if (estado === 'invalido') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Link inválido</h1>
          <p className="text-gray-500 text-sm">{erro}</p>
          <p className="text-gray-400 text-xs mt-3">Entre em contato com a VipEx para obter um novo link.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header público */}
      <header className="bg-vipex-dark px-6 py-4 flex items-center gap-3">
        <div className="w-9 h-9 bg-vipex-gold rounded-xl flex items-center justify-center">
          <Plane className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-none">VipEx</h1>
          <p className="text-gray-400 text-xs">Assessoria de Viagens</p>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <EstrategiaWizard token={token} modoPublico />
      </main>
    </div>
  )
}
