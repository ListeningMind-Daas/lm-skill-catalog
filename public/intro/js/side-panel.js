/* 좁은 화면에서 좌측 패널 열고 닫기 */
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.dsk-toggle');
  var back = document.querySelector('.dsk-backdrop');
  if (!btn || !back) return;
  function set(open) {
    root.classList.toggle('dsk-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { set(!root.classList.contains('dsk-open')); });
  back.addEventListener('click', function () { set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();
