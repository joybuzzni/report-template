(function () {

  // ── EVENT_META로 헤더 / 푸터 DOM 채우기 ──────────────
  var heroBadge = document.getElementById('heroBadge');
  var heroPeriod = document.getElementById('heroPeriod');
  var heroChannels = document.getElementById('heroChannels');
  var heroProducts = document.getElementById('heroProducts');
  var heroDate = document.getElementById('heroDate');
  var footer = document.getElementById('pageFooter');

  if (heroBadge)    heroBadge.textContent   = '📊 ' + EVENT_META.badge;
  if (heroPeriod)   heroPeriod.textContent  = '📅 행사 기간 ' + EVENT_META.period;
  if (heroChannels) heroChannels.textContent = '🏪 참여 채널 ' + EVENT_META.channels;
  if (heroProducts) heroProducts.textContent = '📦 편성 상품 ' + EVENT_META.products;
  if (heroDate)     heroDate.textContent    = '🗓️ 작성일 ' + EVENT_META.reportDate;
  if (footer)       footer.innerHTML        =
    EVENT_META.footerNote + '<br>' +
    '작성일 ' + EVENT_META.reportDate + ' · 홈쇼핑모아 그로스팀';

  // ── 사이드 네비 IntersectionObserver ──────────────────
  var items  = document.querySelectorAll('.side-nav-item');
  var secIds = ['sec-01','sec-02','sec-03','sec-04','sec-05',
                'sec-06','sec-07','sec-08','sec-09','sec-10','sec-11'];
  var secs   = secIds.map(function (id) { return document.getElementById(id); });

  function setActive(idx) {
    items.forEach(function (item, i) {
      item.classList.toggle('active', i === idx);
    });
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var idx = secs.indexOf(entry.target);
        if (idx >= 0) setActive(idx);
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

  secs.forEach(function (sec) { if (sec) observer.observe(sec); });

  items.forEach(function (item) {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      var target = document.querySelector(item.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  setActive(0);

  // ── 더블클릭 모달 ────────────────────────────────────
  var overlay    = document.getElementById('infoModalOverlay');
  var modalTitle = document.getElementById('infoModalTitle');
  var modalThead = document.getElementById('infoModalThead');
  var modalTbody = document.getElementById('infoModalTbody');
  var modalTable = document.getElementById('infoModalTable');
  var modalSource = document.getElementById('infoModalSource');
  var modalNote  = document.getElementById('infoModalNote');
  var closeBtn   = document.getElementById('infoModalClose');

  function showModal(info) {
    modalTitle.textContent = info.title || '';
    modalThead.innerHTML = '';
    modalTbody.innerHTML = '';

    if (info.rows && info.rows.length > 0) {
      var headRow = document.createElement('tr');
      info.rows[0].forEach(function (cell) {
        var th = document.createElement('th');
        th.textContent = cell;
        headRow.appendChild(th);
      });
      modalThead.appendChild(headRow);

      for (var i = 1; i < info.rows.length; i++) {
        var tr = document.createElement('tr');
        info.rows[i].forEach(function (cell) {
          var td = document.createElement('td');
          td.textContent = cell;
          tr.appendChild(td);
        });
        modalTbody.appendChild(tr);
      }
    }

    modalTable.style.display = (info.rows && info.rows.length > 0) ? 'table' : 'none';
    modalSource.innerHTML = '<strong>데이터 출처:</strong> ' + (info.source || '-');
    modalNote.textContent = info.note || '';
    modalNote.style.display = info.note ? 'block' : 'none';
    overlay.classList.add('active');
  }

  function closeModal() {
    overlay.classList.remove('active');
  }

  document.querySelectorAll('.kpi-label, .card-title, .compare-card h4').forEach(function (el) {
    el.addEventListener('dblclick', function (e) {
      e.stopPropagation();
      var key  = el.textContent.trim();
      var info = INFO_MAP[key];
      showModal(info || { title: key, rows: [], source: '-', note: '상세 정보가 준비 중인 항목입니다.' });
    });
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

})();
