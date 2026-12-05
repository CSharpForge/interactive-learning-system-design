// Light is the default; apply a theme the learner chose before first paint to avoid a flash.
// Kept as an external file (not inline) so the Content-Security-Policy can forbid inline scripts.
var t = 'light'
try {
  var s = localStorage.getItem('ila:theme')
  if (s === 'light' || s === 'dark') t = s
} catch (e) {}
document.documentElement.dataset.theme = t
if (t === 'dark') document.querySelector('meta[name="theme-color"]').setAttribute('content', '#191d3d')
