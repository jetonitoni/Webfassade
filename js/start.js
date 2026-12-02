// Läuft vor dem ersten Bild: sagt dem CSS, ob JavaScript, IntersectionObserver und Bewegung verfügbar sind.
document.documentElement.className = 'js' + ('IntersectionObserver' in window ? ' io' : '') + (matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : ' bewegt');
