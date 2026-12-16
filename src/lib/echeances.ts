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

// --- Échéance d'une opération d'un véhicule ---------------------------------

/** Convertit « AAAA-MM-JJ » en date locale (sans décalage de fuseau). */
export function lireDate(iso: string): Date {
  const [a, m, j] = iso.split('-').map(Number)
  return new Date(a, m - 1, j)
}

/** Convertit une date locale en « AAAA-MM-JJ ». */
export function ecrireDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const j = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${j}`
}

/**
 * Situation d'une opération :
 * - a_jour / bientot / depasse : échéance calculée
 * - a_renseigner : il manque la dernière intervention pour calculer
 * - sans_intervalle : opération sans intervalle fixe (ex. entretien de chaîne)
 * - terminee : opération ponctuelle déjà faite (ex. révision de rodage)
 */
export type Situation = Statut | 'a_renseigner' | 'sans_intervalle' | 'terminee'

export interface OperationACalculer {
  intervalleKm?: number
  intervalleMois?: number
  premierKm?: number
  premierMois?: number
  derniereKm?: number
  derniereDate?: string
}

export interface VehiculeACalculer {
  kmActuel: number
  dateMiseEnCirculation?: string
}

export interface ResultatOperation {
  situation: Situation
  echeance?: Echeance
}

export function calculerOperation(
  op: OperationACalculer,
  vehicule: VehiculeACalculer,
  aujourdHui: Date,
): ResultatOperation {
  const recurrente = op.intervalleKm !== undefined || op.intervalleMois !== undefined
  const premiere = op.premierKm !== undefined || op.premierMois !== undefined

  if (!recurrente && !premiere) return { situation: 'sans_intervalle' }

  const dejaFaite = op.derniereKm !== undefined || op.derniereDate !== undefined
  let echeance: Echeance

  if (dejaFaite) {
    // Opération ponctuelle (rodage) déjà faite : plus d'échéance.
    if (!recurrente) return { situation: 'terminee' }
    echeance = {
      km:
        op.intervalleKm !== undefined && op.derniereKm !== undefined
          ? op.derniereKm + op.intervalleKm
          : undefined,
      date:
        op.intervalleMois !== undefined && op.derniereDate !== undefined
          ? ajouterMois(lireDate(op.derniereDate), op.intervalleMois)
          : undefined,
    }
  } else if (premiere) {
    // Jamais faite : première échéance comptée depuis neuf / la mise en circulation.
    echeance = {
      km: op.premierKm,
      date:
        op.premierMois !== undefined && vehicule.dateMiseEnCirculation
          ? ajouterMois(lireDate(vehicule.dateMiseEnCirculation), op.premierMois)
          : undefined,
    }
  } else {
    return { situation: 'a_renseigner' }
  }

  if (echeance.km === undefined && echeance.date === undefined) {
    return { situation: 'a_renseigner' }
  }
  return { situation: statutEcheance(echeance, vehicule.kmActuel, aujourdHui), echeance }
}

const GRAVITE: Situation[] = ['depasse', 'bientot', 'a_renseigner', 'a_jour', 'sans_intervalle', 'terminee']

/** Situation la plus urgente d'une liste (pour le résumé d'un véhicule). */
export function situationLaPlusUrgente(situations: Situation[]): Situation | undefined {
  return [...situations].sort((a, b) => GRAVITE.indexOf(a) - GRAVITE.indexOf(b))[0]
}

/** Trie les opérations de la plus urgente à la moins urgente. */
export function comparerSituations(a: Situation, b: Situation): number {
  return GRAVITE.indexOf(a) - GRAVITE.indexOf(b)
}
