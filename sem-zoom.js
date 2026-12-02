/* Bloqueia o zoom no celular.
   O iPhone (Safari) ignora o "user-scalable=no" da meta viewport, então também barramos
   o gesto de pinça e o toque duplo aqui. O "maximum-scale=1" da meta evita o zoom
   automático ao tocar em campos de texto. */
(function () {
  var parar = function (e) { e.preventDefault(); };
  // pinça (Safari)
  document.addEventListener('gesturestart', parar, { passive: false });
  document.addEventListener('gesturechange', parar, { passive: false });
  document.addEventListener('gestureend', parar, { passive: false });
  // pinça com dois dedos (demais navegadores)
  document.addEventListener('touchmove', function (e) {
    if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault();
  }, { passive: false });
  // toque duplo
  var ultimo = 0;
  document.addEventListener('touchend', function (e) {
    var agora = Date.now();
    if (agora - ultimo < 300 && !e.target.closest('input, textarea, select')) e.preventDefault();
    ultimo = agora;
  }, { passive: false });
  // sem atraso de toque nem zoom por toque duplo
  var st = document.createElement('style');
  st.textContent = 'html{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}';
  document.head.appendChild(st);
})();
