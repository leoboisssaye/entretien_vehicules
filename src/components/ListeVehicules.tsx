import { calculerOperation, situationLaPlusUrgente, type Situation } from '../lib/echeances'
import type { Operation, Vehicule } from '../types'
import { classeBoutonPrincipal, formaterKm } from '../lib/format'
import { BadgeSituation } from './ui'

interface Props {
  vehicules: Vehicule[]
  operationsParVehicule: Record<string, Operation[]>
  aujourdHui: Date
  onOuvrir: (id: string) => void
  onAjouter: () => void
}

export function ListeVehicules({ vehicules, operationsParVehicule, aujourdHui, onOuvrir, onAjouter }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Mes véhicules</h2>
        <button onClick={onAjouter} className={classeBoutonPrincipal}>
          + Ajouter
        </button>
      </div>

      {vehicules.length === 0 && (
        <p className="rounded-xl bg-white p-6 text-center text-slate-500 shadow-sm">
          Aucun véhicule pour l’instant. Ajoutez votre premier véhicule pour suivre ses entretiens.
        </p>
      )}

      {vehicules.map((v) => {
        const ops = operationsParVehicule[v.id] ?? []
        const situations: Situation[] = ops.map((op) => calculerOperation(op, v, aujourdHui).situation)
        const urgente = situationLaPlusUrgente(situations)
        const nbDepasse = situations.filter((s) => s === 'depasse').length
        const nbBientot = situations.filter((s) => s === 'bientot').length
        return (
          <button
            key={v.id}
            onClick={() => onOuvrir(v.id)}
            className="flex w-full items-center gap-3 rounded-xl bg-white p-4 text-left shadow-sm hover:bg-slate-50"
          >
            <span className="text-2xl" aria-hidden>
              {v.type === 'moto' ? '🏍️' : '🚗'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{v.nom}</span>
              <span className="block truncate text-sm text-slate-500">
                {[v.marque, v.modele, v.immatriculation].filter(Boolean).join(' · ')}
              </span>
              <span className="block text-sm text-slate-500">
                {formaterKm(v.kmActuel)}
                {nbDepasse > 0 && <span className="text-red-700"> · {nbDepasse} dépassé{nbDepasse > 1 && 's'}</span>}
                {nbBientot > 0 && <span className="text-amber-700"> · {nbBientot} bientôt</span>}
              </span>
            </span>
            {urgente && <BadgeSituation situation={urgente} />}
          </button>
        )
      })}
    </div>
  )
}
