// Tema compartido por toda la web: claro, oscuro o como el sistema (clave «gzm-theme», la misma que usa la matriz).
// Se carga en <head> sin defer para aplicar el tema antes de pintar y evitar el destello.
(function () {
  try {
    var t = localStorage.getItem('gzm-theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
