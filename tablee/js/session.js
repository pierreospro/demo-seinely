/* session.js — identification du restaurant côté démonstration.
 *
 * Pas de mot de passe : l'identifiant (celui remis au client) ouvre à la fois
 * le site vitrine et le tableau de bord de CE restaurant. C'est un choix de
 * démonstration — les données servies sont fictives. Pour une mise en
 * production, l'identifiant doit être remplacé par une vraie authentification.
 */

export const CLE_SESSION = 'seinely.demo.client';

/** Identifiant demandé dans l'URL (?c=) ou mémorisé sur cet appareil. */
export function identifiantDemande() {
  const p = new URLSearchParams(location.search);
  return (p.get('c') || p.get('client') || localStorage.getItem(CLE_SESSION) || '').trim();
}

/** Liste des restaurants de la démonstration (sans secret : tout est public). */
export async function listerClients() {
  const res = await fetch('data/clients.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Index des clients indisponible (HTTP ' + res.status + ')');
  const body = await res.json();
  return (body.clients || []).filter((c) => c.actif !== false);
}

/** Charge le fichier complet d'un restaurant, ou null s'il n'existe pas. */
export async function chargerClient(id) {
  const propre = (id || '').trim().toLowerCase();
  if (!propre || !/^[a-z0-9-]{2,40}$/.test(propre)) return null;
  const res = await fetch('data/' + encodeURIComponent(propre) + '.json', { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export function memoriser(id) {
  try {
    localStorage.setItem(CLE_SESSION, id);
  } catch (err) {
    console.warn('Mémorisation de l’identifiant impossible :', err);
  }
}

export function oublier() {
  try {
    localStorage.removeItem(CLE_SESSION);
  } catch (err) {
    /* sans effet */
  }
}

/** URL du site vitrine et du tableau de bord pour un identifiant donné. */
export function urlsPour(id) {
  return {
    site: 'site/?c=' + encodeURIComponent(id),
    admin: 'admin/?c=' + encodeURIComponent(id)
  };
}
