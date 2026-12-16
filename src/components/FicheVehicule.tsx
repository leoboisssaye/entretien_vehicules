import { useState, type FormEvent } from 'react'
import type { OperationModele } from '../data/plans'
import { calculerOperation, comparerSituations, ecrireDate, lireDate } from '../lib/echeances'
import type { Operation, Vehicule } from '../types'
import { classeBoutonPrincipal, classeBoutonSecondaire, classeSaisie, formaterDate, formaterKm, lireNombre } from '../lib/format'
import { BadgeSituation, Carte, Champ } from './ui'

interface Props {
  vehicule: Vehicule
  operations: Operation[]
  aujourdHui: Date
  onRetour: () => void
  onModifier: () => void
  onSupprimer: () => void
  onMajKm: (km: number) => void
  onIntervention: (operationId: string, km: number | undefined, date: string) => void
  onAjouterOperation: (op: OperationModele) => void
  onSupprimerOperation: (operationId: string) => void
}

export function FicheVehicule(props: Props) {
  const { vehicule: v, operations, aujourdHui } = props
  const [ajoutOuvert, setAjoutOuvert] = useState(false)

  const calculees = operations
    .map((op) => ({ op, ...calculerOperation(op, v, aujourdHui) }))
    .sort((a, b) => comparerSituations(a.situation, b.situation) || a.op.libelle.localeCompare(b.op.libelle))

  return (
    <div className="space-y-4">
      <button onClick={props.onRetour} className="text-sm font-medium text-[#1e3a5f] hover:underline">
        ← Mes véhicules
      </button>

      <Carte>
        <div className="flex items-start gap-3">
          <span className="text-3xl" aria-hidden>
            {v.type === 'moto' ? '🏍️' : '🚗'}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold">{v.nom}</h2>
            <p className="text-sm text-slate-500">
              {[v.marque, v.modele, v.motorisation, v.annee].filter(Boolean).join(' · ')}
            </p>
            {v.immatriculation && (
              <p className="mt-1 inline-block rounded border border-slate-300 px-1.5 font-mono text-sm">{v.immatriculation}</p>
            )}
            {v.dateMiseEnCirculation && (
              <p className="mt-1 text-sm text-slate-500">
                1re mise en circulation : {formaterDate(lireDate(v.dateMiseEnCirculation))}
              </p>
            )}
          </div>
        </div>
        <ReleveKm vehicule={v} onMajKm={props.onMajKm} />
        <div className="mt-3 flex gap-4 text-sm">
          <button onClick={props.onModifier} className="font-medium text-[#1e3a5f] hover:underline">
            Modifier
          </button>
          <button
            onClick={() => {
              if (confirm(`Supprimer « ${v.nom} » et tout son suivi d’entretien ? Cette action est définitive.`)) {
                props.onSupprimer()
              }
            }}
            className="font-medium text-red-700 hover:underline"
          >
            Supprimer
          </button>
        </div>
      </Carte>

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Entretien</h3>
        {!ajoutOuvert && (
          <button onClick={() => setAjoutOuvert(true)} className="text-sm font-medium text-[#1e3a5f] hover:underline">
            + Ajouter une opération
          </button>
        )}
      </div>

      {ajoutOuvert && (
        <FormulaireOperation
          onValider={(op) => {
            props.onAjouterOperation(op)
            setAjoutOuvert(false)
          }}
          onAnnuler={() => setAjoutOuvert(false)}
        />
      )}

      {calculees.length === 0 && !ajoutOuvert && (
        <p className="rounded-xl bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
          Aucune opération d’entretien. Ajoutez-en une pour suivre ses échéances.
        </p>
      )}

      {calculees.map(({ op, situation, echeance }) => (
        <LigneOperation
          key={op.id}
          operation={op}
          vehicule={v}
          situation={situation}
          echeanceKm={echeance?.km}
          echeanceDate={echeance?.date}
          aujourdHui={aujourdHui}
          onIntervention={(km, date) => props.onIntervention(op.id, km, date)}
          onSupprimer={() => {
            if (confirm(`Supprimer l’opération « ${op.libelle} » ?`)) props.onSupprimerOperation(op.id)
          }}
        />
      ))}
    </div>
  )
}

