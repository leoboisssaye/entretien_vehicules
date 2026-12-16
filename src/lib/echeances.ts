// Calcul de la prochaine échéance d'une opération d'entretien.
// Règle : la première échéance atteinte (kilométrage ou date) déclenche l'opération.

export interface Intervalle {
  /** Intervalle en kilomètres, si l'opération dépend du kilométrage. */
  km?: number
  /** Intervalle en mois, si l'opération dépend du temps. */
  mois?: number
}

export interface DerniereIntervention {
  /** Kilométrage au moment de l'intervention. */
  km: number
  /** Date de l'intervention. */
  date: Date
}

export interface Echeance {
  km?: number
  date?: Date
}

export type Statut = 'a_jour' | 'bientot' | 'depasse'

/** Ajoute des mois à une date, en restant au dernier jour du mois si besoin (31 janv. + 1 mois = 28/29 févr.). */
export function ajouterMois(date: Date, mois: number): Date {
  const resultat = new Date(date.getFullYear(), date.getMonth() + mois, 1)
  const dernierJour = new Date(resultat.getFullYear(), resultat.getMonth() + 1, 0).getDate()
  resultat.setDate(Math.min(date.getDate(), dernierJour))
  return resultat
}

export function prochaineEcheance(derniere: DerniereIntervention, intervalle: Intervalle): Echeance {
  return {
    km: intervalle.km !== undefined ? derniere.km + intervalle.km : undefined,
    date: intervalle.mois !== undefined ? ajouterMois(derniere.date, intervalle.mois) : undefined,
  }
}

/**
 * Statut d'une échéance par rapport au kilométrage et à la date actuels.
 * « bientot » : moins de `margeKm` km ou moins de `margeJours` jours restants.
 */
export function statutEcheance(
  echeance: Echeance,
  kmActuel: number,
  aujourdHui: Date,
  margeKm = 1000,
  margeJours = 30,
): Statut {
  const kmRestants = echeance.km !== undefined ? echeance.km - kmActuel : Infinity
  const joursRestants =
    echeance.date !== undefined
      ? (echeance.date.getTime() - aujourdHui.getTime()) / 86_400_000
      : Infinity

  if (kmRestants <= 0 || joursRestants <= 0) return 'depasse'
  if (kmRestants <= margeKm || joursRestants <= margeJours) return 'bientot'
  return 'a_jour'
}
