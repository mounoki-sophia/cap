// Tableau de bord : écran de bienvenue au premier passage, sinon le résumé du jour
exigerConnexion();
barre('tableau-de-bord');
const main = $('#main');

async function charger() {
  const [stats, me] = await Promise.all([api('GET', '/stats'), api('GET', '/me')]);
  session.enregistrer({ user: me });
  if (stats.total === 0) bienvenue(me);
  else await resume(stats, me);
  main.removeAttribute('aria-busy');
}

const prenom = (nom) => nom.split(' ')[0];

// ---------------------------------------------------------------------------
// Premier passage : aucune candidature
function bienvenue(me) {
  const etapes = [
    [true, t('bienvenue.etape_compte'), null],
    [false, t('bienvenue.etape_candidature'), '/formulaire'],
    [Boolean(me.ecole && me.formation), t('bienvenue.etape_profil'), '/profil'],
    [estInstallee(), t('bienvenue.etape_installer'), '/profil#installer'],
  ];
  const faites = etapes.filter((e) => e[0]).length;

  main.innerHTML = `
    <div class="page-head"><div>
      <h1>${t('bienvenue.titre', { prenom: esc(prenom(me.nom)) })}</h1>
      <p style="max-width:640px">${t('bienvenue.intro')}</p>
    </div></div>

    <div class="choices">
      <form class="choice best" id="form-lien">
        <span class="tag">${t('bienvenue.rapide')}</span>
        <div class="icon-tile blue">${ICONES.lien}</div>
        <div class="grow"><h2>${t('bienvenue.lien_titre')}</h2><p style="margin-top:6px">${t('bienvenue.lien_texte')}</p></div>
        <label class="sr-only" for="lien">${t('form.lien')}</label>
        <input id="lien" type="text" inputmode="url" placeholder="https://…" required>
        <button class="btn btn-primary">${t('form.preremplir')}</button>
      </form>
      <div class="choice">
        <div class="icon-tile">${ICONES.crayon}</div>
        <div class="grow"><h2>${t('bienvenue.main_titre')}</h2><p style="margin-top:6px">${t('bienvenue.main_texte')}</p></div>
        <a class="btn" href="/formulaire">${t('bienvenue.main_bouton')}</a>
      </div>
      <div class="choice">
        <div class="icon-tile">${ICONES.importer}</div>
        <div class="grow"><h2>${t('bienvenue.csv_titre')}</h2><p style="margin-top:6px">${t('bienvenue.csv_texte')}</p></div>
        <button class="btn" id="import" type="button">${t('bienvenue.csv_bouton')}</button>
      </div>
    </div>

    <div class="row" style="align-items:stretch">
      <section class="card">
        <div class="card-head"><h2>${t('bienvenue.demarrer')}</h2><span class="muted" style="font-size:14px;font-weight:600">${t('bienvenue.progression', { n: faites, total: etapes.length })}</span></div>
        <div class="progress" role="progressbar" aria-valuenow="${faites}" aria-valuemin="0" aria-valuemax="${etapes.length}" aria-label="${t('bienvenue.demarrer')}"><div style="width:${(faites / etapes.length) * 100}%"></div></div>
        <ul class="checklist">
          ${etapes.map(([fait, texte, href]) => (fait
            ? `<li>${ICONES.ok(24)}<span class="done-txt">${texte}</span></li>`
            : `<li><span class="todo" aria-hidden="true"></span><a href="${href}" style="font-weight:600;text-decoration:none">${texte}</a></li>`)).join('')}
        </ul>
      </section>
      <div class="stack">
        <section class="ghost"><h2>${t('tableau.relances')}</h2><p>${t('bienvenue.relances_vide', { n: me.delai_relance })}</p></section>
        <section class="ghost"><h2>${t('tableau.entretiens')}</h2><p>${t('bienvenue.entretiens_vide')}</p></section>
      </div>
    </div>`;

  $('#form-lien').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = $('#lien').value.trim();
    if (url) location.href = `/formulaire?url=${encodeURIComponent(url)}`;
  });
  $('#import').addEventListener('click', () => choisirCsv(() => charger().catch((e) => erreurPage(main, e))));
}

