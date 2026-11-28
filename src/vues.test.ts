import { describe, expect, it } from 'vitest'
import { CLE_VUES, lireVues, retenirVues } from './vues.ts'

describe('Les vues retenues des statistiques (web.9.7)', () => {
  it('rien de retenu au début ; chaque choix garde l’autre', () => {
    expect(lireVues()).toEqual({ onglet: undefined, classement: undefined })
    retenirVues({ onglet: 'classement' })
    retenirVues({ classement: 'public' })
    expect(lireVues()).toEqual({ onglet: 'classement', classement: 'public' })
  })

  it('une valeur abîmée ou inconnue est ignorée', () => {
    localStorage.setItem(CLE_VUES, JSON.stringify({ onglet: 'archives', classement: 'monde' }))
    expect(lireVues()).toEqual({ onglet: undefined, classement: undefined })
    localStorage.setItem(CLE_VUES, '{pas du JSON')
    expect(lireVues()).toEqual({})
  })

  it('un stockage refusé ne casse rien : la fenêtre repart du résumé', () => {
    const refuse = {
      getItem: () => {
        throw new Error('refusé')
      },
      setItem: () => {
        throw new Error('refusé')
      },
    } as unknown as Storage
    expect(lireVues(refuse)).toEqual({})
    expect(() => retenirVues({ onglet: 'details' }, refuse)).not.toThrow()
  })
})
