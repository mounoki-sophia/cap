// Statistiques : ce qui marche dans la recherche
exigerConnexion();
barre('statistiques');
const main = $('#main');

(async () => {
  const s = await api('GET', '/stats');
  main.removeAttribute('aria-busy');
  const entete = `<div class="page-head"><div><h1>${t('stats.titre')}</h1><p>${t('stats.intro')}</p></div>
    ${s.total ? `<button type="button" class="btn" id="export">${ICONES.exporter}${t('stats.exporter')}</button>` : ''}</div>`;

  if (!s.total) {
    main.innerHTML = `${entete}
      <section class="card"><div class="empty"><p>${t('stats.vide')}</p>
      <a class="btn btn-primary" style="margin-top:16px" href="/formulaire">${t('liste.ajouter_premiere')}</a></div></section>`;
    return;
  }

  const e = s.entonnoir;
  const kpis = [
    [t('stats.taux'), `${s.taux_reponse} %`, t(e.reponses > 1 ? 'stats.reponses_sur_pl' : 'stats.reponses_sur', { n: e.reponses, total: s.total })],
    [t('stats.delai'), s.delai_moyen === null ? '—' : t(s.delai_moyen > 1 ? 'stats.jours' : 'stats.jour', { n: s.delai_moyen }), t('stats.delai_aide')],
    [t('stats.entretiens'), s.entretiens_obtenus, t('stats.sur', { total: s.total })],
    [t('stats.semaine'), s.cette_semaine, t(s.cette_semaine > 1 ? 'stats.envoyees_pl' : 'stats.envoyees')],
  ];

  const max = Math.max(1, ...s.par_semaine.map((w) => w.total));
  const barres = s.par_semaine.map((w, i) => {
    const courante = i === s.par_semaine.length - 1;
    return `<div class="bar ${courante ? 'current' : ''}">
      <b>${w.total}</b><i style="height:${Math.max(2, (w.total / max) * 170)}px"></i>
      <span>${courante ? t('stats.cette_sem') : dateCourte(w.debut)}</span></div>`;
  }).join('');
  const resumeBarres = s.par_semaine.map((w) => t('stats.semaine_du', { date: dateCourte(w.debut), n: w.total })).join(', ');

  const etapes = [[t('stats.e_envoyees'), e.envoyees], [t('stats.e_reponses'), e.reponses], [t('stats.e_entretiens'), e.entretiens], [t('stats.e_acceptees'), e.acceptees]];
  const couleurs = ['var(--navy)', 'var(--blue)', '#6E93F7', '#A3BBFA'];

  main.innerHTML = `${entete}
    <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      ${kpis.map(([l, v, sous]) => `<div class="kpi"><div class="kpi-label">${l}</div><div class="kpi-value" style="font-size:36px">${v}</div><div class="kpi-sub">${sous}</div></div>`).join('')}
    </div>

    <div class="row" style="align-items:stretch">
      <section class="card" style="flex-basis:520px">
        <h2>${t('stats.par_semaine')}</h2>
        <div class="bars" role="img" aria-label="${esc(resumeBarres)}">${barres}</div>
      </section>
      <section class="card">
        <h2>${t('stats.entonnoir')}</h2>
        <div class="funnel">${etapes.map(([l, n], i) => {
          const pct = e.envoyees ? Math.round((n / e.envoyees) * 100) : 0;
          return `<div class="funnel-row"><b>${l}</b><div class="funnel-track"><div style="width:${pct}%;background:${couleurs[i]}"></div></div><span>${n} · ${pct} %</span></div>`;
        }).join('')}</div>
        <p class="hint" style="margin-top:16px">${t('stats.entonnoir_aide')}</p>
      </section>
    </div>

    <section class="card">
      <h2>${t('stats.par_source')}</h2>
      <div class="table-wrap"><table style="min-width:560px;margin-top:8px">
        <thead><tr><th>${t('champ.source')}</th><th>${t('stats.col_candidatures')}</th><th>${t('stats.col_reponses')}</th><th style="width:40%">${t('stats.taux')}</th></tr></thead>
        <tbody>${s.par_source.map((r) => {
          const pct = Math.round((r.reponses / r.total) * 100);
          const nom = r.source === 'Non précisée' ? t('stats.source_inconnue') : esc(r.source);
          return `<tr><td style="font-weight:600">${nom}</td><td>${r.total}</td><td>${r.reponses}</td>
            <td><div class="rate"><div class="rate-track"><div style="width:${pct}%"></div></div><b>${pct} %</b></div></td></tr>`;
        }).join('')}</tbody></table></div>
    </section>`;

  $('#export').addEventListener('click', () => exporterCsv().catch((err) => toast(err.message)));
})().catch((e) => erreurPage(main, e));
