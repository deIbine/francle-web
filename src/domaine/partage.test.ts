import { describe, expect, it } from 'vitest'
import { carres, couleurProximite, textePartage } from './partage.ts'
import { abandonner, nouvellePartie, proposer, type Partie } from './partie.ts'
import { parId } from './regions.ts'

function jouer(cible: string, ...propositions: string[]): Partie {
  let partie = nouvellePartie(parId(cible), 'nouvelles')
  for (const proposition of propositions) {
    partie = proposer(partie, proposition) ?? partie
  }
  return partie
}

describe('Le partage', () => {
  it('le score du bonus des départements, une fois fini, après les carrés', () => {
    const partie = jouer('bretagne', 'Normandie', 'Bretagne')
    const lignes = textePartage(partie, 12, undefined, 'fr', { score: 3, total: 4, difficile: false }).split('\n')
    expect(lignes.slice(-3)).toEqual(['🗺️ 3/4', '⭐ 8/10', 'https://deibine.github.io/francle-web/'])
    expect(textePartage(partie, 12)).not.toContain('🗺️')
  })

  it('la version difficile du bonus se voit : 💪 après son score', () => {
    const partie = jouer('bretagne', 'Bretagne')
    const lignes = textePartage(partie, 12, undefined, 'fr', { score: 3, total: 4, difficile: true }).split('\n')
    expect(lignes.at(-3)).toBe('🗺️ 3/4 💪')
  })

  // web.9.7 : le score Francle, avant l'adresse, le même que dans les statistiques et les classements
  it('le score sur 10 : la victoire, puis le bonus une fois fini ; 0 pour une défaite', () => {
    // l'avant-dernière ligne, juste avant l'adresse du site
    const etoile = (texte: string) => texte.split('\n').at(-2)
    // 7 points pour 2 essais, sans bonus fini
    expect(etoile(textePartage(jouer('bretagne', 'Normandie', 'Bretagne'), 12))).toBe('⭐ 7/10')
    // trouvée du premier coup, tous les départements : la note parfaite, sans mode difficile
    const parfaite = textePartage(jouer('bretagne', 'Bretagne'), 12, undefined, 'fr', {
      score: 4,
      total: 4,
      difficile: false,
    })
    expect(etoile(parfaite)).toBe('⭐ 10/10')
    // les modes difficiles gardent leur emoji, sans point de plus
    const tournee = textePartage(jouer('bretagne', 'Bretagne'), 12, { rotation: true, cachee: false })
    expect(tournee.split('\n')[0]).toBe('#Francle n° 12 1/6 🌀')
    expect(etoile(tournee)).toBe('⭐ 8/10')
    expect(etoile(textePartage(abandonner(jouer('bretagne', 'Normandie')), 3))).toBe('⭐ 0/10')
  })

  it.each([
    [100, '🟩🟩🟩🟩🟩'],
    [99, '🟩🟩🟩🟩🟨'],
    [87, '🟩🟩🟩🟩⬜'],
    [90, '🟩🟩🟩🟩🟨'],
    [42, '🟩🟩⬜⬜⬜'],
    [10, '🟨⬜⬜⬜⬜'],
    [9, '⬜⬜⬜⬜⬜'],
    [0, '⬜⬜⬜⬜⬜'],
  ])('%i %% donne %s', (proximite, attendu) => {
    expect(carres(proximite)).toBe(attendu)
  })

  it('la couleur de la carte de fin va du jaune (0 %, loin) au vert foncé (près), sans palier', () => {
    expect(couleurProximite(0)).toBe('hsl(48, 90%, 78%)')
    expect(couleurProximite(50)).toBe('hsl(94, 75%, 53%)')
    expect(couleurProximite(100)).toBe('hsl(140, 60%, 28%)')
    // depuis web.7.19, le dégradé part de 0 % : 0, 32 et 36 % n'ont plus le même jaune
    expect(couleurProximite(32)).not.toBe(couleurProximite(0))
    expect(couleurProximite(36)).not.toBe(couleurProximite(32))
    // hors des bornes, on reste dans le dégradé
    expect(couleurProximite(-5)).toBe(couleurProximite(0))
    expect(couleurProximite(120)).toBe(couleurProximite(100))
  })

  it('les verts restent bien distincts', () => {
    // 58 % et 90 % avaient presque le même vert quand le dégradé partait de 0 % avec une luminosité trop peu variée
    const luminosite = (p: number) => Number(couleurProximite(p).match(/(\d+)%\)$/)?.[1])
    const teinte = (p: number) => Number(couleurProximite(p).match(/^hsl\((\d+)/)?.[1])
    expect(luminosite(58) - luminosite(90)).toBeGreaterThanOrEqual(15)
    expect(teinte(90) - teinte(58)).toBeGreaterThanOrEqual(25)
  })

  it('plus une région est proche, plus sa couleur est foncée', () => {
    const luminosite = (p: number) => Number(couleurProximite(p).match(/(\d+)%\)$/)?.[1])
    for (let p = 1; p <= 100; p++) {
      expect(luminosite(p)).toBeLessThanOrEqual(luminosite(p - 1))
    }
    expect(luminosite(73)).toBeLessThan(luminosite(7))
  })

  it('une partie gagnée : le score, une ligne par essai, le score Francle, l’adresse du site', () => {
    const partie = jouer('bretagne', 'Normandie', 'Pays de la Loire', 'Bretagne')
    const lignes = textePartage(partie, 12).split('\n')
    expect(lignes[0]).toBe('#Francle n° 12 3/6')
    expect(lignes).toHaveLength(6)
    expect(lignes[3]).toBe('🟩🟩🟩🟩🟩🎉')
    expect(lignes[4]).toBe('⭐ 6/10')
    expect(lignes[5]).toBe('https://deibine.github.io/francle-web/')
    // chaque ligne d'essai : cinq carrés et une flèche
    for (const [index, essai] of partie.essais.entries()) {
      expect(lignes[index + 1].startsWith(carres(essai.proximite))).toBe(true)
    }
  })

  it('le texte ne dévoile ni la réponse ni les régions proposées', () => {
    const texte = textePartage(jouer('bretagne', 'Normandie', 'Bretagne'), 1)
    expect(texte).not.toMatch(/Bretagne|Normandie/)
  })

  it('une partie perdue ou abandonnée a pour score X/6', () => {
    const perdue = jouer('bretagne', 'Corse', 'Normandie', 'Occitanie', 'Grand Est', 'Guyane', 'Mayotte')
    expect(textePartage(perdue, 3).split('\n')[0]).toBe('#Francle n° 3 X/6')
    const abandonnee = abandonner(jouer('bretagne', 'Corse'))
    expect(textePartage(abandonnee, 4)).toMatch(/^#Francle n° 4 X\/6\n[🟩🟨⬜]+/u)
  })
})
