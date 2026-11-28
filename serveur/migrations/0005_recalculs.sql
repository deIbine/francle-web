-- Les recalculs déjà faits sur la base (depuis web.9.7) : un témoin, pour qu'un recalcul ne se fasse qu'une seule fois.
--
-- Le serveur range les points de chaque partie à son arrivée. Quand le barème change (web.9.7, le 28 novembre 2026),
-- les points déjà rangés doivent être recalculés : c'est le travail de serveur/src/recalculer.ts, lancé par la CI juste
-- après la publication du Worker. Avant tout, il cherche son nom ici : s'il y est, il ne fait rien. Sinon, il recalcule,
-- puis l'écrit. Une CI relancée, ou une autre fusion, ne peut donc pas le refaire (comme wrangler, qui garde la liste
-- des migrations déjà appliquées dans sa table d1_migrations).
--
-- nom     : le nom du recalcul (« bareme-web-9-7 »)
-- fait_le : le jour où il a été fait, en temps universel (AAAA-MM-JJ)
-- lignes  : le nombre de parties dont les points ont changé
CREATE TABLE IF NOT EXISTS recalculs (
  nom TEXT PRIMARY KEY,
  fait_le TEXT NOT NULL,
  lignes INTEGER NOT NULL
);
