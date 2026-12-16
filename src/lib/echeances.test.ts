import { describe, expect, it } from 'vitest'
import { ajouterMois, prochaineEcheance, statutEcheance } from './echeances'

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
