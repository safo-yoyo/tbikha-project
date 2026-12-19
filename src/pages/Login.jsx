
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, Mail, Lock ,Eye, EyeOff  } from 'lucide-react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    try {
      setLoading(true)

      await signInWithEmailAndPassword(auth, email, password)

      navigate('/')

    } catch (error) {
      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        setError('Email ou mot de passe incorrect.')
      } else {
        setError('Une erreur est survenue. Réessayez.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#ece8ee] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">

        <div className="flex justify-center mb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7a498c] text-white">
            <UserRound size={32} />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-center text-[#7a498c]">
          Welcome to Tbikha
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          Connectez-vous à votre compte
        </p>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="block mb-2 font-semibold text-[#7a498c]">
              Email
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <Mail className="text-[#9984a1]" size={20} />
              <input
                type="email"
                placeholder="Votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 font-semibold text-[#7a498c]">
              Mot de passe
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <Lock className="text-[#9984a1]" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 outline-none"
                required
              />
              <button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  className="text-[#9984a1]"
>
  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
</button>
            </div>
          </div>

          {error && (
            <p className="text-red-600 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#7a498c] py-3 font-bold text-white hover:bg-[#684078] transition disabled:opacity-50"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

        </form>

        <p className="text-center text-gray-500 mt-6">
          Vous n'avez pas de compte ?
          <Link to="/register" className="ml-1 font-bold text-[#7a498c]">
            S'inscrire
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Login
