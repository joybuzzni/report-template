(function () {
  var canvas = document.getElementById('trendChart');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var PAD = { top: 40, right: 30, bottom: 80, left: 60 };
  var chartW = W - PAD.left - PAD.right;
  var chartH = H - PAD.top - PAD.bottom;

  // CHART_DATA는 data.js에서 정의됩니다
  var labels  = CHART_DATA.labels;
  var orders  = CHART_DATA.orders;
  var visits  = CHART_DATA.visits;
  var weather = CHART_DATA.weather;
  var events  = CHART_DATA.events;

  var maxOrders = Math.max.apply(null, orders);
  var maxVisits = Math.max.apply(null, visits);
  var n = labels.length;

  function xPos(i) { return PAD.left + (i / (n - 1)) * chartW; }
  function yOrders(v) { return PAD.top + chartH - (v / maxOrders) * chartH * 0.85; }
  function yVisits(v) { return PAD.top + chartH - (v / maxVisits) * chartH * 0.85; }

  function drawTooltipBox(hoverIdx) {
    if (hoverIdx < 0) return;
    var bw = 155, bh = 62, br = 8;
    var px = xPos(hoverIdx);
    var bx = (px + bw + 16 > W - PAD.right) ? px - bw - 12 : px + 12;
    var by = PAD.top + 4;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#E2E6F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx + br, by); ctx.lineTo(bx + bw - br, by);
    ctx.arcTo(bx + bw, by, bx + bw, by + br, br);
    ctx.lineTo(bx + bw, by + bh - br);
    ctx.arcTo(bx + bw, by + bh, bx + bw - br, by + bh, br);
    ctx.lineTo(bx + br, by + bh);
    ctx.arcTo(bx, by + bh, bx, by + bh - br, br);
    ctx.lineTo(bx, by + br);
    ctx.arcTo(bx, by, bx + br, by, br);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#5A5F7D';
    ctx.font = 'bold 11px Apple SD Gothic Neo, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(labels[hoverIdx] + '  ' + weather[hoverIdx], bx + 10, by + 18);

    ctx.fillStyle = '#4F6EF7';
    ctx.font = 'bold 12px Apple SD Gothic Neo, sans-serif';
    ctx.fillText('주문  ' + orders[hoverIdx].toLocaleString() + '건', bx + 10, by + 36);

    ctx.fillStyle = '#FF6B6B';
    ctx.font = '11px Apple SD Gothic Neo, sans-serif';
    ctx.fillText('유입  ' + visits[hoverIdx].toLocaleString(), bx + 10, by + 52);
  }

  function draw(hoverIdx) {
    ctx.clearRect(0, 0, W, H);

    // grid
    ctx.strokeStyle = '#E2E6F0'; ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var gy = PAD.top + (g / 4) * chartH;
      ctx.beginPath(); ctx.moveTo(PAD.left, gy); ctx.lineTo(W - PAD.right, gy); ctx.stroke();
    }

    // 이벤트 배경
    events.forEach(function (ev) {
      var ex = xPos(ev.idx);
      ctx.fillStyle = ev.color; ctx.globalAlpha = 0.10;
      ctx.fillRect(ex - chartW / (n - 1) / 2, PAD.top, chartW / (n - 1), chartH);
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = ev.color;
      ctx.font = 'bold 10px Apple SD Gothic Neo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ev.label, ex, PAD.top - 8);
    });

    // 유입 선 (빨강 점선)
    ctx.beginPath(); ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
    visits.forEach(function (v, i) { i === 0 ? ctx.moveTo(xPos(i), yVisits(v)) : ctx.lineTo(xPos(i), yVisits(v)); });
    ctx.stroke(); ctx.setLineDash([]);

    // 주문 선 (파랑 실선)
    ctx.beginPath(); ctx.strokeStyle = '#4F6EF7'; ctx.lineWidth = 2.5;
    orders.forEach(function (v, i) { i === 0 ? ctx.moveTo(xPos(i), yOrders(v)) : ctx.lineTo(xPos(i), yOrders(v)); });
    ctx.stroke();

    // 주문 점
    orders.forEach(function (v, i) {
      var px = xPos(i), py = yOrders(v), isH = (hoverIdx === i);
      ctx.beginPath(); ctx.arc(px, py, isH ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isH ? '#4F6EF7' : '#fff';
      ctx.strokeStyle = '#4F6EF7'; ctx.lineWidth = 2;
      ctx.fill(); ctx.stroke();
    });

    // 유입 점
    visits.forEach(function (v, i) {
      var px = xPos(i), py = yVisits(v), isH = (hoverIdx === i);
      ctx.beginPath(); ctx.arc(px, py, isH ? 5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isH ? '#FF6B6B' : '#fff';
      ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 1.5;
      ctx.fill(); ctx.stroke();
    });

    // 호버 수직선
    if (hoverIdx >= 0) {
      ctx.strokeStyle = 'rgba(79,110,247,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(xPos(hoverIdx), PAD.top); ctx.lineTo(xPos(hoverIdx), PAD.top + chartH);
      ctx.stroke(); ctx.setLineDash([]);
    }

    drawTooltipBox(hoverIdx);

    // X축 날짜
    labels.forEach(function (l, i) {
      ctx.fillStyle = hoverIdx === i ? '#4F6EF7' : '#5A5F7D';
      ctx.font = (hoverIdx === i ? 'bold ' : '') + '11px Apple SD Gothic Neo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(l, xPos(i), PAD.top + chartH + 20);
    });

    // X축 날씨 아이콘
    ctx.font = '15px serif';
    weather.forEach(function (w, i) {
      ctx.textAlign = 'center';
      ctx.fillText(w, xPos(i), PAD.top + chartH + 42);
    });

    // Y축 레이블
    ctx.fillStyle = '#4F6EF7'; ctx.font = '10px Apple SD Gothic Neo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('주문수량', PAD.left - 6, PAD.top + 8);
  }

  draw(-1);

  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    var scaleX = canvas.width / rect.width;
    var mx = (e.clientX - rect.left) * scaleX;
    var closest = -1, minDist = Infinity;
    labels.forEach(function (_, i) {
      var d = Math.abs(xPos(i) - mx);
      if (d < minDist) { minDist = d; closest = i; }
    });
    draw(minDist < chartW / (n - 1) / 2 ? closest : -1);
  });
  canvas.addEventListener('mouseleave', function () { draw(-1); });
})();
