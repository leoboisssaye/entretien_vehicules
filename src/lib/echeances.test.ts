import { describe, expect, it } from 'vitest'
import { ajouterMois, calculerOperation, prochaineEcheance, situationLaPlusUrgente, statutEcheance } from './echeances'

describe('ajouterMois', () => {
  it('ajoute des mois simplement', () => {
    expect(ajouterMois(new Date(2026, 2, 15), 12)).toEqual(new Date(2027, 2, 15))
  })
  it('reste au dernier jour du mois quand le jour n’existe pas', () => {
    expect(ajouterMois(new Date(2027, 0, 31), 1)).toEqual(new Date(2027, 1, 28))
  })
})

describe('prochaineEcheance', () => {
  it('kit distribution Golf 4 ASZ : 90 000 km', () => {
    const e = prochaineEcheance({ km: 180_000, date: new Date(2025, 5, 1) }, { km: 90_000 })
    expect(e.km).toBe(270_000)
    expect(e.date).toBeUndefined()
  })
  it('révision KOVE 800X : 5 000 km ou 1 an', () => {
    const e = prochaineEcheance({ km: 1_000, date: new Date(2026, 4, 10) }, { km: 5_000, mois: 12 })
    expect(e.km).toBe(6_000)
    expect(e.date).toEqual(new Date(2027, 4, 10))
  })
})

describe('statutEcheance', () => {
  const echeance = { km: 6_000, date: new Date(2027, 4, 10) }
  it('à jour', () => {
    expect(statutEcheance(echeance, 3_000, new Date(2026, 9, 1))).toBe('a_jour')
  })
  it('bientôt par le kilométrage', () => {
    expect(statutEcheance(echeance, 5_500, new Date(2026, 9, 1))).toBe('bientot')
  })
  it('dépassé par la date, même avec peu de km (première échéance atteinte)', () => {
    expect(statutEcheance(echeance, 4_000, new Date(2027, 4, 11))).toBe('depasse')
  })
})

describe('calculerOperation', () => {
  const kove = { kmActuel: 800, dateMiseEnCirculation: '2026-04-15' }
  const auj = new Date(2026, 11, 16)

  it('rodage jamais fait : échéance à 1 000 km, bientôt', () => {
    const r = calculerOperation({ premierKm: 1_000 }, kove, auj)
    expect(r.situation).toBe('bientot')
    expect(r.echeance?.km).toBe(1_000)
  })
  it('rodage fait : terminé', () => {
    const r = calculerOperation({ premierKm: 1_000, derniereKm: 1_020, derniereDate: '2026-06-01' }, kove, auj)
    expect(r.situation).toBe('terminee')
  })
  it('révision faite au rodage : prochaine à +5 000 km ou +1 an', () => {
    const r = calculerOperation(
      { intervalleKm: 5_000, intervalleMois: 12, premierKm: 5_000, premierMois: 12, derniereKm: 1_020, derniereDate: '2026-06-01' },
      { ...kove, kmActuel: 3_000 },
      auj,
    )
    expect(r.echeance).toEqual({ km: 6_020, date: new Date(2027, 5, 1) })
    expect(r.situation).toBe('a_jour')
  })
  it('CT moto jamais fait : 5 ans après la mise en circulation', () => {
    const r = calculerOperation({ premierMois: 60, intervalleMois: 36 }, kove, auj)
    expect(r.echeance?.date).toEqual(new Date(2031, 3, 15))
    expect(r.situation).toBe('a_jour')
  })
  it('opération récurrente jamais renseignée sur un véhicule d’occasion : à renseigner', () => {
    const r = calculerOperation({ intervalleKm: 90_000 }, { kmActuel: 250_000 }, auj)
    expect(r.situation).toBe('a_renseigner')
  })
  it('distribution Golf dépassée', () => {
    const r = calculerOperation({ intervalleKm: 90_000, derniereKm: 150_000 }, { kmActuel: 245_000 }, auj)
    expect(r.situation).toBe('depasse')
    expect(r.echeance?.km).toBe(240_000)
  })
  it('sans intervalle (chaîne)', () => {
    expect(calculerOperation({}, kove, auj).situation).toBe('sans_intervalle')
  })
  it('date de dernière intervention seule pour un intervalle en km : à renseigner', () => {
    const r = calculerOperation({ intervalleKm: 15_000, derniereDate: '2026-01-10' }, { kmActuel: 200_000 }, auj)
    expect(r.situation).toBe('a_renseigner')
  })
})

describe('situationLaPlusUrgente', () => {
  it('dépassé passe avant tout', () => {
    expect(situationLaPlusUrgente(['a_jour', 'depasse', 'bientot'])).toBe('depasse')
  })
})
