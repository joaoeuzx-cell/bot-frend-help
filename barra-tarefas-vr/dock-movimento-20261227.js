
  // ===== Configuração =====
  const HUB_URL = "https://joaoeuzx-cell.github.io/bot-frend-help/central-rv-nova/";
  const HUB_NAME = "central_rv";     // nome fixo: só o Central RV reaproveita a aba
  const WEB_URL = "https://www.google.com";
  let tempoOlhar = 1500;             // ms, ajustável em Ajustes
  const CIRC = 2 * Math.PI * 17;
  let hubTab = null;

  // ===== Estado por olho =====
  const olhos = [...document.querySelectorAll('.olho')].map(el => ({
    el,
    status: el.querySelector('.status'),
    anel: el.querySelector('.anel'),
    alvo: null,
    inicio: 0
  }));

  // ===== Câmera traseira (pedida ao abrir) =====
  async function pedirCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      document.querySelectorAll('.camera').forEach(v => { v.srcObject = stream; });
    } catch (erro) {
      olhos.forEach(o => {
        o.status.innerHTML = 'Câmera não permitida.<br>Olhe para um ícone e segure para abrir.';
      });
    }
  }
  pedirCamera();

  // ===== Ações =====
  function abrirJanela(nome) {
    document.querySelectorAll(`.janela[data-app="${nome}"]`).forEach(j => j.classList.add('aberta'));
  }
  function fecharJanelas(exceto) {
    document.querySelectorAll('.janela').forEach(j => {
      if (j.dataset.app !== exceto) j.classList.remove('aberta');
    });
  }
  function abrirCentral() {
    if (hubTab && !hubTab.closed) {
      hubTab.focus();
    } else {
      hubTab = window.open(HUB_URL, HUB_NAME);
    }
  }
  function acaoApp(id) {
    if (id === 'central') { abrirCentral(); return; }
    fecharJanelas(id);
    abrirJanela(id);
  }

  function acaoBotao(acao, olhoIndex) {
    if (acao === 'menos') {
      tempoOlhar = Math.max(500, tempoOlhar - 500);
      atualizarTempo();
    } else if (acao === 'mais') {
      tempoOlhar = Math.min(4000, tempoOlhar + 500);
      atualizarTempo();
    } else if (acao === 'sensores') {
      ligarSensores();
    } else if (acao === 'recalibrar') {
      recalibrar();
    } else if (acao === 'abrirWeb') {
      window.open(WEB_URL, '_blank');
    } else if (acao === 'escolher') {
      const input = olhos[olhoIndex].el.querySelector('.arquivo');
      input.click();
    }
  }

  function atualizarTempo() {
    document.querySelectorAll('.tempo-valor').forEach(s => {
      s.textContent = (tempoOlhar / 1000).toString().replace('.', ',');
    });
  }

  // Arquivo escolhido: mostra imagem ou vídeo dentro do painel de Fotos
  document.querySelectorAll('.arquivo').forEach(input => {
    input.addEventListener('change', () => {
      const f = input.files[0];
      if (!f) return;
      const painel = input.closest('.janela');
      const antigo = painel.querySelector('.midia');
      if (antigo) antigo.remove();
      const url = URL.createObjectURL(f);
      const midia = f.type.startsWith('video') ? document.createElement('video') : document.createElement('img');
      midia.className = 'midia';
      midia.src = url;
      midia.style.maxWidth = '100%';
      midia.style.maxHeight = '30vh';
      midia.style.marginTop = '10px';
      if (midia.tagName === 'VIDEO') { midia.controls = true; midia.playsInline = true; }
      painel.appendChild(midia);
    });
  });

  // ===== Olhar (dwell) por olho =====
  function alvoNoCentro(olho) {
    const r = olho.el.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!el) return null;
    return el.closest('.app') || el.closest('.botao');
  }

  function ativarAlvo(olho, alvo) {
    alvo.classList.add('ativo');
    setTimeout(() => alvo.classList.remove('ativo'), 400);
    const olhoIndex = olhos.indexOf(olho);
    if (alvo.classList.contains('app')) {
      acaoApp(alvo.dataset.id);
    } else {
      acaoBotao(alvo.dataset.acao, olhoIndex);
    }
    olho.status.innerHTML = `Ativado: <b>${alvo.querySelector('small')?.textContent || alvo.textContent.trim()}</b>`;
  }

  // ===== Giroscópio: dock preso ao espaço =====
  const DOCK_YAW = 0;          // graus: dock à frente na calibração
  const DOCK_PITCH = -25;      // graus: dock um pouco abaixo do horizonte
  const INVERTER_PITCH = 1;    // troque para -1 se a barra subir quando a cabeça desce
  let orient = null;           // leitura atual {a, b}
  let zero = null;             // leitura de referência (calibração)

  function wrap(x) {
    while (x > 180) x -= 360;
    while (x < -180) x += 360;
    return x;
  }

  function aoOrientar(e) {
    if (e.alpha == null || e.beta == null) return;
    orient = { a: e.alpha, b: e.beta };
    if (!zero) zero = { a: e.alpha, b: e.beta };
  }

  function ligarSensores() {
    const pedir = typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission;
    if (typeof pedir === 'function') {
      DeviceOrientationEvent.requestPermission()
        .then(r => { if (r === 'granted') window.addEventListener('deviceorientation', aoOrientar); })
        .catch(() => {});
    } else {
      window.addEventListener('deviceorientation', aoOrientar);
    }
  }

  function recalibrar() {
    zero = null;
  }

  function atualizarDock() {
    olhos.forEach(o => {
      const dock = o.el.querySelector('.dock');
      const w = o.el.clientWidth;
      const h = o.el.clientHeight;

      // Sem sensor: mostra o dock numa posição padrão, embaixo da tela
      if (!orient || !zero) {
        dock.classList.remove('oculto');
        dock.style.left = (w / 2) + 'px';
        dock.style.top = (h * 0.8) + 'px';
        return;
      }

      const dyaw = wrap(orient.a - zero.a);
      const dpitch = orient.b - zero.b;
      const relYaw = wrap(DOCK_YAW - (-dyaw));
      const relPitch = DOCK_PITCH - INVERTER_PITCH * dpitch;

      const visivel = Math.abs(relYaw) <= 50 && Math.abs(relPitch) <= 40;
      dock.classList.toggle('oculto', !visivel);

      const f = w / 2; // campo de visão de 90° na horizontal
      const x = w / 2 + Math.tan(relYaw * Math.PI / 180) * f;
      const y = h / 2 - Math.tan(relPitch * Math.PI / 180) * f;
      dock.style.left = x + 'px';
      dock.style.top = y + 'px';
    });
  }

  function loop(agora) {
    atualizarDock();
    olhos.forEach(olho => {
      const alvo = alvoNoCentro(olho);

      if (alvo !== olho.alvo) {
        if (olho.alvo) {
          olho.alvo.classList.remove('hover');
          olho.alvo.querySelector('.fill').style.width = '0%';
        }
        olho.alvo = alvo;
        olho.inicio = agora;
        if (alvo) alvo.classList.add('hover');
        olho.anel.style.strokeDashoffset = CIRC;
      }

      if (olho.alvo) {
        const progresso = Math.min((agora - olho.inicio) / tempoOlhar, 1);
        olho.alvo.querySelector('.fill').style.width = (progresso * 100) + '%';
        olho.anel.style.strokeDashoffset = CIRC * (1 - progresso);

        if (progresso >= 1) {
          ativarAlvo(olho, olho.alvo);
          olho.inicio = agora + 800; // pausa para não repetir sem querer
        }
      }
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Botões de sensores dentro de Ajustes (nos dois olhos)
  document.querySelectorAll('.janela[data-app="ajustes"]').forEach(j => {
    j.insertAdjacentHTML('beforeend',
      '<div class="botao" data-acao="sensores">Ativar movimento</div>' +
      '<div class="botao" data-acao="recalibrar">Recalibrar</div>');
  });

  // Android não pede permissão: liga direto. No iPhone, pede pelo botão em Ajustes.
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') {
    ligarSensores();
  }

  // ===== Toque como alternativa =====
  document.querySelectorAll('.olho').forEach((el, i) => {
    el.querySelectorAll('.app, .botao').forEach(alvo => {
      alvo.addEventListener('click', () => {
        if (alvo.classList.contains('app')) acaoApp(alvo.dataset.id);
        else acaoBotao(alvo.dataset.acao, i);
      });
    });
  });
