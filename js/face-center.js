/* Fetch face points and apply object-position to target images */
document.addEventListener('DOMContentLoaded', function () {
  fetch('img/fotos/face_points.json').then(function (r) {
    if (!r.ok) throw new Error('no face points');
    return r.json();
  }).then(function (mapping) {
    // Select images in the phrase and method flow
    var imgs = document.querySelectorAll('.phrase-photos .pp-img img, .mflow-photo img');
    imgs.forEach(function (img) {
      try {
        var src = img.getAttribute('src') || '';
        var parts = src.split('/');
        var key = parts.slice(-1)[0];
        var relKey = key;
        if (mapping[relKey]) {
          var p = mapping[relKey];
          if (p && p.length === 2) {
            img.style.objectPosition = (p[0] * 100) + '% ' + (p[1] * 100) + '%';
            img.style.objectFit = 'cover';
          }
        }
      } catch (e) { /* ignore */ }
    });
  }).catch(function () {
    // silently ignore if mapping not present
  });
});
