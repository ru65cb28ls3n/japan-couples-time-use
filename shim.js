/* Stand-in for the dashboard runtime so the page runs as a static site. */
(function(){
 var D = window.__DATA || {}, fns = {}, ons = [], KEY = 'jp-couples-plan';
 function saved(){ try { var v = localStorage.getItem(KEY); return v ? [JSON.parse(v)] : []; } catch(e){ return []; } }
 function run(n){ document.querySelectorAll('[data-draw="'+n+'"]').forEach(function(el){ try { fns[n] && fns[n](el); } catch(e){ console.error(n, e); } }); }
 window.dash = {
  data: function(id){ if (id === 'myplan') return {status:'ok', data:saved()}; return D[id] ? {status:'ok', data:D[id]} : {status:'error'}; },
  draw: function(n, fn){ if (fn) { fns[n] = fn; setTimeout(function(){ run(n); }, 0); } else run(n); },
  onData: function(fn){ ons.push(fn); setTimeout(fn, 0); }
 };
 window.claude = { use: async function(what){
  if (what === 'user') return { id: async function(){ return 'local'; } };
  return { doc: function(){ return { set: async function(v){ localStorage.setItem(KEY, JSON.stringify(v)); } }; } };
 } };
 var t, w = window.innerWidth;
 window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(function(){ if (window.innerWidth === w) return; w = window.innerWidth; Object.keys(fns).forEach(run); }, 200); });
})();