function ReleveKm({ vehicule, onMajKm }: { vehicule: Vehicule; onMajKm: (km: number) => void }) {
  const [saisie, setSaisie] = useState('')
  const km = lireNombre(saisie)
  const plusBas = km !== undefined && km < vehicule.kmActuel

  function valider(e: FormEvent) {
    e.preventDefault()
    if (km === undefined) return
    if (plusBas && !confirm('Ce kilométrage est inférieur au précédent. Le corriger quand même ?')) return
    onMajKm(km)
    setSaisie('')
  }

  return (
    <form onSubmit={valider} className="mt-4 rounded-lg bg-slate-50 p-3">
      <p className="text-sm text-slate-600">
        Kilométrage : <strong className="text-lg text-slate-900">{formaterKm(vehicule.kmActuel)}</strong>
        {vehicule.dateReleveKm && <span> (relevé le {formaterDate(lireDate(vehicule.dateReleveKm))})</span>}
      </p>
      <div className="mt-2 flex gap-2">
        <input
          inputMode="numeric"
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          placeholder="Nouveau km"
          aria-label="Nouveau kilométrage"
          className={classeSaisie}
        />
        <button type="submit" disabled={km === undefined} className={`${classeBoutonPrincipal} shrink-0 whitespace-nowrap`}>
          Mettre à jour
        </button>
      </div>
    </form>
  )
}

interface PropsLigne {
  operation: Operation
  vehicule: Vehicule
  situation: ReturnType<typeof calculerOperation>['situation']
  echeanceKm?: number
  echeanceDate?: Date
  aujourdHui: Date
  onIntervention: (km: number | undefined, date: string) => void
  onSupprimer: () => void
}

function LigneOperation({ operation: op, vehicule, situation, echeanceKm, echeanceDate, aujourdHui, onIntervention, onSupprimer }: PropsLigne) {
  const [saisieOuverte, setSaisieOuverte] = useState(false)

  const intervalle = [
    op.intervalleKm !== undefined && `tous les ${formaterKm(op.intervalleKm)}`,
    op.intervalleMois !== undefined && (op.intervalleMois === 12 ? 'tous les ans' : `tous les ${formaterMois(op.intervalleMois)}`),
  ]
    .filter(Boolean)
    .join(' ou ')
  // La 1re échéance n'est affichée que si elle diffère de l'intervalle habituel.
  const premiereDiffere = op.premierKm !== op.intervalleKm || op.premierMois !== op.intervalleMois
  const premiere = [
    premiereDiffere && op.premierKm !== undefined && formaterKm(op.premierKm),
    premiereDiffere && op.premierMois !== undefined && `${formaterMois(op.premierMois)} après la mise en circulation`,
  ]
    .filter(Boolean)
    .join(' ou ')

  return (
    <Carte className={situation === 'depasse' ? 'ring-1 ring-red-300' : ''}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="font-medium">{op.libelle}</h4>
          <p className="text-sm text-slate-500">
            {intervalle
              ? intervalle.charAt(0).toUpperCase() + intervalle.slice(1)
              : premiere
                ? `Une seule fois, à ${premiere}`
                : 'Sans intervalle fixe'}
            {intervalle && premiere && <span> · 1re fois : {premiere}</span>}
          </p>
          {op.aConfirmer && (
            <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 text-xs font-medium text-amber-800">
              Intervalle à confirmer
            </span>
          )}
        </div>
        <BadgeSituation situation={situation} />
      </div>

      {(echeanceKm !== undefined || echeanceDate) && situation !== 'terminee' && (
        <p className="mt-2 text-sm">
          <span className="text-slate-500">Prochaine échéance : </span>
          {[
            echeanceKm !== undefined && `${formaterKm(echeanceKm)} (${resteKm(echeanceKm - vehicule.kmActuel)})`,
            echeanceDate && `${formaterDate(echeanceDate)} (${resteJours(echeanceDate, aujourdHui)})`,
          ]
            .filter(Boolean)
            .join(' ou ')}
        </p>
      )}

      {situation === 'a_renseigner' && (
        <p className="mt-2 text-sm text-slate-600">Renseignez la dernière intervention pour calculer la prochaine échéance.</p>
      )}

      {(op.derniereKm !== undefined || op.derniereDate) && (
        <p className="mt-1 text-sm text-slate-500">
          Dernière fois :{' '}
          {[op.derniereKm !== undefined && formaterKm(op.derniereKm), op.derniereDate && `le ${formaterDate(lireDate(op.derniereDate))}`]
            .filter(Boolean)
            .join(', ')}
        </p>
      )}

      {(op.note || op.source) && (
        <details className="mt-2 text-sm text-slate-500">
          <summary className="cursor-pointer select-none">Détails</summary>
          {op.note && <p className="mt-1">{op.note}</p>}
          {op.source && <p className="mt-1 italic">Source : {op.source}</p>}
        </details>
      )}

      {saisieOuverte ? (
        <SaisieIntervention
          kmParDefaut={vehicule.kmActuel}
          aujourdHui={aujourdHui}
          onValider={(km, date) => {
            onIntervention(km, date)
            setSaisieOuverte(false)
          }}
          onAnnuler={() => setSaisieOuverte(false)}
        />
      ) : (
        <div className="mt-3 flex items-center gap-4 text-sm">
          <button onClick={() => setSaisieOuverte(true)} className="font-medium text-[#1e3a5f] hover:underline">
            ✓ Enregistrer une intervention
          </button>
          <button onClick={onSupprimer} className="ml-auto text-slate-400 hover:text-red-700">
            Supprimer
          </button>
        </div>
      )}
    </Carte>
  )
}

