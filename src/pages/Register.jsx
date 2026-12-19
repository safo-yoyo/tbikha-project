
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, Mail, Lock , Eye, EyeOff } from 'lucide-react'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas !')
      return
    }

    try {
      setLoading(true)

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      await updateProfile(result.user, {
        displayName: name
      })

      await setDoc(doc(db, 'users', result.user.uid), {
        name: name,
        email: email,
        createdAt: new Date()
      })

      navigate('/')

    } catch (error) {
      console.error(error)

      if (error.code === 'auth/email-already-in-use') {
        setError('Cet email est déjà utilisé.')
      } else if (error.code === 'auth/weak-password') {
        setError('Le mot de passe doit contenir au moins 6 caractères.')
      } else if (error.code === 'auth/invalid-email') {
        setError('Adresse email invalide.')
      } else {
        setError('Une erreur est survenue. Vérifiez votre connexion et réessayez.')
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
          Join Tbikha
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          Créez votre compte
        </p>

        <form onSubmit={handleRegister} className="space-y-4">

          <div>
            <label className="block mb-2 font-semibold text-[#7a498c]">
              Nom complet
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <UserRound className="text-[#9984a1]" size={20} />
              <input
                type="text"
                placeholder="Votre nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 outline-none"
                required
              />
            </div>
          </div>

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
                placeholder="Créer un mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 outline-none"
                minLength={6}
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

          <div>
            <label className="block mb-2 font-semibold text-[#7a498c]">
              Confirmer le mot de passe
            </label>
            <div className="flex items-center border rounded-xl px-3">
              <Lock className="text-[#9984a1]" size={20} />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirmer votre mot de passe"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-3 outline-none"
                required
              />
               <button
  type="button"
  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  className="text-[#9984a1]"
>
  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>

        </form>

        <p className="text-center text-gray-500 mt-6">
          Vous avez déjà un compte ?
          <Link
            to="/login"
            className="ml-1 font-bold text-[#7a498c] hover:underline"
          >
            Se connecter
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Register
