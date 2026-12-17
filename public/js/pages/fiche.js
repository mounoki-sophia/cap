// Fiche d'une candidature : détails, notes, entretiens et historique
exigerConnexion();
barre('candidatures');
const main = $('#main');
const id = new URLSearchParams(location.search).get('id');
let c;

async function charger() {
  try {
    c = await api('GET', `/candidatures/${encodeURIComponent(id ?? '')}`);
  } catch (e) {
    main.removeAttribute('aria-busy');
    main.innerHTML = `<a class="back" href="/candidatures">← ${t('fiche.retour')}</a>
      <h1>${t('fiche.introuvable')}</h1><p class="muted">${esc(e.message)}</p>`;
    return;
  }
  document.title = `${c.entreprise} · Cap`;
  afficher();
  main.removeAttribute('aria-busy');
}

function afficher() {
  const today = aujourdhui();
  const enRetard = c.statut === 'envoyee' && c.date_relance && c.date_relance <= today;
  const relance = c.statut !== 'envoyee'
    ? `<span class="muted">${t('fiche.relance_inutile')}</span>`
    : `<span class="${enRetard ? 'late' : ''}">${c.date_relance ? dateCourte(c.date_relance, true) : '—'}</span>
       <button type="button" class="btn btn-sm" id="relancee" style="margin-left:10px">${t('fiche.jai_relance')}</button>`;

  const details = [
    [t('champ.poste'), esc(c.poste)],
    [t('champ.ville'), esc(c.ville)],
    [t('champ.source'), chip(c.source)],
    [t('champ.rythme'), esc(c.rythme)],
    [t('champ.duree'), esc(c.duree)],
    [t('champ.salaire'), esc(c.salaire)],
    [t('champ.contact'), esc(c.contact)],
    [t('champ.offre'), c.lien ? `<a href="${esc(c.lien)}" target="_blank" rel="noopener noreferrer" style="font-weight:600">${t('fiche.voir_offre')} ↗</a>` : ''],
    [t('champ.envoyee_le'), dateCourte(c.date_envoi, true)],
    [t('champ.relance'), relance],
  ];

  const maintenant = new Date();
  const indexProchain = c.evenements.findIndex((x) => enDate(x.date_heure) >= maintenant);

  main.innerHTML = `
    <a class="back" href="/candidatures">← ${t('fiche.retour')}</a>
    <div class="page-head" style="align-items:flex-start">
      <div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <h1>${esc(c.entreprise)}</h1>${badge(c.statut)}
          <button type="button" class="icon-btn" id="prio" aria-pressed="${c.priorite}" aria-label="${t(c.priorite ? 'action.retirer_prio' : 'action.marquer_prio')}">${ICONES.etoile(c.priorite)}</button>
        </div>
        <p>${esc(c.poste)}${c.ville ? ' · ' + esc(c.ville) : ''}</p>
      </div>
      <div class="inline" style="flex:none">
        <label class="sr-only" for="statut">${t('champ.statut')}</label>
        <select id="statut" style="width:auto;font-weight:600">
          ${CLES_STATUTS.map((k) => `<option value="${k}" ${k === c.statut ? 'selected' : ''}>${t('fiche.statut_option', { statut: statut(k) })}</option>`).join('')}
        </select>
        <a class="btn" href="/formulaire?id=${c.id}">${t('menu.modifier')}</a>
        <button type="button" class="btn btn-danger" id="supprimer">${t('menu.supprimer')}</button>
      </div>
    </div>

    <div class="row">
      <div class="stack">
        <section class="card"><h2>${t('fiche.details')}</h2>
          <dl class="details">${details.map(([dt, dd]) => `<dt>${dt}</dt><dd>${dd || tiret}</dd>`).join('')}</dl>
        </section>
        <section class="card">
          <div class="card-head"><h2>${t('champ.notes')}</h2><a href="/formulaire?id=${c.id}#notes">${t('menu.modifier')}</a></div>
          ${c.notes ? `<p class="notes">${esc(c.notes)}</p>` : `<p class="muted">${t('fiche.notes_vide')}</p>`}
        </section>
      </div>

      <div class="stack">
        <section class="card">
          <div class="card-head"><h2>${t('fiche.entretiens')}</h2><button type="button" class="btn btn-sm" id="planifier" aria-expanded="false" aria-controls="form-ev">${ICONES.plus}${t('fiche.planifier')}</button></div>
          <form id="form-ev" hidden style="border-bottom:1px solid var(--line);padding:8px 0 20px;margin-bottom:4px">
            <div class="fields">
              <div class="field"><label for="ev-type">${t('fiche.type')}</label><select id="ev-type">${CLES_EVENEMENTS.map((k) => `<option value="${k}">${typeEvenement(k)}</option>`).join('')}</select></div>
              <div class="field"><label for="ev-date">${t('fiche.date_heure')}</label><input id="ev-date" type="datetime-local" required></div>
            </div>
            <div class="fields" style="margin-top:16px">
              <div class="field"><label for="ev-lieu">${t('fiche.lieu')}</label><input id="ev-lieu" maxlength="200" placeholder="${t('fiche.lieu_ph')}"></div>
              <div class="field"><label for="ev-notes">${t('champ.notes')}</label><input id="ev-notes" maxlength="1000" placeholder="${t('fiche.notes_ev_ph')}"></div>
            </div>
            <div id="ev-msg" role="alert" hidden style="margin-top:12px"></div>
            <div class="inline" style="margin-top:16px"><button class="btn btn-primary">${t('fiche.ajouter')}</button><button type="button" class="btn" id="annuler-ev">${t('action.annuler')}</button></div>
          </form>
          <div id="evenements">
          ${c.evenements.length ? c.evenements.map((ev, i) => {
            const passe = enDate(ev.date_heure) < maintenant;
            return `<div class="list-item ${passe ? 'past' : ''}">
              <div class="ev">${dateChip(ev.date_heure, i === indexProchain)}
                <div><div class="list-title">${typeEvenement(ev.type)}${passe ? ` (${t('fiche.passe')})` : ''}</div>
                <div class="list-meta">${dateHeure(ev.date_heure)}${ev.lieu ? ' · ' + esc(ev.lieu) : ''}</div>
                ${ev.notes ? `<div class="list-meta">${esc(ev.notes)}</div>` : ''}</div>
              </div>
              <button type="button" class="link" data-suppr-ev="${ev.id}" aria-label="${t('fiche.retirer_ev', { type: typeEvenement(ev.type), date: dateCourte(ev.date_heure) })}">${t('fiche.retirer')}</button>
            </div>`;
          }).join('') : `<p class="empty">${t('fiche.aucun_entretien')}</p>`}
          </div>
        </section>

        <section class="card"><h2>${t('fiche.historique')}</h2>
          <ol class="timeline">${c.historique.map((h) => {
            const { titre, detail } = ligneHistorique(h);
            return `<li class="t-${esc(h.type)}"><div class="rail"><i></i><b></b></div>
              <div class="body"><div style="font-weight:600">${esc(titre)}</div>
              ${detail ? `<div class="list-meta">${esc(detail)}</div>` : ''}
              <div class="muted" style="font-size:13px">${dateCourte(h.cree_le, true)}</div></div>
            </li>`;
          }).join('')}
          </ol>
        </section>
      </div>
    </div>`;

  brancherActions();
}

