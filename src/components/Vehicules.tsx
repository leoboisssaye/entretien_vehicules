import { useEffect, useState } from 'react'
import { PLANS } from '../data/plans'
import {
  ajouterOperation,
  creerVehicule,
  modifierOperation,
  modifierVehicule,
  supprimerOperation,
  supprimerVehicule,
  useOperations,
  useOperationsParVehicule,
  useVehicules,
} from '../data/store'
import { ecrireDate } from '../lib/echeances'
import type { Vehicule } from '../types'
import { FicheVehicule } from './FicheVehicule'
import { FormulaireVehicule } from './FormulaireVehicule'
import { ListeVehicules } from './ListeVehicules'

// Navigation par l'ancre de l'URL : #/  ·  #/ajouter  ·  #/vehicule/{id}  ·  #/vehicule/{id}/modifier
// (fonctionne sur GitHub Pages et avec le bouton « retour » du téléphone).
function useRoute(): [string[], (chemin: string) => void] {
  const lire = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [route, setRoute] = useState(lire)
  useEffect(() => {
    const ecouter = () => setRoute(lire())
    window.addEventListener('hashchange', ecouter)
    return () => window.removeEventListener('hashchange', ecouter)
  }, [])
  return [route, (chemin) => (window.location.hash = chemin)]
}

/** Message d'erreur lisible pour les erreurs Firestore courantes. */
function messageErreur(e: unknown): string {
  const code = (e as { code?: string })?.code
  if (code === 'permission-denied') {
    return 'Accès refusé par Firebase. Vérifiez que les règles Firestore du fichier firestore.rules sont bien publiées.'
  }
  return e instanceof Error ? e.message : 'Une erreur est survenue.'
}

export function Vehicules({ uid }: { uid: string }) {
  const [route, aller] = useRoute()
  const { donnees: vehicules, chargement, erreur: erreurChargement } = useVehicules(uid)
  const operationsParVehicule = useOperationsParVehicule(uid, vehicules.map((v) => v.id))
  const [erreur, setErreur] = useState<string | null>(null)
  // Date du jour figée à l'ouverture de l'écran.
  const [aujourdHui] = useState(() => new Date())

  async function executer(action: () => Promise<unknown>) {
    setErreur(null)
    try {
      await action()
    } catch (e) {
      setErreur(messageErreur(e))
    }
  }

  const bandeauErreur = (erreur || erreurChargement) && (
    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
      {erreur ?? messageErreur({ code: erreurChargement?.includes('permission') ? 'permission-denied' : undefined, message: erreurChargement })}
    </p>
  )

  if (chargement) return <p className="text-center text-slate-500">Chargement…</p>

  if (route[0] === 'ajouter') {
    return (
      <>
        {bandeauErreur}
        <FormulaireVehicule
          onAnnuler={() => aller('/')}
          onValider={(vehicule, planId) => {
            const plan = PLANS.find((p) => p.id === planId)
            const { id, ecriture } = creerVehicule(uid, vehicule, plan?.operations ?? [])
            aller(`/vehicule/${id}`)
            executer(() => ecriture)
          }}
        />
      </>
    )
  }

  if (route[0] === 'vehicule' && route[1]) {
    const vehicule = vehicules.find((v) => v.id === route[1])
    if (!vehicule) {
      return (
        <p className="text-center text-slate-500">
          Véhicule introuvable.{' '}
          <button onClick={() => aller('/')} className="font-medium text-[#1e3a5f] underline">
            Retour à la liste
          </button>
        </p>
      )
    }
    if (route[2] === 'modifier') {
      return (
        <>
          {bandeauErreur}
          <FormulaireVehicule
            initial={vehicule}
            onAnnuler={() => aller(`/vehicule/${vehicule.id}`)}
            onValider={(champs) => {
              aller(`/vehicule/${vehicule.id}`)
              executer(() => modifierVehicule(uid, vehicule.id, champs))
            }}
          />
        </>
      )
    }
    return (
      <>
        {bandeauErreur}
        <FicheConnectee uid={uid} vehicule={vehicule} aujourdHui={aujourdHui} aller={aller} executer={executer} />
      </>
    )
  }

  return (
    <>
      {bandeauErreur}
      <ListeVehicules
        vehicules={vehicules}
        operationsParVehicule={operationsParVehicule}
        aujourdHui={aujourdHui}
        onOuvrir={(id) => aller(`/vehicule/${id}`)}
        onAjouter={() => aller('/ajouter')}
      />
    </>
  )
}

function FicheConnectee(props: {
  uid: string
  vehicule: Vehicule
  aujourdHui: Date
  aller: (chemin: string) => void
  executer: (action: () => Promise<unknown>) => Promise<void>
}) {
  const { uid, vehicule, aller, executer } = props
  const { donnees: operations } = useOperations(uid, vehicule.id)

  return (
    <FicheVehicule
      vehicule={vehicule}
      operations={operations}
      aujourdHui={props.aujourdHui}
      onRetour={() => aller('/')}
      onModifier={() => aller(`/vehicule/${vehicule.id}/modifier`)}
      onSupprimer={() => {
        aller('/')
        executer(() => supprimerVehicule(uid, vehicule.id))
      }}
      onMajKm={(km) => executer(() => modifierVehicule(uid, vehicule.id, { kmActuel: km, dateReleveKm: ecrireDate(new Date()) }))}
      onIntervention={(operationId, km, date) =>
        executer(() =>
          Promise.all([
            modifierOperation(uid, vehicule.id, operationId, { derniereKm: km, derniereDate: date }),
            // Une intervention à un kilométrage plus élevé met aussi à jour le compteur du véhicule.
            km !== undefined && km > vehicule.kmActuel
              ? modifierVehicule(uid, vehicule.id, { kmActuel: km, dateReleveKm: date })
              : Promise.resolve(),
          ]),
        )
      }
      onAjouterOperation={(op) => executer(() => ajouterOperation(uid, vehicule.id, op))}
      onSupprimerOperation={(id) => executer(() => supprimerOperation(uid, vehicule.id, id))}
    />
  )
}