// ---------------------------------------------------------------------------
// Utilisation normale
async function resume(s, me) {
  const [relances, evenements, liste] = await Promise.all([
    api('GET', '/candidatures/relances'),
    api('GET', '/evenements/prochains'),
    api('GET', '/candidatures'),
  ]);
  const jour = new Date().toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
  const p = s.par_statut;
  const prochain = evenements[0];

  const sous = {
    envoyee: s.a_relancer ? t('tableau.a_relancer', { n: s.a_relancer }) : t('tableau.rien_relancer'),
    entretien: prochain ? t('tableau.prochain', { date: dateCourte(prochain.date_heure) }) : t('tableau.aucun_prevu'),
    refus: p.refus ? t('tableau.refus_texte') : t('tableau.refus_aucun'),
    acceptee: p.acceptee ? t('tableau.bravo') : t('tableau.ca_va_venir'),
  };

  main.innerHTML = `
    <div class="page-head">
      <div><h1>${t('tableau.bonjour', { prenom: esc(prenom(me.nom)) })}</h1>
      <p>${t(s.total > 1 ? 'tableau.resume_pl' : 'tableau.resume', { n: s.total, taux: s.taux_reponse })}${s.taux_reponse >= 30 ? ' ' + t('tableau.encouragement') : ''}</p></div>
      <p class="muted" style="font-size:14px;margin:0">${jour.charAt(0).toUpperCase() + jour.slice(1)}</p>
    </div>

    <div class="kpis">
      <a class="kpi kpi-total" href="/candidatures">
        <div class="kpi-label">${t('tableau.total')}</div><div class="kpi-value">${s.total}</div>
        <div class="repartition" aria-hidden="true">
          ${CLES_STATUTS.filter((k) => p[k]).map((k) => `<span style="flex:${p[k]};background:var(--${k}-dot)"></span>`).join('')}
        </div>
      </a>
      ${CLES_STATUTS.map((k) => `
        <a class="kpi" href="/candidatures?statut=${k}">
          <div class="kpi-label">${dot(k)}${statutPluriel(k, p[k])}</div>
          <div class="kpi-value">${p[k]}</div>
          <div class="kpi-sub">${sous[k]}</div>
        </a>`).join('')}
    </div>

    <div class="row" style="align-items:stretch">
      <section class="card">
        <div class="card-head"><h2>${t('tableau.relances')}</h2>${relances.length ? `<span class="pill">${t('tableau.a_faire', { n: relances.length })}</span>` : ''}</div>
        <div id="relances">
          ${relances.length ? relances.map((c) => `
            <div class="list-item">
              <div>
                <div class="list-title"><a href="/fiche?id=${c.id}">${esc(c.entreprise)}</a></div>
                <div class="list-meta">${esc(c.poste)} · ${t('tableau.envoyee_le', { date: dateCourte(c.date_envoi) })}</div>
                <div class="late" style="font-size:13px;margin-top:2px">${retardRelance(c.date_relance)}</div>
              </div>
              <button type="button" class="btn btn-sm" data-relance="${c.id}" title="${t('tableau.relancee_aide', { n: me.delai_relance })}">${t('tableau.relancee')}</button>
            </div>`).join('') : `<p class="empty">${t('tableau.relances_vide')}</p>`}
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h2>${t('tableau.entretiens')}</h2></div>
        ${evenements.length ? evenements.map((ev, i) => `
          <div class="list-item">
            <div class="ev">${dateChip(ev.date_heure, i === 0)}
              <div><div class="list-title"><a href="/fiche?id=${ev.candidature_id}">${esc(ev.entreprise)}</a></div>
              <div class="list-meta">${typeEvenement(ev.type)} · ${dateHeure(ev.date_heure)}${ev.lieu ? ' · ' + esc(ev.lieu) : ''}</div></div>
            </div>
          </div>`).join('') : `<p class="empty">${t('tableau.entretiens_vide')}</p>`}
      </section>
    </div>

    <section class="card">
      <div class="card-head"><h2>${t('tableau.dernieres')}</h2><a href="/candidatures">${t('tableau.voir_tout', { n: s.total })}</a></div>
      <div class="table-wrap"><table style="min-width:620px">
        <thead><tr><th>${t('champ.entreprise')}</th><th>${t('champ.poste')}</th><th>${t('champ.source')}</th><th>${t('champ.envoyee_le')}</th><th>${t('champ.statut')}</th></tr></thead>
        <tbody>${liste.slice(0, 5).map((c) => `
          <tr><td><a class="strong" href="/fiche?id=${c.id}">${esc(c.entreprise)}</a></td><td>${esc(c.poste)}</td>
          <td>${chip(c.source) || tiret}</td><td class="nowrap">${dateCourte(c.date_envoi)}</td><td>${badge(c.statut)}</td></tr>`).join('')}
        </tbody></table></div>
    </section>`;

  $('#relances').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-relance]');
    if (!b) return;
    try {
      await occupe(b, () => api('POST', `/candidatures/${b.dataset.relance}/relance`, {}));
      toast(t('toast.relance', { n: me.delai_relance }));
      await charger();
    } catch (err) { toast(err.message); }
  });
}

charger().catch((e) => erreurPage(main, e));
