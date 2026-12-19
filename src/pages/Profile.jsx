
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut, onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { UserRound, Mail, LogOut } from 'lucide-react'
import { auth, db } from '../firebase'

function Profile() {
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate('/login')
        return
      }

      try {
        const userRef = doc(db, 'users', user.uid)
        const userSnap = await getDoc(userRef)

        if (userSnap.exists()) {
          setUserData(userSnap.data())
        } else {
          setUserData({
            name: user.displayName || 'Utilisateur',
            email: user.email
          })
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [navigate])

  const handleLogout = async () => {
    await signOut(auth)
    navigate('/login')
  }

  if (loading) {
    return <p className="text-center mt-10">Chargement...</p>
  }

  return (
    <div className="min-h-screen bg-[#ece8ee] flex justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8">

        <div className="flex justify-center mb-5">
          <div className="h-20 w-20 rounded-full bg-[#7a498c] text-white flex items-center justify-center">
            <UserRound size={40} />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-[#7a498c]">
          Mon profil
        </h1>

        <div className="mt-8 space-y-5">

          <div className="flex items-center gap-3 border rounded-xl p-4">
            <UserRound className="text-[#7a498c]" />
            <div>
              <p className="text-sm text-gray-500">Nom complet</p>
              <p className="font-semibold">{userData?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border rounded-xl p-4">
            <Mail className="text-[#7a498c]" />
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-semibold">{userData?.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#7a498c] py-3 font-bold text-white hover:bg-[#684078]"
          >
            <LogOut size={20} />
            Déconnexion
          </button>

        </div>
      </div>
    </div>
  )
}

export default Profile