function brancherActions() {
  const formEv = $('#form-ev');
  const agir = (action) => action().catch((err) => toast(err.message));

  $('#prio').addEventListener('click', () => agir(async () => {
    c = { ...c, ...(await api('PUT', `/candidatures/${c.id}`, { priorite: !c.priorite })) };
    toast(t(c.priorite ? 'toast.prio_on' : 'toast.prio_off'));
    afficher();
  }));
  $('#statut').addEventListener('change', (e) => agir(async () => {
    await api('PUT', `/candidatures/${c.id}`, { statut: e.target.value });
    toast(t('toast.statut', { statut: statut(e.target.value) }));
    await charger();
  }));
  $('#relancee')?.addEventListener('click', (e) => agir(async () => {
    await occupe(e.currentTarget, () => api('POST', `/candidatures/${c.id}/relance`, {}));
    toast(t('toast.relance_notee'));
    await charger();
  }));
  $('#supprimer').addEventListener('click', () => agir(async () => {
    if (!confirm(t('confirmer.supprimer', { entreprise: c.entreprise }))) return;
    await api('DELETE', `/candidatures/${c.id}`);
    location.href = '/candidatures';
  }));

  $('#planifier').addEventListener('click', (e) => {
    formEv.hidden = !formEv.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!formEv.hidden));
    if (!formEv.hidden) $('#ev-date').focus();
  });
  $('#annuler-ev').addEventListener('click', () => {
    formEv.hidden = true;
    $('#planifier').setAttribute('aria-expanded', 'false');
  });
  formEv.addEventListener('submit', async (e) => {
    e.preventDefault();
    const date = $('#ev-date').value.slice(0, 16);
    if (!date) { message($('#ev-msg'), t('erreur.DATE_HEURE_INVALIDE')); return; }
    try {
      await occupe(e.submitter, () => api('POST', `/candidatures/${c.id}/evenements`, {
        type: $('#ev-type').value, date_heure: date, lieu: $('#ev-lieu').value, notes: $('#ev-notes').value,
      }));
      toast(t('toast.evenement'));
      await charger();
    } catch (err) {
      messageErreur($('#ev-msg'), err);
    }
  });
  $('#evenements').addEventListener('click', (e) => {
    const b = e.target.closest('[data-suppr-ev]');
    if (!b || !confirm(t('confirmer.retirer_ev'))) return;
    agir(async () => {
      await api('DELETE', `/candidatures/${c.id}/evenements/${b.dataset.supprEv}`);
      await charger();
    });
  });
}

charger();
