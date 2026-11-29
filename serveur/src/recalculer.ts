/*
Le recalcul des points de la base au nouveau barème (web.9.7) : un script, lancé UNE SEULE FOIS par la CI, juste après
la publication du Worker. Fait le 29 novembre 2026 (172 parties recalculées), puis son étape retirée de la CI
(.github/workflows/ci.yml, web.9.7.2) : plus rien ne le lance. Il reste ici pour un futur changement de barème (un
nouveau NOM_DU_RECALCUL, l'étape remise le temps d'une fusion, puis retirée). Relancé tel quel, il ne ferait rien :
le témoin « bareme-web-9-7 » est dans la base.

    node src/recalculer.ts            la vraie base (la CI, avec sa clé Cloudflare)
    node src/recalculer.ts --local    la base locale de « wrangler dev » (pour l'essayer sur le PC)
    node src/recalculer.ts --essai    compte ce qui changerait, sans rien écrire (avec ou sans --local)

Lancé depuis serveur/. Node lit le TypeScript tel quel (Node 24) : le script reprend les règles du jeu
(src/domaine/score.ts), sans rien construire. Il passe par wrangler, l'outil de Cloudflare, comme les migrations : la clé
vient de l'environnement de la CI (CLOUDFLARE_API_TOKEN), jamais d'ici.

Une seule fois : le témoin « bareme-web-9-7 » dans la table recalculs (migration 0005). S'il y est, le script s'arrête
sans rien toucher. Le dépôt est public, et le journal de la CI aussi : le script n'y écrit que des nombres, jamais un
pseudo, un identifiant ou une partie.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { NOM_DU_RECALCUL, recalcul, type PartieAnonyme, type PartieDeProfil } from './recalcul.ts'

const OU = process.argv.includes('--local') ? '--local' : '--remote'
const ESSAI = process.argv.includes('--essai')
// le dossier serveur/, où sont wrangler et sa configuration (wrangler.jsonc)
const SERVEUR = fileURLToPath(new URL('..', import.meta.url))
const WRANGLER = join(SERVEUR, 'node_modules', 'wrangler', 'bin', 'wrangler.js')

// wrangler d1 execute sur la base « francle » ; sa sortie (les erreurs passent directement dans le journal)
function wrangler(...options: string[]): string {
  return execFileSync(process.execPath, [WRANGLER, 'd1', 'execute', 'francle', OU, ...options], {
    cwd: SERVEUR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    maxBuffer: 64 * 1024 * 1024,
  })
}

// les lignes d'une requête de lecture (--json : un tableau, un élément par requête)
function lire<T>(sql: string): T[] {
  const sortie = JSON.parse(wrangler('--json', '--command', sql)) as { results: T[] }[]
  return sortie[0].results
}

const temoin = () => lire<{ lignes: number }>(`SELECT lignes FROM recalculs WHERE nom = '${NOM_DU_RECALCUL}'`)

const deja = temoin()
if (deja.length > 0) {
  console.log(`Recalcul « ${NOM_DU_RECALCUL} » déjà fait (${deja[0].lignes} parties) : rien à faire.`)
  process.exit(0)
}

const anonymes = lire<PartieAnonyme>('SELECT tirage, partie, points FROM parties')
const deProfil = lire<PartieDeProfil>('SELECT profil, jour, partie, points FROM parties_profil')
const aujourdhui = new Date().toISOString().slice(0, 10)
const resultat = recalcul(anonymes, deProfil, aujourdhui)
console.log(`Parties anonymes : ${anonymes.length} lues, ${resultat.anonymes} à recalculer.`)
console.log(`Parties des profils : ${deProfil.length} lues, ${resultat.deProfil} à recalculer.`)

if (ESSAI) {
  console.log('Essai : rien n’a été écrit.')
  process.exit(0)
}

// les requêtes dans un fichier : passées en ligne de commande, elles pourraient dépasser sa longueur maximale
const dossier = mkdtempSync(join(tmpdir(), 'francle-recalcul-'))
try {
  const fichier = join(dossier, 'recalcul.sql')
  writeFileSync(fichier, resultat.requetes.join('\n') + '\n')
  wrangler('--file', fichier, '--yes')
} finally {
  rmSync(dossier, { recursive: true, force: true })
}

// la preuve, relue dans la base : le témoin est là
const apres = temoin()
if (apres.length === 0) {
  console.error('Le témoin du recalcul est absent après l’écriture : à vérifier.')
  process.exit(1)
}
console.log(`Recalcul « ${NOM_DU_RECALCUL} » fait : ${apres[0].lignes} parties recalculées.`)
