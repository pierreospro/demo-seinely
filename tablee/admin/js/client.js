/* client.js — restaurant identifié pour le tableau de bord.
 *
 * Lit exactement le même fichier que le site vitrine (data/<id>.json) : les
 * informations du restaurant, ses tables et ses viviers de noms ne peuvent donc
 * pas diverger entre les deux espaces. L'identifiant vient de ?c=, sinon de la
 * session posée par la page d'accès.
 */

const CLE_SESSION = 'seinely.demo.client';

let cache = null;

export async function clientCourant() {
  if (cache) return cache;

  const params = new URLSearchParams(location.search);
  const id = (params.get('c') || params.get('client') || localStorage.getItem(CLE_SESSION) || '').trim();

  if (!id) {
    location.replace('../index.html?erreur=identification');
    throw new Error('Aucun restaurant identifié');
  }

  const res = await fetch('../data/' + encodeURIComponent(id) + '.json', { cache: 'no-store' });
  if (!res.ok) {
    location.replace('../index.html?erreur=inconnu');
    throw new Error('Restaurant inconnu : ' + id);
  }

  cache = await res.json();
  try {
    localStorage.setItem(CLE_SESSION, cache.id);
  } catch (err) {
    /* navigation privée : la session ne survivra pas au rechargement */
  }
  return cache;
}

/** Client déjà résolu en mémoire (null tant que clientCourant() n'a pas abouti). */
export function clientCharge() {
  return cache;
}