function SaisieIntervention(props: {
  kmParDefaut: number
  aujourdHui: Date
  onValider: (km: number | undefined, date: string) => void
  onAnnuler: () => void
}) {
  const [km, setKm] = useState(props.kmParDefaut.toString())
  const [date, setDate] = useState(ecrireDate(props.aujourdHui))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        props.onValider(lireNombre(km), date)
      }}
      className="mt-3 space-y-3 rounded-lg bg-slate-50 p-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <Champ label="Kilométrage">
          <input inputMode="numeric" value={km} onChange={(e) => setKm(e.target.value)} className={classeSaisie} />
        </Champ>
        <Champ label="Date">
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={classeSaisie} />
        </Champ>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={props.onAnnuler} className={classeBoutonSecondaire}>
          Annuler
        </button>
        <button type="submit" className={classeBoutonPrincipal}>
          Enregistrer
        </button>
      </div>
    </form>
  )
}

function FormulaireOperation({ onValider, onAnnuler }: { onValider: (op: OperationModele) => void; onAnnuler: () => void }) {
  const [libelle, setLibelle] = useState('')
  const [km, setKm] = useState('')
  const [mois, setMois] = useState('')

  return (
    <Carte>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onValider({ libelle: libelle.trim(), intervalleKm: lireNombre(km), intervalleMois: lireNombre(mois) })
        }}
        className="space-y-3"
      >
        <Champ label="Opération *">
          <input required value={libelle} onChange={(e) => setLibelle(e.target.value)} className={classeSaisie} placeholder="Remplacement filtre à air" />
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Tous les … km">
            <input inputMode="numeric" value={km} onChange={(e) => setKm(e.target.value)} className={classeSaisie} />
          </Champ>
          <Champ label="Tous les … mois">
            <input inputMode="numeric" value={mois} onChange={(e) => setMois(e.target.value)} className={classeSaisie} />
          </Champ>
        </div>
        <p className="text-xs text-slate-500">Laissez les deux vides pour une opération sans intervalle fixe.</p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onAnnuler} className={classeBoutonSecondaire}>
            Annuler
          </button>
          <button type="submit" className={classeBoutonPrincipal}>
            Ajouter
          </button>
        </div>
      </form>
    </Carte>
  )
}

function formaterMois(mois: number): string {
  if (mois % 12 === 0) {
    const ans = mois / 12
    return ans === 1 ? '1 an' : `${ans} ans`
  }
  return `${mois} mois`
}

function resteKm(reste: number): string {
  return reste >= 0 ? `dans ${formaterKm(reste)}` : `dépassé de ${formaterKm(-reste)}`
}

function resteJours(date: Date, aujourdHui: Date): string {
  const jours = Math.round((date.getTime() - aujourdHui.getTime()) / 86_400_000)
  if (jours === 0) return 'aujourd’hui'
  const abs = Math.abs(jours)
  const duree = abs >= 60 ? `${Math.round(abs / 30.4)} mois` : `${abs} jour${abs > 1 ? 's' : ''}`
  return jours > 0 ? `dans ${duree}` : `dépassé de ${duree}`
}
