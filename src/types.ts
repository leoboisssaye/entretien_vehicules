// Modèle de données stocké dans Firestore :
//   utilisateurs/{uid}/vehicules/{vehiculeId}
//   utilisateurs/{uid}/vehicules/{vehiculeId}/operations/{operationId}
// Les dates sont stockées au format « AAAA-MM-JJ » (celui des champs date HTML).

export type TypeVehicule = 'voiture' | 'moto'

export interface Vehicule {
  id: string
  nom: string
  type: TypeVehicule
  marque: string
  modele: string
  motorisation?: string
  annee?: number
  immatriculation?: string
  /** Date de 1re mise en circulation (AAAA-MM-JJ). Sert de point de départ aux échéances « depuis neuf ». */
  dateMiseEnCirculation?: string
  kmActuel: number
  /** Date du dernier relevé de kilométrage (AAAA-MM-JJ). */
  dateReleveKm?: string
}

export interface Operation {
  id: string
  libelle: string
  /** Intervalle récurrent en km. */
  intervalleKm?: number
  /** Intervalle récurrent en mois. */
  intervalleMois?: number
  /** Première échéance en km depuis neuf, si elle diffère de l'intervalle (ex. rodage à 1 000 km). */
  premierKm?: number
  /** Première échéance en mois depuis la mise en circulation (ex. 1er contrôle technique moto à 5 ans). */
  premierMois?: number
  /** Intervalle non confirmé par le carnet ou le manuel du propriétaire. */
  aConfirmer?: boolean
  source?: string
  note?: string
  /** Dernière fois que l'opération a été faite. */
  derniereKm?: number
  derniereDate?: string
}
