import { useState, type FormEvent } from 'react'
import { plansPourType } from '../data/plans'
import { ecrireDate } from '../lib/echeances'
import type { TypeVehicule, Vehicule } from '../types'
import { classeBoutonPrincipal, classeBoutonSecondaire, classeSaisie, lireNombre } from '../lib/format'
import { Carte, Champ } from './ui'

interface Props {
  /** Véhicule existant à modifier ; absent pour une création. */
  initial?: Vehicule
  enCours?: boolean
  onValider: (vehicule: Omit<Vehicule, 'id'>, planId?: string) => void
  onAnnuler: () => void
}

export function FormulaireVehicule({ initial, enCours, onValider, onAnnuler }: Props) {
  const creation = !initial
  const [type, setType] = useState<TypeVehicule>(initial?.type ?? 'voiture')
  const [planId, setPlanId] = useState('')
  const [nom, setNom] = useState(initial?.nom ?? '')
  const [marque, setMarque] = useState(initial?.marque ?? '')
  const [modele, setModele] = useState(initial?.modele ?? '')
  const [motorisation, setMotorisation] = useState(initial?.motorisation ?? '')
  const [annee, setAnnee] = useState(initial?.annee?.toString() ?? '')
  const [immatriculation, setImmatriculation] = useState(initial?.immatriculation ?? '')
  const [dateMec, setDateMec] = useState(initial?.dateMiseEnCirculation ?? '')
  const [km, setKm] = useState(initial?.kmActuel.toString() ?? '')

  const plans = plansPourType(type)

  function choisirPlan(id: string) {
    setPlanId(id)
    const plan = plans.find((p) => p.id === id)
    if (!plan) return
    // Pré-remplit l'identité du véhicule sans écraser ce qui a déjà été saisi.
    if (!marque) setMarque(plan.vehicule.marque)
    if (!modele) setModele(plan.vehicule.modele)
    if (!motorisation && plan.vehicule.motorisation) setMotorisation(plan.vehicule.motorisation)
    if (!nom) setNom(`${plan.vehicule.marque} ${plan.vehicule.modele}`)
  }

  function valider(e: FormEvent) {
    e.preventDefault()
    const kmActuel = lireNombre(km) ?? 0
    onValider(
      {
        nom: nom.trim(),
        type,
        marque: marque.trim(),
        modele: modele.trim(),
        motorisation: motorisation.trim() || undefined,
        annee: lireNombre(annee),
        immatriculation: immatriculation.trim().toUpperCase() || undefined,
        dateMiseEnCirculation: dateMec || undefined,
        kmActuel,
        dateReleveKm: initial && initial.kmActuel === kmActuel ? initial.dateReleveKm : ecrireDate(new Date()),
      },
      planId || undefined,
    )
  }

  return (
    <Carte>
      <h2 className="mb-4 text-lg font-semibold">{creation ? 'Ajouter un véhicule' : 'Modifier le véhicule'}</h2>
      <form onSubmit={valider} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(['voiture', 'moto'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t)
                setPlanId('')
              }}
              className={`rounded-lg border px-3 py-2 font-medium ${
                type === t ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white' : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              {t === 'voiture' ? '🚗 Voiture' : '🏍️ Moto'}
            </button>
          ))}
        </div>

        {creation && (
          <Champ label="Plan d’entretien">
            <select value={planId} onChange={(e) => choisirPlan(e.target.value)} className={classeSaisie}>
              <option value="">Aucun (je l’ajouterai moi-même)</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom}
                </option>
              ))}
            </select>
          </Champ>
        )}

        <Champ label="Nom affiché *">
          <input required value={nom} onChange={(e) => setNom(e.target.value)} className={classeSaisie} placeholder="Ma Golf" />
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Marque *">
            <input required value={marque} onChange={(e) => setMarque(e.target.value)} className={classeSaisie} />
          </Champ>
          <Champ label="Modèle *">
            <input required value={modele} onChange={(e) => setModele(e.target.value)} className={classeSaisie} />
          </Champ>
        </div>
        <Champ label="Motorisation">
          <input value={motorisation} onChange={(e) => setMotorisation(e.target.value)} className={classeSaisie} placeholder="1.9 TDI 130 (ASZ)" />
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Année">
            <input inputMode="numeric" value={annee} onChange={(e) => setAnnee(e.target.value)} className={classeSaisie} />
          </Champ>
          <Champ label="Immatriculation">
            <input value={immatriculation} onChange={(e) => setImmatriculation(e.target.value)} className={`${classeSaisie} uppercase`} placeholder="AB-123-CD" />
          </Champ>
        </div>
        <Champ label="Date de 1re mise en circulation">
          <input type="date" value={dateMec} onChange={(e) => setDateMec(e.target.value)} className={classeSaisie} />
        </Champ>
        <Champ label="Kilométrage actuel *">
          <input required inputMode="numeric" value={km} onChange={(e) => setKm(e.target.value)} className={classeSaisie} placeholder="0" />
        </Champ>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onAnnuler} className={classeBoutonSecondaire}>
            Annuler
          </button>
          <button type="submit" disabled={enCours} className={classeBoutonPrincipal}>
            {creation ? 'Ajouter' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Carte>
  )
}
