// Plans d'entretien proposés à la création d'un véhicule.
// Source de référence : docs/plans-entretien-vehicules.md — garder les deux cohérents.

import type { Operation, TypeVehicule, Vehicule } from '../types'

export type OperationModele = Omit<Operation, 'id' | 'derniereKm' | 'derniereDate'>

export interface PlanEntretien {
  id: string
  nom: string
  vehicule: Pick<Vehicule, 'type' | 'marque' | 'modele'> & { motorisation?: string }
  operations: OperationModele[]
}

export const PLANS: PlanEntretien[] = [
  {
    id: 'golf4-asz',
    nom: 'VW Golf 4 — 1.9 TDI 130 (moteur ASZ)',
    vehicule: { type: 'voiture', marque: 'Volkswagen', modele: 'Golf 4', motorisation: '1.9 TDI 130 (ASZ)' },
    operations: [
      {
        libelle: 'Kit distribution + pompe à eau',
        intervalleKm: 90_000,
        source: 'Table d’intervalles Gates (ASZ jusqu’en 2003)',
        note: 'Les 120 000 / 180 000 km parfois annoncés pour « la Golf 4 TDI » ne valent pas pour l’ASZ de 2002.',
      },
      {
        libelle: 'Vidange + filtre à huile',
        intervalleKm: 15_000,
        intervalleMois: 12,
        aConfirmer: true,
        note: 'Huile norme VW 505.01 obligatoire (injecteurs-pompes). À confirmer selon le carnet : entretien fixe ou LongLife.',
      },
      { libelle: 'Liquide de frein', intervalleMois: 24 },
      { libelle: 'Contrôle technique', intervalleMois: 24 },
    ],
  },
  {
    id: 'kove-800x-pro',
    nom: 'KOVE 800X Pro',
    vehicule: { type: 'moto', marque: 'KOVE', modele: '800X Pro' },
    operations: [
      {
        libelle: 'Révision de rodage',
        premierKm: 1_000,
        aConfirmer: true,
        source: 'Récapitulatif maintenanceschedule.com + plan d’un importateur grec',
      },
      {
        libelle: 'Révision (vidange + filtre + contrôles)',
        intervalleKm: 5_000,
        intervalleMois: 12,
        premierKm: 5_000,
        premierMois: 12,
        aConfirmer: true,
        source: 'Récapitulatif maintenanceschedule.com + plan d’un importateur grec',
        note: 'La première échéance atteinte (km ou date). À confirmer avec le manuel français.',
      },
      {
        libelle: 'Jeu aux soupapes',
        intervalleKm: 20_000,
        premierKm: 20_000,
        aConfirmer: true,
        source: 'Plan d’un importateur grec (palier 20 000 km)',
      },
      {
        libelle: 'Chaîne : nettoyage, graissage, tension',
        note: 'À faire régulièrement, pas d’intervalle fixe.',
      },
      {
        libelle: 'Contrôle technique',
        premierMois: 60,
        intervalleMois: 36,
        source: 'ecologie.gouv.fr, service-public.fr',
        note: '1er contrôle dans les 6 mois avant le 5e anniversaire de la 1re immatriculation, puis tous les 3 ans.',
      },
    ],
  },
]

export function plansPourType(type: TypeVehicule): PlanEntretien[] {
  return PLANS.filter((p) => p.vehicule.type === type)
}
