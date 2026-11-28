/*
Le recalcul des points au barème de web.9.7, sur une vraie base SQLite (base-de-test.ts) : des parties rangées à
l'ancien barème, les requêtes de recalcul(), puis ce que la base contient.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import { bonusDuJour, restants } from '../../src/domaine/bonus.ts'
import { MODE_DU_JOUR, regionDuNumero } from '../../src/domaine/regionDuJour.ts'
import { tirables } from '../../src/domaine/regions.ts'
import { baseDeTest } from './base-de-test.ts'
import { NOM_DU_RECALCUL, pointsAuBareme, recalcul, type PartieAnonyme, type PartieDeProfil } from './recalcul.ts'

const JOUR = 2
const CIBLE = regionDuNumero(JOUR)
const AUTRES = tirables(MODE_DU_JOUR)
  .filter((region) => region !== CIBLE)
  .map((region) => region.id)
const SANS_MODE = { rotation: false, cachee: false }
const BONUS_PARFAIT = {
  paires: restants(bonusDuJour(CIBLE, JOUR)).map((departement) => [departement.code, departement.code]),
  etat: 'termine',
  difficile: false,
}

// une partie telle que le serveur la range (en texte JSON)
function partie(essais: number, autres: object = {}): string {
  return JSON.stringify({
    jour: JOUR,
    regions: [...AUTRES.slice(0, essais - 1), CIBLE.id],
    etat: 'gagnee',
    modes: SANS_MODE,
    ...autres,
  })
}

let base: ReturnType<typeof baseDeTest>

beforeEach(() => {
  base = baseDeTest()
})

function ranger(anonymes: PartieAnonyme[], deProfil: PartieDeProfil[]) {
  for (const ligne of anonymes) {
    base.sql(
      `INSERT INTO parties (tirage, jour, partie, points) VALUES ('${ligne.tirage}', ${JOUR}, '${ligne.partie}', ${ligne.points})`,
    )
  }
  for (const ligne of deProfil) {
    base.sql(
      `INSERT INTO parties_profil (profil, jour, partie, points) VALUES ('${ligne.profil}', ${ligne.jour}, '${ligne.partie}', ${ligne.points})`,
    )
  }
}

function appliquer(requetes: readonly string[]) {
  for (const requete of requetes) {
    base.sql(requete)
  }
}

describe('Le recalcul des points au barème de web.9.7', () => {
  it('les points d’une partie rangée : le calcul du serveur, sans les modes', () => {
    expect(pointsAuBareme(partie(2))).toBe(7)
    expect(pointsAuBareme(partie(1, { modes: { rotation: true, cachee: true }, bonus: BONUS_PARFAIT }))).toBe(10)
    expect(pointsAuBareme(JSON.stringify({ jour: JOUR, regions: AUTRES.slice(0, 6), etat: 'perdue', modes: SANS_MODE }))).toBe(0)
  })

  it('réécrit seulement les parties dont les points changent, puis pose le témoin', () => {
    const perdue = JSON.stringify({ jour: JOUR, regions: AUTRES.slice(0, 6), etat: 'perdue', modes: SANS_MODE })
    const anonymes = [
      // ancien barème : 5 points pour 2 essais ; nouveau : 7
      { tirage: 'a'.repeat(32), partie: partie(2), points: 5 },
      // une défaite : 0 avant comme après, rien à écrire
      { tirage: 'b'.repeat(32), partie: perdue, points: 0 },
    ]
    const deProfil = [
      // ancien : 6 + 2 (bonus) + 1 (🌀) = 9 ; nouveau : 8 + 2 = 10, le 🌀 ne compte plus
      { profil: 'p1', jour: JOUR, partie: partie(1, { modes: { rotation: true, cachee: false }, bonus: BONUS_PARFAIT }), points: 9 },
    ]
    ranger(anonymes, deProfil)

    const resultat = recalcul(anonymes, deProfil, '2026-11-28')
    expect(resultat.anonymes).toBe(1)
    expect(resultat.deProfil).toBe(1)
    // deux mises à jour et le témoin
    expect(resultat.requetes).toHaveLength(3)
    appliquer(resultat.requetes)

    expect(base.sql('SELECT tirage, points FROM parties ORDER BY tirage')).toEqual([
      { tirage: 'a'.repeat(32), points: 7 },
      { tirage: 'b'.repeat(32), points: 0 },
    ])
    expect(base.sql('SELECT points FROM parties_profil')).toEqual([{ points: 10 }])
    expect(base.sql('SELECT * FROM recalculs')).toEqual([{ nom: NOM_DU_RECALCUL, fait_le: '2026-11-28', lignes: 2 }])
  })

  it('une base déjà au barème : aucune mise à jour, seulement le témoin', () => {
    const anonymes = [{ tirage: 'a'.repeat(32), partie: partie(2), points: 7 }]
    ranger(anonymes, [])
    const resultat = recalcul(anonymes, [], '2026-11-28')
    expect(resultat.requetes).toEqual([expect.stringMatching(/^INSERT INTO recalculs/)])
  })

  it('le témoin ne s’écrit qu’une fois : un second recalcul échouerait sur lui', () => {
    appliquer(recalcul([], [], '2026-11-28').requetes)
    expect(() => appliquer(recalcul([], [], '2026-11-29').requetes)).toThrow(/UNIQUE/)
  })

  it('une partie renvoyée entre la lecture et l’écriture n’est pas écrasée', () => {
    const lue = { tirage: 'a'.repeat(32), partie: partie(2), points: 5 }
    ranger([lue], [])
    const resultat = recalcul([lue], [], '2026-11-28')
    // entre-temps, le joueur a fini son bonus : le nouveau Worker a rangé la partie et ses points
    base.sql(`UPDATE parties SET partie = '${partie(2, { bonus: BONUS_PARFAIT })}', points = 9`)
    appliquer(resultat.requetes)
    expect(base.sql('SELECT points FROM parties')).toEqual([{ points: 9 }])
  })

  it('une apostrophe dans une valeur ne casse pas le SQL', () => {
    const lue = { tirage: "l'a", partie: partie(2), points: 5 }
    base.sql(`INSERT INTO parties (tirage, jour, partie, points) VALUES ('l''a', ${JOUR}, '${lue.partie}', 5)`)
    appliquer(recalcul([lue], [], '2026-11-28').requetes)
    expect(base.sql('SELECT points FROM parties')).toEqual([{ points: 7 }])
  })
})
