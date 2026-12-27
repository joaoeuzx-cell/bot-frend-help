(()=>{
 const b=document.createElement('button');b.type='button';b.textContent='Voltar';b.setAttribute('aria-label','Voltar para a Central RV');
 b.style.cssText='position:fixed;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:2147483647;margin:0;padding:9px 16px;background:#182440;color:#fff;border:2px solid #fff;border-radius:24px;font:600 16px system-ui,sans-serif;line-height:1.2;box-shadow:0 2px 8px #0008;touch-action:manipulation;cursor:pointer';
 b.onclick=()=>{const url=new URL('/bot-frend-help/central-rv-nova/',location.origin);try{if(window.parent!==window&&window.parent.location.origin===location.origin&&window.parent.location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')===url.pathname){window.parent.postMessage({tipo:'central-rv-voltar'},location.origin);return}}catch(e){} location.href=url.href};
 document.body.appendChild(b);
})();
