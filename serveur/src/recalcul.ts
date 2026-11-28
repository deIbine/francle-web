/*
Le recalcul des points rangés dans la base, au nouveau barème (web.9.7, le 28 novembre 2026) : ce qu'il faut écrire,
sans rien écrire soi-même. Le script qui lit la vraie base et y écrit est à côté (recalculer.ts) ; tout ce qui décide
est ici, pour être testé sur une vraie base SQLite (recalcul.test.ts).

Le serveur range les points de chaque partie à son arrivée (serveur.ts pour les parties anonymes, profils.ts pour
celles d'un profil). Ils ne se recalculent pas d'eux-mêmes quand score.ts change : il faut les recalculer à partir de la
partie, rangée à côté d'eux, avec le même code que le serveur, points(resume(partie)). Une requête SQL seule ne le
pourrait pas : les points du bonus demandent de rejouer ses réponses une à une (rejouerPaires, dans bonus.ts).

Trois précautions :
- seules les parties dont les points changent sont réécrites ;
- chaque UPDATE vérifie que la partie est toujours celle qu'on a lue (« AND partie = … ») : si le joueur la renvoie
  entre la lecture et l'écriture (son bonus fini, par exemple), le nouveau Worker, déjà en ligne, a rangé les bons
  points, et l'ancienne lecture ne les écrase pas ;
- le témoin (la table recalculs, migration 0005) est écrit avec les mises à jour : le recalcul ne se fait qu'une fois.
 */
import { points } from '../../src/domaine/score.ts'
import { resume, type PartieTransmise } from '../../src/domaine/transmission.ts'

// le nom du recalcul dans la table témoin
export const NOM_DU_RECALCUL = 'bareme-web-9-7'

// une partie anonyme et une partie d'un profil, telles que la base les rend
export interface PartieAnonyme {
  readonly tirage: string
  readonly partie: string
  readonly points: number
}

export interface PartieDeProfil {
  readonly profil: string
  readonly jour: number
  readonly partie: string
  readonly points: number
}

export interface Recalcul {
  // les requêtes SQL à exécuter, témoin compris
  readonly requetes: readonly string[]
  // le nombre de parties dont les points changent, de chaque sorte
  readonly anonymes: number
  readonly deProfil: number
}

// les points d'une partie rangée, au barème d'aujourd'hui : le calcul même du serveur à l'arrivée d'une partie
export function pointsAuBareme(partie: string): number {
  return points(resume(JSON.parse(partie) as PartieTransmise))
}

// un texte écrit dans le SQL, entre apostrophes : une apostrophe s'y double (« l'an » -> 'l''an'). Les valeurs viennent
// de la base elle-même, mais une partie est un texte JSON, qui pourrait en contenir
function texte(valeur: string): string {
  return `'${valeur.replaceAll("'", "''")}'`
}

// ce qu'il faut écrire pour mettre la base au barème d'aujourd'hui ; aujourdhui : la date du jour (AAAA-MM-JJ)
export function recalcul(
  anonymes: readonly PartieAnonyme[],
  deProfil: readonly PartieDeProfil[],
  aujourdhui: string,
): Recalcul {
  const requetes: string[] = []
  let changeesAnonymes = 0
  for (const ligne of anonymes) {
    const nouveaux = pointsAuBareme(ligne.partie)
    if (nouveaux !== ligne.points) {
      changeesAnonymes++
      requetes.push(
        `UPDATE parties SET points = ${nouveaux} WHERE tirage = ${texte(ligne.tirage)} AND partie = ${texte(ligne.partie)};`,
      )
    }
  }
  let changeesDeProfil = 0
  for (const ligne of deProfil) {
    const nouveaux = pointsAuBareme(ligne.partie)
    if (nouveaux !== ligne.points) {
      changeesDeProfil++
      requetes.push(
        `UPDATE parties_profil SET points = ${nouveaux} WHERE profil = ${texte(ligne.profil)} AND jour = ${Number(ligne.jour)} AND partie = ${texte(ligne.partie)};`,
      )
    }
  }
  requetes.push(
    `INSERT INTO recalculs (nom, fait_le, lignes) VALUES (${texte(NOM_DU_RECALCUL)}, ${texte(aujourdhui)}, ${changeesAnonymes + changeesDeProfil});`,
  )
  return { requetes, anonymes: changeesAnonymes, deProfil: changeesDeProfil }
}
