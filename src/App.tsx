import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { auth, googleProvider } from './firebase'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setChargement(false)
    })
  }, [])

  async function connexion() {
    setErreur(null)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Connexion impossible')
    }
  }

  if (chargement) {
    return <p className="p-6 text-center text-slate-500">Chargement…</p>
  }

  return (
    <div className="mx-auto min-h-screen max-w-xl p-4 text-slate-800">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#1e3a5f]">Entretien véhicules</h1>
        {user && (
          <button
            onClick={() => signOut(auth)}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200"
          >
            Se déconnecter
          </button>
        )}
      </header>

      {user ? (
        <main className="space-y-4">
          <p className="text-sm text-slate-500">Connecté : {user.email}</p>
          <section className="rounded-xl bg-white p-4 shadow-sm">
            <h2 className="mb-2 font-semibold">Mes véhicules</h2>
            <p className="text-sm text-slate-500">Bientôt : la liste des véhicules et leurs prochaines échéances.</p>
          </section>
        </main>
      ) : (
        <main className="mt-16 text-center">
          <p className="mb-6 text-slate-600">
            Suivez les entretiens et travaux effectués ou à faire sur vos véhicules.
          </p>
          <button
            onClick={connexion}
            className="rounded-xl bg-[#1e3a5f] px-5 py-3 font-medium text-white shadow hover:bg-[#2a4d7a]"
          >
            Se connecter avec Google
          </button>
          {erreur && <p className="mt-4 text-sm text-red-600">{erreur}</p>}
        </main>
      )}
    </div>
  )
}

export default App
