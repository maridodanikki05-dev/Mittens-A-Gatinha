(function () {
      'use strict';

      function exibirBannerErro(mensagem) {
        try {
          const banner = document.getElementById('aviso-erro');
          if (!banner) return;
          banner.textContent = '⚠️ ' + mensagem;
          banner.style.display = 'block';
        } catch (e) {}
      }

      window.addEventListener('error', function (evento) {
        if (evento && evento.message) {
          exibirBannerErro(evento.message);
        }
      });

      window.addEventListener('unhandledrejection', function (evento) {
        const razao = evento && evento.reason;
        const txt = razao && razao.message ? razao.message : String(razao || 'Erro numa promessa assíncrona.');
        exibirBannerErro(txt);
      });

      const EMOCOES = [
        { id: 'neutra', label: 'Neutra', emoji: '😐', fala: 'Miau... observando tudo com calma.' },
        { id: 'feliz', label: 'Feliz', emoji: '😸', fala: 'Purr~ Estou muito contente!' },
        { id: 'curiosa', label: 'Curiosa', emoji: '🧐', fala: 'Miau? O que está acontecendo ali?' },
        { id: 'sonolenta', label: 'Sonolenta', emoji: '🥱', fala: 'Haaah... que soninho bom...' },
        { id: 'brava', label: 'Zangada', emoji: '😾', fala: 'Grrrr! Não me chateie!' },
        { id: 'assustada', label: 'Assustada', emoji: '🙀', fala: 'Miau!! O que foi isso?!' },
        { id: 'amorosa', label: 'Amorosa', emoji: '😻', fala: 'Purr purr... adoro carinhos!' },
        { id: '...', label: '...', emoji: '👁️', fala: '...' }
      ];

      const ANIMACOES = [
        { id: 'ociosa', label: 'Ociosa', emoji: '🐾', fala: 'Respirando calmamente...' },
        { id: 'acenar', label: 'Acenar', emoji: '👋', fala: 'Olá! Miau!' },
        { id: 'saltar', label: 'Saltar', emoji: '🦘', fala: 'Hop! Lá vou eu!' },
        { id: 'espreguicar', label: 'Espreguiçar', emoji: '🙆', fala: 'Aaah, que alongamento!' },
        { id: 'abanar_cauda', label: 'Abanar Cauda', emoji: '🐈', fala: 'Cauda em movimento!' },
        { id: 'inclinar', label: 'Inclinar Cabeça', emoji: '🙃', fala: 'Hmm? Me conte mais!' },
        { id: 'dancar', label: 'Dançar', emoji: '💃', fala: 'Miau-cha-cha! Dançando!' },
        { id: 'falar', label: 'Falar', emoji: '🗣️', fala: 'Miau! Falando com você!' }
      ];

      const MODOS_OLHAR = [
        { id: 'cursor', label: 'Seguir Cursor', emoji: '🖱️' },
        { id: 'frente', label: 'Frente', emoji: '🎯' },
        { id: 'aleatorio', label: 'Aleatório', emoji: '🎲' },
        { id: 'camera', label: 'Seguir Câmera', emoji: '📷' }
      ];

      const ALIMENTOS = [
        { id: 'atum', label: 'Atum Fresco', emoji: '🐟', ganho: 18, fala: 'Nhac! Atum delicioso!' },
        { id: 'racao', label: 'Ração Crocante', emoji: '🥣', ganho: 14, fala: 'Croc croc! Muito boa!' },
        { id: 'leite', label: 'Tigela de Leite', emoji: '🥛', ganho: 12, fala: 'Slurp! Leite fresquinho!' },
        { id: 'petisco', label: 'Petisco Especial', emoji: '🍬', ganho: 22, fala: 'Miau! Meu petisco favorito!' }
      ];

      const CAMERA_NORMAL = {
        yaw: 0.16,
        pitch: 0.14,
        distancia: 4.5,
        alvo: [0, 0.72, 0.06]
      };

      const CAMERA_XADREZ = {
        yaw: 0.36,
        pitch: 0.62,
        distancia: 1.78,
        alvo: [0.76, 0.08, 0.56]
      };

      function criarPecasIniciais() {
        const tras = ['torre', 'cavalo', 'bispo', 'rainha', 'rei', 'bispo', 'cavalo', 'torre'];
        const lista = [];
        for (let c = 0; c < 8; c++) {
          lista.push({ id: 'p_preta_' + c, cor: 'preta', tipo: tras[c], col: c, row: 0 });
          lista.push({ id: 'peao_preta_' + c, cor: 'preta', tipo: 'peao', col: c, row: 1 });
          lista.push({ id: 'peao_branca_' + c, cor: 'branca', tipo: 'peao', col: c, row: 6 });
          lista.push({ id: 'p_branca_' + c, cor: 'branca', tipo: tras[c], col: c, row: 7 });
        }
        return lista;
      }

      const estado = {
        emocao: 'neutra',
        animacao: 'ociosa',
        modoOlhar: 'cursor',
        temaEscuro: false,
        saciedade: 72,
        yaw: CAMERA_NORMAL.yaw,
        pitch: CAMERA_NORMAL.pitch,
        distancia: CAMERA_NORMAL.distancia,
        alvoCamX: CAMERA_NORMAL.alvo[0],
        alvoCamY: CAMERA_NORMAL.alvo[1],
        alvoCamZ: CAMERA_NORMAL.alvo[2],
        alvoYaw: CAMERA_NORMAL.yaw,
        alvoPitch: CAMERA_NORMAL.pitch,
        alvoDistancia: CAMERA_NORMAL.distancia,
        alvoAlvoCamX: CAMERA_NORMAL.alvo[0],
        alvoAlvoCamY: CAMERA_NORMAL.alvo[1],
        alvoAlvoCamZ: CAMERA_NORMAL.alvo[2],
        tempo: 0,
        tempoPiscar: 0,
        proximoPiscar: 2.5,
        piscando: false,
        tempoLaser: 0,
        aberturaBoca: 0,
        falandoAtivo: false,
        tempoFalaRestante: 0,
        falaTimeout: null,
        cursorNormX: 0,
        cursorNormY: 0,
        olharAleatorioX: 0,
        olharAleatorioY: 0,
        tempoProximoOlhar: 1.5,
        xadrezAtivo: false,
        turnoXadrez: 'branca',
        pecaSelecionadaId: null,
        movimentosLegais: [],
        pecas: criarPecasIniciais(),
        animacaoPeca: null,
        particulas: [],
        feixesLaser: [],
        alvosCasaTela: []
      };

      // =====================================================================
      // 2. SÍNTESE DE VOZ GRAVE (WEB AUDIO + SPEECH SYNTHESIS)
      // =====================================================================
      let audioCtx = null;

      function garantirAudioContexto() {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        if (!audioCtx) {
          audioCtx = new AudioCtor();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        return audioCtx;
      }

      function tocarSomGraveProcedural(duracaoSegundos, frequenciaBase) {
        const ctx = garantirAudioContexto();
        if (!ctx) return;

        try {
          const agora = ctx.currentTime;
          const dur = Math.max(0.25, Math.min(2.6, duracaoSegundos || 0.75));
          const f0 = frequenciaBase || 64;

          const oscFundamental = ctx.createOscillator();
          oscFundamental.type = 'sawtooth';
          oscFundamental.frequency.setValueAtTime(f0, agora);
          oscFundamental.frequency.exponentialRampToValueAtTime(Math.max(36, f0 * 0.78), agora + dur);

          const oscSub = ctx.createOscillator();
          oscSub.type = 'triangle';
          oscSub.frequency.setValueAtTime(f0 * 0.5, agora);
          oscSub.frequency.exponentialRampToValueAtTime(Math.max(28, f0 * 0.39), agora + dur);

          const filtroGrave = ctx.createBiquadFilter();
          filtroGrave.type = 'lowpass';
          filtroGrave.frequency.setValueAtTime(240, agora);
          filtroGrave.Q.setValueAtTime(3.2, agora);

          const ganho = ctx.createGain();
          ganho.gain.setValueAtTime(0.001, agora);
          ganho.gain.linearRampToValueAtTime(0.18, agora + 0.05);
          ganho.gain.exponentialRampToValueAtTime(0.001, agora + dur);

          oscFundamental.connect(filtroGrave);
          oscSub.connect(filtroGrave);
          filtroGrave.connect(ganho);
          ganho.connect(ctx.destination);

          oscFundamental.start(agora);
          oscSub.start(agora);
          oscFundamental.stop(agora + dur + 0.02);
          oscSub.stop(agora + dur + 0.02);
        } catch (e) {}
      }

      function tocarSomLaser() {
        const ctx = garantirAudioContexto();
        if (!ctx) return;
        try {
          const agora = ctx.currentTime;
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(920, agora);
          osc.frequency.exponentialRampToValueAtTime(110, agora + 0.38);

          const ganho = ctx.createGain();
          ganho.gain.setValueAtTime(0.12, agora);
          ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.4);

          osc.connect(ganho);
          ganho.connect(ctx.destination);
          osc.start(agora);
          osc.stop(agora + 0.42);
        } catch (e) {}
      }

      function falarTextoMittens(texto) {
        const frase = (texto || '').trim() || 'Miau! Voz grave ativada!';
        mostrarBalao(frase, 2800);

        const estimativaSeg = Math.max(0.65, Math.min(2.6, frase.length * 0.045));
        estado.falandoAtivo = true;
        estado.tempoFalaRestante = estimativaSeg;
        tocarSomGraveProcedural(estimativaSeg, estado.emocao === '...' ? 52 : 66);

        const lblVoz = document.getElementById('estado-voz');
        if (lblVoz) lblVoz.textContent = 'Falando com Voz Grave...';

        try {
          if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(frase);
            utter.lang = 'pt-BR';
            utter.pitch = 0.25;
            utter.rate = 0.88;
            utter.volume = 1.0;

            const vozes = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            const vozPt = vozes.find(function (v) {
              return v && v.lang && v.lang.toLowerCase().startsWith('pt');
            });
            if (vozPt) utter.voice = vozPt;

            utter.onend = function () {
              estado.falandoAtivo = false;
              estado.tempoFalaRestante = 0;
              if (lblVoz) lblVoz.textContent = 'Pronta (Voz Grave)';
            };
            utter.onerror = function () {
              if (lblVoz) lblVoz.textContent = 'Pronta (Voz Grave)';
            };

            window.speechSynthesis.speak(utter);
          }
        } catch (e) {}

        setTimeout(function () {
          if (!estado.falandoAtivo && lblVoz) {
            lblVoz.textContent = 'Pronta (Voz Grave)';
          }
        }, Math.round(estimativaSeg * 1000) + 250);
      }

      function mostrarBalao(texto, duracaoMs) {
        const balao = document.getElementById('balao-fala');
        if (!balao) return;
        balao.textContent = texto;
        balao.classList.add('visivel');
        if (estado.falaTimeout) {
          clearTimeout(estado.falaTimeout);
        }
        estado.falaTimeout = setTimeout(function () {
          balao.classList.remove('visivel');
        }, duracaoMs || 2200);
      }

      function atualizarResumoUI() {
        const emoObj = EMOCOES.find(function (e) { return e.id === estado.emocao; }) || EMOCOES[0];
        const aniObj = ANIMACOES.find(function (a) { return a.id === estado.animacao; }) || ANIMACOES[0];
        const resumo = document.getElementById('resumo-estado');
        if (resumo) {
          resumo.textContent = emoObj.label + ' • ' + aniObj.label + ' • Saciedade ' + Math.round(estado.saciedade) + '%';
        }

        document.querySelectorAll('#botoes-emocoes .btn-item').forEach(function (btn) {
          btn.classList.toggle('ativo-emocao', btn.dataset.id === estado.emocao);
        });
        document.querySelectorAll('#botoes-animacoes .btn-item').forEach(function (btn) {
          btn.classList.toggle('ativo-animacao', btn.dataset.id === estado.animacao);
        });
        document.querySelectorAll('#botoes-olhar .btn-item').forEach(function (btn) {
          btn.classList.toggle('ativo-emocao', btn.dataset.id === estado.modoOlhar);
        });

        const lblOlhar = document.getElementById('modo-olhar-atual');
        const olharObj = MODOS_OLHAR.find(function (m) { return m.id === estado.modoOlhar; });
        if (lblOlhar && olharObj) lblOlhar.textContent = olharObj.label;

        const sacVal = document.getElementById('valor-saciedade');
        const sacBar = document.getElementById('barra-saciedade');
        if (sacVal) sacVal.textContent = Math.round(estado.saciedade) + '%';
        if (sacBar) sacBar.style.width = Math.max(0, Math.min(100, estado.saciedade)) + '%';

        document.body.classList.toggle('modo-reticencias', estado.emocao === '...');
        document.body.classList.toggle('tema-escuro', Boolean(estado.temaEscuro) && estado.emocao !== '...');
      }

      function definirEmocao(id) {
        estado.emocao = id;
        const emoObj = EMOCOES.find(function (e) { return e.id === id; }) || EMOCOES[0];
        mostrarBalao(emoObj.fala, 2200);
        if (id === '...') {
          tocarSomGraveProcedural(0.55, 48);
        }
        atualizarResumoUI();
      }

      function definirAnimacao(id) {
        estado.animacao = id;
        const aniObj = ANIMACOES.find(function (a) { return a.id === id; }) || ANIMACOES[0];
        mostrarBalao(aniObj.fala, 2000);
        if (id === 'falar') {
          falarTextoMittens('Miau! Estou falando com você!');
        }
        atualizarResumoUI();
      }

      function soltarLaserMittens() {
        if (estado.emocao !== '...') {
          definirEmocao('...');
        }
        estado.tempoLaser = 0.75;
        tocarSomLaser();
        mostrarBalao('⚡ ZZZZT! SOLTANDO LASER! ⚡', 1800);

        for (let i = 0; i < 24; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.2 + Math.random() * 2.8;
          estado.particulas.push({
            x: (Math.random() - 0.5) * 0.25,
            y: 1.04 + (Math.random() - 0.5) * 0.1,
            z: 0.42,
            vx: Math.cos(ang) * spd * 0.4,
            vy: Math.sin(ang) * spd * 0.4 + 0.6,
            vz: 1.8 + Math.random() * 2.2,
            vida: 0.45 + Math.random() * 0.35,
            maxVida: 0.8
          });
        }
      }

      // =====================================================================
      // 3. LÓGICA DO XADREZ 3D JOGÁVEL + ZOOM DE CÂMERA
      // =====================================================================
      function aplicarPresetCamera(preset) {
        estado.alvoYaw = preset.yaw;
        estado.alvoPitch = preset.pitch;
        estado.alvoDistancia = preset.distancia;
        estado.alvoAlvoCamX = preset.alvo[0];
        estado.alvoAlvoCamY = preset.alvo[1];
        estado.alvoAlvoCamZ = preset.alvo[2];
      }

      function atualizarStatusXadrezUI() {
        const lblTurno = document.getElementById('turno-xadrez');
        const lblInfo = document.getElementById('info-selecao-xadrez');
        const btnComecar = document.getElementById('btn-comecar-xadrez');
        const btnSair = document.getElementById('btn-sair-xadrez');

        if (btnComecar) btnComecar.disabled = estado.xadrezAtivo;
        if (btnSair) btnSair.disabled = !estado.xadrezAtivo;

        if (!estado.xadrezAtivo) {
          if (lblTurno) lblTurno.textContent = 'Visão Normal • Xadrez Pausado';
          if (lblInfo) {
            lblInfo.textContent = 'Clique em "Começar Xadrez" para dar zoom no tabuleiro e jogar contra a Mittens.';
          }
          return;
        }

        const pecaSel = estado.pecas.find(function (p) { return p.id === estado.pecaSelecionadaId; });
        if (lblTurno) {
          lblTurno.textContent = 'Partida Ativa • Turno: ' + (estado.turnoXadrez === 'branca' ? 'Brancas (Você)' : 'Pretas (Mittens)');
        }
        if (lblInfo) {
          if (estado.turnoXadrez !== 'branca') {
            lblInfo.textContent = 'Mittens está pensando na jogada das Pretas...';
          } else if (pecaSel) {
            lblInfo.textContent = 'Peça selecionada: ' + pecaSel.tipo.toUpperCase() + ' (' + String.fromCharCode(97 + pecaSel.col) + (8 - pecaSel.row) + '). Toque numa casa destacada.';
          } else {
            lblInfo.textContent = 'Sua vez (Brancas): toque numa peça branca para ver movimentos legais.';
          }
        }
      }

      function comecarXadrez() {
        estado.xadrezAtivo = true;
        if (!estado.pecas || estado.pecas.length === 0) {
          estado.pecas = criarPecasIniciais();
        }
        estado.turnoXadrez = 'branca';
        estado.pecaSelecionadaId = null;
        estado.movimentosLegais = [];
        aplicarPresetCamera(CAMERA_XADREZ);
        atualizarStatusXadrezUI();
        mostrarBalao('♟️ Zoom no tabuleiro! Sua vez com as Brancas!', 2200);
      }

      function sairDoXadrez() {
        estado.xadrezAtivo = false;
        estado.pecaSelecionadaId = null;
        estado.movimentosLegais = [];
        estado.animacaoPeca = null;
        aplicarPresetCamera(CAMERA_NORMAL);
        atualizarStatusXadrezUI();
        mostrarBalao('↩️ Saindo do Xadrez e voltando à visão normal.', 2000);
      }

      function reiniciarPartidaXadrez() {
        estado.pecas = criarPecasIniciais();
        estado.turnoXadrez = 'branca';
        estado.pecaSelecionadaId = null;
        estado.movimentosLegais = [];
        estado.animacaoPeca = null;
        if (!estado.xadrezAtivo) {
          estado.xadrezAtivo = true;
          aplicarPresetCamera(CAMERA_XADREZ);
        }
        atualizarStatusXadrezUI();
        mostrarBalao('🔄 Nova partida de Xadrez 3D iniciada!', 2000);
      }

      function pecaEm(col, row, lista) {
        const arr = lista || estado.pecas;
        return arr.find(function (p) { return p.col === col && p.row === row; }) || null;
      }

      function dentroGrade(col, row) {
        return col >= 0 && col < 8 && row >= 0 && row < 8;
      }

      function gerarMovimentosBrutos(peca, lista) {
        const moves = [];
        const dir = peca.cor === 'branca' ? -1 : 1;

        function deslizar(dc, dr) {
          let nc = peca.col + dc;
          let nr = peca.row + dr;
          while (dentroGrade(nc, nr)) {
            const ocup = pecaEm(nc, nr, lista);
            if (!ocup) {
              moves.push({ col: nc, row: nr, captura: false });
            } else {
              if (ocup.cor !== peca.cor) {
                moves.push({ col: nc, row: nr, captura: true });
              }
              break;
            }
            nc += dc;
            nr += dr;
          }
        }

        if (peca.tipo === 'peao') {
          const r1 = peca.row + dir;
          if (dentroGrade(peca.col, r1) && !pecaEm(peca.col, r1, lista)) {
            moves.push({ col: peca.col, row: r1, captura: false });
            const linhaInicial = peca.cor === 'branca' ? 6 : 1;
            const r2 = peca.row + dir * 2;
            if (peca.row === linhaInicial && dentroGrade(peca.col, r2) && !pecaEm(peca.col, r2, lista)) {
              moves.push({ col: peca.col, row: r2, captura: false });
            }
          }
          for (const dc of [-1, 1]) {
            const nc = peca.col + dc;
            if (dentroGrade(nc, r1)) {
              const alvo = pecaEm(nc, r1, lista);
              if (alvo && alvo.cor !== peca.cor) {
                moves.push({ col: nc, row: r1, captura: true });
              }
            }
          }
        } else if (peca.tipo === 'cavalo') {
          const saltos = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
          ];
          for (const [dc, dr] of saltos) {
            const nc = peca.col + dc;
            const nr = peca.row + dr;
            if (dentroGrade(nc, nr)) {
              const alvo = pecaEm(nc, nr, lista);
              if (!alvo || alvo.cor !== peca.cor) {
                moves.push({ col: nc, row: nr, captura: Boolean(alvo) });
              }
            }
          }
        } else if (peca.tipo === 'bispo') {
          deslizar(1, 1); deslizar(1, -1); deslizar(-1, 1); deslizar(-1, -1);
        } else if (peca.tipo === 'torre') {
          deslizar(1, 0); deslizar(-1, 0); deslizar(0, 1); deslizar(0, -1);
        } else if (peca.tipo === 'rainha') {
          deslizar(1, 1); deslizar(1, -1); deslizar(-1, 1); deslizar(-1, -1);
          deslizar(1, 0); deslizar(-1, 0); deslizar(0, 1); deslizar(0, -1);
        } else if (peca.tipo === 'rei') {
          for (let dc = -1; dc <= 1; dc++) {
            for (let dr = -1; dr <= 1; dr++) {
              if (dc === 0 && dr === 0) continue;
              const nc = peca.col + dc;
              const nr = peca.row + dr;
              if (dentroGrade(nc, nr)) {
                const alvo = pecaEm(nc, nr, lista);
                if (!alvo || alvo.cor !== peca.cor) {
                  moves.push({ col: nc, row: nr, captura: Boolean(alvo) });
                }
              }
            }
          }
        }
        return moves;
      }

      function reiEstaEmXeque(corRei, lista) {
        const rei = lista.find(function (p) { return p.cor === corRei && p.tipo === 'rei'; });
        if (!rei) return false;
        const corOposta = corRei === 'branca' ? 'preta' : 'branca';
        for (const p of lista) {
          if (p.cor === corOposta) {
            const moves = gerarMovimentosBrutos(p, lista);
            if (moves.some(function (m) { return m.col === rei.col && m.row === rei.row; })) {
              return true;
            }
          }
        }
        return false;
      }

      function calcularMovimentosLegais(peca) {
        if (!peca) return [];
        const brutos = gerarMovimentosBrutos(peca, estado.pecas);
        return brutos.filter(function (m) {
          const simulado = estado.pecas
            .filter(function (p) {
              if (p.id === peca.id) return false;
              if (p.col === m.col && p.row === m.row) return false;
              return true;
            })
            .map(function (p) { return Object.assign({}, p); });
          simulado.push(Object.assign({}, peca, { col: m.col, row: m.row }));
          return !reiEstaEmXeque(peca.cor, simulado);
        });
      }

      function executarLance(peca, destinoCol, destinoRow) {
        if (!peca || estado.animacaoPeca) return;
        const capturada = pecaEm(destinoCol, destinoRow, estado.pecas);
        const origemCol = peca.col;
        const origemRow = peca.row;

        estado.animacaoPeca = {
          pecaId: peca.id,
          fromCol: origemCol,
          fromRow: origemRow,
          toCol: destinoCol,
          toRow: destinoRow,
          progresso: 0,
          capturadaId: capturada ? capturada.id : null
        };

        estado.pecaSelecionadaId = null;
        estado.movimentosLegais = [];
      }

      function concluirAnimacaoLance() {
        const anim = estado.animacaoPeca;
        if (!anim) return;

        const peca = estado.pecas.find(function (p) { return p.id === anim.pecaId; });
        if (anim.capturadaId) {
          estado.pecas = estado.pecas.filter(function (p) { return p.id !== anim.capturadaId; });
        }

        if (peca) {
          peca.col = anim.toCol;
          peca.row = anim.toRow;
          if (peca.tipo === 'peao' && (peca.row === 0 || peca.row === 7)) {
            peca.tipo = 'rainha';
          }
        }

        const reiPretoVivo = estado.pecas.some(function (p) { return p.cor === 'preta' && p.tipo === 'rei'; });
        const reiBrancoVivo = estado.pecas.some(function (p) { return p.cor === 'branca' && p.tipo === 'rei'; });

        estado.animacaoPeca = null;

        if (!reiPretoVivo) {
          estado.xadrezAtivo = false;
          aplicarPresetCamera(CAMERA_NORMAL);
          definirEmocao('...');
          mostrarBalao('Você capturou o Rei da Mittens! Modo "..." ativado!', 3000);
          atualizarStatusXadrezUI();
          return;
        }

        if (!reiBrancoVivo) {
          estado.xadrezAtivo = false;
          aplicarPresetCamera(CAMERA_NORMAL);
          definirEmocao('feliz');
          mostrarBalao('Mittens venceu a partida! Purr~', 2800);
          atualizarStatusXadrezUI();
          return;
        }

        estado.turnoXadrez = estado.turnoXadrez === 'branca' ? 'preta' : 'branca';
        atualizarStatusXadrezUI();

        if (estado.xadrezAtivo && estado.turnoXadrez === 'preta') {
          setTimeout(jogadaMittensXadrez, 420);
        }
      }

      function jogadaMittensXadrez() {
        if (!estado.xadrezAtivo || estado.turnoXadrez !== 'preta' || estado.animacaoPeca) return;

        const valores = { peao: 1, cavalo: 3, bispo: 3, torre: 5, rainha: 9, rei: 100 };
        const opcoes = [];

        for (const peca of estado.pecas) {
          if (peca.cor !== 'preta') continue;
          const legais = calcularMovimentosLegais(peca);
          for (const m of legais) {
            const alvo = pecaEm(m.col, m.row, estado.pecas);
            const peso = alvo ? valores[alvo.tipo] * 12 + Math.random() : Math.random() * 2;
            opcoes.push({ peca: peca, move: m, peso: peso });
          }
        }

        if (opcoes.length === 0) {
          estado.xadrezAtivo = false;
          aplicarPresetCamera(CAMERA_NORMAL);
          definirEmocao('feliz');
          mostrarBalao('Sem lances legais para as Pretas! Bom jogo!', 2600);
          atualizarStatusXadrezUI();
          return;
        }

        opcoes.sort(function (a, b) { return b.peso - a.peso; });
        const escolhido = opcoes[0];
        executarLance(escolhido.peca, escolhido.move.col, escolhido.move.row);
      }

      function tratarCliqueXadrez(px, py) {
        if (!estado.xadrezAtivo || estado.turnoXadrez !== 'branca' || estado.animacaoPeca) {
          return false;
        }

        for (const alvo of estado.alvosCasaTela) {
          if (px >= alvo.minX && px <= alvo.maxX && py >= alvo.minY && py <= alvo.maxY) {
            const c = alvo.col;
            const r = alvo.row;

            if (estado.pecaSelecionadaId) {
              const pecaSel = estado.pecas.find(function (p) { return p.id === estado.pecaSelecionadaId; });
              const valido = estado.movimentosLegais.find(function (m) { return m.col === c && m.row === r; });
              if (pecaSel && valido) {
                executarLance(pecaSel, c, r);
                atualizarStatusXadrezUI();
                return true;
              }
            }

            const tocada = pecaEm(c, r, estado.pecas);
            if (tocada && tocada.cor === 'branca') {
              estado.pecaSelecionadaId = tocada.id;
              estado.movimentosLegais = calcularMovimentosLegais(tocada);
              atualizarStatusXadrezUI();
              return true;
            }

            estado.pecaSelecionadaId = null;
            estado.movimentosLegais = [];
            atualizarStatusXadrezUI();
            return true;
          }
        }
        return false;
      }

      // =====================================================================
      // 4. MOTOR 3D PRÓPRIO (PROJEÇÃO + ORDENAMENTO Z + MESHES DA MITTENS)
      // =====================================================================
      const canvas = document.getElementById('canvas-3d');
      const ctx = canvas.getContext('2d');
      let larguraCanvas = 640;
      let alturaCanvas = 480;
      let dprAtual = 1;

      function ajustarTamanhoCanvas() {
        const palco = document.getElementById('palco-3d');
        const rect = palco ? palco.getBoundingClientRect() : null;
        const w = Math.max(320, Math.round((rect && rect.width) || window.innerWidth || 640));
        const h = Math.max(240, Math.round((rect && rect.height) || (window.innerHeight - 220) || 420));
        const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        larguraCanvas = w;
        alturaCanvas = h;
        dprAtual = dpr;
      }

      function rotacionarPonto(p, rx, ry, rz) {
        let x = p[0], y = p[1], z = p[2];
        if (rz) {
          const cz = Math.cos(rz), sz = Math.sin(rz);
          const nx = x * cz - y * sz;
          const ny = x * sz + y * cz;
          x = nx; y = ny;
        }
        if (rx) {
          const cx = Math.cos(rx), sx = Math.sin(rx);
          const ny = y * cx - z * sx;
          const nz = y * sx + z * cx;
          y = ny; z = nz;
        }
        if (ry) {
          const cy = Math.cos(ry), sy = Math.sin(ry);
          const nx = x * cy + z * sy;
          const nz = -x * sy + z * cy;
          x = nx; z = nz;
        }
        return [x, y, z];
      }

      function transformarMundo(pLocal, origem, rotEuler, escalaXYZ) {
        const sx = escalaXYZ ? escalaXYZ[0] : 1;
        const sy = escalaXYZ ? escalaXYZ[1] : 1;
        const sz = escalaXYZ ? escalaXYZ[2] : 1;
        const rot = rotacionarPonto([pLocal[0] * sx, pLocal[1] * sy, pLocal[2] * sz], rotEuler[0], rotEuler[1], rotEuler[2]);
        return [rot[0] + origem[0], rot[1] + origem[1], rot[2] + origem[2]];
      }

      function criarCameraBase() {
        const alvo = [estado.alvoCamX, estado.alvoCamY, estado.alvoCamZ];
        const cp = Math.cos(estado.pitch);
        const sp = Math.sin(estado.pitch);
        const cy = Math.cos(estado.yaw);
        const sy = Math.sin(estado.yaw);

        const pos = [
          alvo[0] + estado.distancia * cp * sy,
          alvo[1] + estado.distancia * sp,
          alvo[2] + estado.distancia * cp * cy
        ];

        const fx = alvo[0] - pos[0];
        const fy = alvo[1] - pos[1];
        const fz = alvo[2] - pos[2];
        const fLen = Math.hypot(fx, fy, fz) || 1;
        const fwd = [fx / fLen, fy / fLen, fz / fLen];

        const upRef = [0, 1, 0];
        let rx = fwd[1] * upRef[2] - fwd[2] * upRef[1];
        let ry = fwd[2] * upRef[0] - fwd[0] * upRef[2];
        let rz = fwd[0] * upRef[1] - fwd[1] * upRef[0];
        const rLen = Math.hypot(rx, ry, rz) || 1;
        const right = [rx / rLen, ry / rLen, rz / rLen];

        const up = [
          right[1] * fwd[2] - right[2] * fwd[1],
          right[2] * fwd[0] - right[0] * fwd[2],
          right[0] * fwd[1] - right[1] * fwd[0]
        ];

        return { pos: pos, fwd: fwd, right: right, up: up };
      }

      function projetarPonto(pMundo, cam) {
        const dx = pMundo[0] - cam.pos[0];
        const dy = pMundo[1] - cam.pos[1];
        const dz = pMundo[2] - cam.pos[2];

        const cx = dx * cam.right[0] + dy * cam.right[1] + dz * cam.right[2];
        const cy = dx * cam.up[0] + dy * cam.up[1] + dz * cam.up[2];
        const cz = dx * cam.fwd[0] + dy * cam.fwd[1] + dz * cam.fwd[2];

        if (cz <= 0.08) return null;
        const foc = Math.min(larguraCanvas, alturaCanvas) * 0.92;
        const sx = larguraCanvas * 0.5 + (cx / cz) * foc;
        const sy = alturaCanvas * 0.5 - (cy / cz) * foc;
        return { x: sx, y: sy, z: cz, escala: foc / cz };
      }

      function sombreadoCor(hex, fator) {
        const limpa = hex.replace('#', '');
        const num = parseInt(limpa, 16);
        const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * fator)));
        const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * fator)));
        const b = Math.max(0, Math.min(255, Math.round((num & 255) * fator)));
        return 'rgb(' + r + ',' + g + ',' + b + ')';
      }

      function desenharPoligono3D(listaFaces, ptsMundo, corHex, opacidade, cam, luzDir, opcoesEstilo) {
        const estilo = opcoesEstilo || {};
        const proj = ptsMundo.map(function (pt) { return projetarPonto(pt, cam); });
        if (proj.some(function (p) { return !p; })) return;

        const v1x = ptsMundo[1][0] - ptsMundo[0][0];
        const v1y = ptsMundo[1][1] - ptsMundo[0][1];
        const v1z = ptsMundo[1][2] - ptsMundo[0][2];
        const v2x = ptsMundo[2][0] - ptsMundo[0][0];
        const v2y = ptsMundo[2][1] - ptsMundo[0][1];
        const v2z = ptsMundo[2][2] - ptsMundo[0][2];

        let nx = v1y * v2z - v1z * v2y;
        let ny = v1z * v2x - v1x * v2z;
        let nz = v1x * v2y - v1y * v2x;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const centroX = ptsMundo.reduce(function (s, p) { return s + p[0]; }, 0) / ptsMundo.length;
        const centroY = ptsMundo.reduce(function (s, p) { return s + p[1]; }, 0) / ptsMundo.length;
        const centroZ = ptsMundo.reduce(function (s, p) { return s + p[2]; }, 0) / ptsMundo.length;
        const vistaX = cam.pos[0] - centroX;
        const vistaY = cam.pos[1] - centroY;
        const vistaZ = cam.pos[2] - centroZ;

        if (nx * vistaX + ny * vistaY + nz * vistaZ < -0.02) {
          nx = -nx; ny = -ny; nz = -nz;
        }

        const dotLuz = Math.max(0.32, nx * luzDir[0] + ny * luzDir[1] + nz * luzDir[2]);
        const profundidade = proj.reduce(function (s, p) { return s + p.z; }, 0) / proj.length;

        listaFaces.push({
          profundidade: profundidade,
          draw: function () {
            ctx.save();
            ctx.globalAlpha = Math.max(0.05, Math.min(1, opacidade));
            ctx.beginPath();
            ctx.moveTo(proj[0].x, proj[0].y);
            for (let i = 1; i < proj.length; i++) {
              ctx.lineTo(proj[i].x, proj[i].y);
            }
            ctx.closePath();
            const fillCor = sombreadoCor(corHex, 0.56 + dotLuz * 0.58);
            ctx.fillStyle = fillCor;
            ctx.fill();
            if (estilo.mostrarBorda !== false) {
              ctx.lineWidth = estilo.larguraBorda || 0.75;
              ctx.strokeStyle = estilo.corBorda || fillCor;
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      }

      function adicionarElipsoide3D(listaFaces, origem, rotEuler, radii, corHex, opacidade, cam, luzDir, segU, segV, opcoesEstilo) {
        const uSteps = segU || 14;
        const vSteps = segV || 12;
        const grade = [];

        for (let iv = 0; iv <= vSteps; iv++) {
          const v = (iv / vSteps) * Math.PI;
          const sinV = Math.sin(v);
          const cosV = Math.cos(v);
          const linha = [];
          for (let iu = 0; iu <= uSteps; iu++) {
            const u = (iu / uSteps) * Math.PI * 2;
            const lx = radii[0] * sinV * Math.cos(u);
            const ly = radii[1] * cosV;
            const lz = radii[2] * sinV * Math.sin(u);
            linha.push(transformarMundo([lx, ly, lz], origem, rotEuler, [1, 1, 1]));
          }
          grade.push(linha);
        }

        for (let iv = 0; iv < vSteps; iv++) {
          for (let iu = 0; iu < uSteps; iu++) {
            const p00 = grade[iv][iu];
            const p10 = grade[iv][iu + 1];
            const p11 = grade[iv + 1][iu + 1];
            const p01 = grade[iv + 1][iu];
            desenharPoligono3D(listaFaces, [p00, p10, p11, p01], corHex, opacidade, cam, luzDir, opcoesEstilo);
          }
        }
      }

      function adicionarCaixa3D(listaFaces, origem, rotEuler, dimXYZ, corHex, opacidade, cam, luzDir, opcoesEstilo) {
        const hx = dimXYZ[0] * 0.5;
        const hy = dimXYZ[1] * 0.5;
        const hz = dimXYZ[2] * 0.5;
        const vLocal = [
          [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
          [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]
        ];
        const vMundo = vLocal.map(function (v) { return transformarMundo(v, origem, rotEuler, [1, 1, 1]); });
        const facesIdx = [
          [4, 5, 6, 7],
          [1, 0, 3, 2],
          [0, 4, 7, 3],
          [5, 1, 2, 6],
          [7, 6, 2, 3],
          [0, 1, 5, 4]
        ];
        for (const f of facesIdx) {
          desenharPoligono3D(listaFaces, [vMundo[f[0]], vMundo[f[1]], vMundo[f[2]], vMundo[f[3]]], corHex, opacidade, cam, luzDir, opcoesEstilo);
        }
      }

      function calcularFatoresProporcao() {
        const reticencias = estado.emocao === '...';
        const sacFator = (estado.saciedade - 50) / 100;
        const baseLargura = reticencias ? 0.90 : 1.02 + sacFator * 0.12;
        const baseProfundidade = reticencias ? 0.88 : 1.0 + sacFator * 0.10;
        const barrigaRecuoZ = reticencias ? -0.055 : -0.035;
        const opacidadeCorpo = 1.0;
        return {
          reticencias: reticencias,
          baseLargura: baseLargura,
          baseProfundidade: baseProfundidade,
          barrigaRecuoZ: barrigaRecuoZ,
          opacidadeCorpo: opacidadeCorpo
        };
      }

      function calcularAngulosOlhar() {
        let ox = 0, oy = 0;
        if (estado.modoOlhar === 'cursor') {
          ox = estado.cursorNormX * 0.42;
          oy = -estado.cursorNormY * 0.34;
        } else if (estado.modoOlhar === 'frente') {
          ox = 0;
          oy = 0;
        } else if (estado.modoOlhar === 'aleatorio') {
          ox = estado.olharAleatorioX;
          oy = estado.olharAleatorioY;
        } else if (estado.modoOlhar === 'camera') {
          ox = Math.max(-0.45, Math.min(0.45, -estado.yaw * 0.45));
          oy = Math.max(-0.35, Math.min(0.35, -estado.pitch * 0.4));
        }
        return { ox: ox, oy: oy };
      }

      function desenharRostoFrontalMittens(cabecaPos, cabecaRot, prop, cam) {
        const olhar = calcularAngulosOlhar();
        const ox = olhar.ox;
        const oy = olhar.oy;
        const reticencias = prop.reticencias;

        const itensFaciais = [];

        function addItemFacial(pLocal, fn) {
          const mundo = transformarMundo(pLocal, cabecaPos, cabecaRot, [1, 1, 1]);
          const proj = projetarPonto(mundo, cam);
          const distCam = proj ? proj.z : 99;
          itensFaciais.push({ distCam: distCam, draw: fn });
        }

        function projFacial(xL, yL, zL) {
          return projetarPonto(transformarMundo([xL, yL, zL], cabecaPos, cabecaRot, [1, 1, 1]), cam);
        }

        // Máscara/focinho claro suave no centro do rosto para destacar olhos, nariz e boca
        addItemFacial([0, -0.025, 0.312], function () {
          const pFace = projFacial(0, -0.025, 0.312);
          if (!pFace) return;
          const fw = 0.23 * pFace.escala;
          const fh = 0.16 * pFace.escala;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(pFace.x, pFace.y, fw, fh, 0, 0, Math.PI * 2);
          ctx.fillStyle = reticencias ? 'rgba(255, 237, 213, 0.25)' : 'rgba(255, 251, 235, 0.45)';
          ctx.fill();
          ctx.restore();
        });

        for (const lado of [-1, 1]) {
          const ex = lado * 0.145;
          const ey = 0.025 + oy * 0.02;
          const ez = 0.355;

          addItemFacial([ex, ey, ez], function () {
            const pEye = projFacial(ex + ox * 0.02, ey, ez);
            if (!pEye) return;

            const rx = (reticencias ? 0.072 : 0.062) * pEye.escala;
            const ry = (reticencias ? 0.084 : 0.068) * pEye.escala;

            if (reticencias) {
              ctx.save();
              ctx.beginPath();
              ctx.ellipse(pEye.x, pEye.y + ry * 0.16, rx * 1.18, ry * 1.14, 0, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(35, 16, 22, 0.68)';
              ctx.fill();
              ctx.restore();
            }

            ctx.save();
            ctx.beginPath();
            if (estado.piscando && !reticencias) {
              ctx.moveTo(pEye.x - rx, pEye.y);
              ctx.lineTo(pEye.x + rx, pEye.y);
              ctx.lineWidth = Math.max(2, 2.5 * (pEye.escala * 0.25));
              ctx.strokeStyle = '#2a160b';
              ctx.stroke();
            } else if (estado.emocao === 'feliz' || estado.emocao === 'amorosa') {
              ctx.arc(pEye.x, pEye.y + ry * 0.12, rx * 0.85, Math.PI * 1.08, Math.PI * 1.92, false);
              ctx.lineWidth = Math.max(2.2, 3.2 * (pEye.escala * 0.22));
              ctx.strokeStyle = '#231208';
              ctx.lineCap = 'round';
              ctx.stroke();
            } else {
              ctx.ellipse(pEye.x, pEye.y, rx, ry, 0, 0, Math.PI * 2);
              ctx.fillStyle = reticencias ? '#fff7ed' : '#fef9c3';
              ctx.fill();
              ctx.lineWidth = Math.max(1.4, 2.2 * (pEye.escala * 0.22));
              ctx.strokeStyle = reticencias ? '#ef4444' : '#3b1e0c';
              ctx.stroke();

              const pupX = pEye.x + ox * rx * 0.45;
              const pupY = pEye.y + oy * ry * 0.45;
              const pupR = reticencias ? rx * 0.44 : (estado.emocao === 'assustada' || estado.emocao === 'curiosa' ? rx * 0.56 : rx * 0.46);

              ctx.beginPath();
              ctx.arc(pupX, pupY, Math.max(1.5, pupR), 0, Math.PI * 2);
              ctx.fillStyle = reticencias ? '#dc2626' : '#18100c';
              ctx.fill();

              ctx.beginPath();
              ctx.arc(pupX - pupR * 0.34, pupY - pupR * 0.34, Math.max(1.2, pupR * 0.28), 0, Math.PI * 2);
              ctx.fillStyle = '#ffffff';
              ctx.fill();
            }
            ctx.restore();
          });
        }

        addItemFacial([0, -0.045, 0.365], function () {
          const pNose = projFacial(0, -0.045, 0.365);
          if (!pNose) return;
          const nw = 0.045 * pNose.escala;
          const nh = 0.032 * pNose.escala;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pNose.x - nw, pNose.y - nh * 0.45);
          ctx.lineTo(pNose.x + nw, pNose.y - nh * 0.45);
          ctx.lineTo(pNose.x, pNose.y + nh * 0.65);
          ctx.closePath();
          ctx.fillStyle = reticencias ? '#f43f5e' : '#f48fb1';
          ctx.fill();
          ctx.restore();
        });

        addItemFacial([0, -0.105, 0.362], function () {
          const pMouth = projFacial(0, -0.105, 0.362);
          if (!pMouth) return;
          const mw = 0.055 * pMouth.escala;
          const abertura = estado.falandoAtivo
            ? Math.max(0.18, Math.abs(Math.sin(estado.tempo * 16)) * 0.95)
            : (estado.animacao === 'falar' ? Math.max(0.12, Math.abs(Math.sin(estado.tempo * 11)) * 0.65) : estado.aberturaBoca);

          ctx.save();
          ctx.strokeStyle = reticencias ? '#fecaca' : '#3b1e0c';
          ctx.lineWidth = Math.max(1.5, 2.2 * (pMouth.escala * 0.22));
          ctx.lineCap = 'round';

          if (abertura > 0.08) {
            const mh = Math.max(3, abertura * 0.055 * pMouth.escala);
            ctx.beginPath();
            ctx.ellipse(pMouth.x, pMouth.y + mh * 0.4, mw * 0.68, mh, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#5c1219';
            ctx.fill();
            ctx.stroke();
          } else if (estado.emocao === 'brava' || reticencias) {
            ctx.beginPath();
            ctx.moveTo(pMouth.x - mw, pMouth.y + mw * 0.15);
            ctx.quadraticCurveTo(pMouth.x, pMouth.y - mw * 0.2, pMouth.x + mw, pMouth.y + mw * 0.15);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(pMouth.x - mw, pMouth.y);
            ctx.quadraticCurveTo(pMouth.x - mw * 0.45, pMouth.y + mw * 0.32, pMouth.x, pMouth.y);
            ctx.quadraticCurveTo(pMouth.x + mw * 0.45, pMouth.y + mw * 0.32, pMouth.x + mw, pMouth.y);
            ctx.stroke();
          }
          ctx.restore();
        });

        for (const lado of [-1, 1]) {
          addItemFacial([lado * 0.16, -0.055, 0.358], function () {
            const wLen = 0.22;
            for (let i = -1; i <= 1; i++) {
              const p0 = projFacial(lado * 0.16, -0.05 + i * 0.025, 0.358);
              const p1 = projFacial(lado * (0.16 + wLen), -0.06 + i * 0.045 + Math.sin(estado.tempo * 3 + i) * 0.012, 0.33);
              if (p0 && p1) {
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p1.x, p1.y);
                ctx.strokeStyle = reticencias ? 'rgba(255,228,230,0.75)' : 'rgba(60,34,18,0.62)';
                ctx.lineWidth = Math.max(1.1, 1.5 * (p0.escala * 0.18));
                ctx.stroke();
                ctx.restore();
              }
            }
          });
        }

        itensFaciais.sort(function (a, b) {
          return b.distCam - a.distCam;
        });

        for (const item of itensFaciais) {
          item.draw();
        }
      }

      function desenharTabuleiroEPecas3D(listaFaces, cam, luzDir) {
        const boardOrigin = [0.76, -0.44, 0.56];
        const tileSize = 0.16;
        const boardSpan = tileSize * 8;

        adicionarCaixa3D(listaFaces, [boardOrigin[0], boardOrigin[1] - 0.03, boardOrigin[2]], [0, 0, 0], [boardSpan + 0.08, 0.05, boardSpan + 0.08], '#5c381e', 0.98, cam, luzDir);

        estado.alvosCasaTela = [];

        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const cx = boardOrigin[0] + (c - 3.5) * tileSize;
            const cz = boardOrigin[2] + (r - 3.5) * tileSize;
            const cy = boardOrigin[1];

            let corCasa = (r + c) % 2 === 0 ? '#f3dfc1' : '#8b5a2b';
            const selPeca = estado.pecaSelecionadaId ? estado.pecas.find(function (p) { return p.id === estado.pecaSelecionadaId; }) : null;
            if (selPeca && selPeca.col === c && selPeca.row === r) {
              corCasa = '#f59e0b';
            } else if (estado.movimentosLegais.some(function (m) { return m.col === c && m.row === r; })) {
              corCasa = '#34d399';
            }

            adicionarCaixa3D(listaFaces, [cx, cy, cz], [0, 0, 0], [tileSize * 0.98, 0.02, tileSize * 0.98], corCasa, 0.98, cam, luzDir);

            const corners = [
              [cx - tileSize * 0.5, cy + 0.01, cz - tileSize * 0.5],
              [cx + tileSize * 0.5, cy + 0.01, cz - tileSize * 0.5],
              [cx + tileSize * 0.5, cy + 0.01, cz + tileSize * 0.5],
              [cx - tileSize * 0.5, cy + 0.01, cz + tileSize * 0.5]
            ];
            const pCorners = corners.map(function (pt) { return projetarPonto(pt, cam); });
            if (pCorners.every(function (p) { return Boolean(p); })) {
              const minX = Math.min.apply(null, pCorners.map(function (p) { return p.x; }));
              const maxX = Math.max.apply(null, pCorners.map(function (p) { return p.x; }));
              const minY = Math.min.apply(null, pCorners.map(function (p) { return p.y; }));
              const maxY = Math.max.apply(null, pCorners.map(function (p) { return p.y; }));
              estado.alvosCasaTela.push({ col: c, row: r, minX: minX, maxX: maxX, minY: minY, maxY: maxY });
            }
          }
        }

        const alturas = { peao: 0.08, torre: 0.11, cavalo: 0.12, bispo: 0.13, rainha: 0.15, rei: 0.16 };

        for (const peca of estado.pecas) {
          let drawCol = peca.col;
          let drawRow = peca.row;
          let liftY = 0;

          if (estado.animacaoPeca && estado.animacaoPeca.pecaId === peca.id) {
            const t = Math.min(1, estado.animacaoPeca.progresso);
            const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            drawCol = estado.animacaoPeca.fromCol + (estado.animacaoPeca.toCol - estado.animacaoPeca.fromCol) * ease;
            drawRow = estado.animacaoPeca.fromRow + (estado.animacaoPeca.toRow - estado.animacaoPeca.fromRow) * ease;
            liftY = Math.sin(t * Math.PI) * 0.08;
          }

          const px = boardOrigin[0] + (drawCol - 3.5) * tileSize;
          const pz = boardOrigin[2] + (drawRow - 3.5) * tileSize;
          const h = alturas[peca.tipo] || 0.1;
          const py = boardOrigin[1] + 0.01 + h * 0.5 + liftY;
          const corPeca = peca.cor === 'branca' ? '#fffbeb' : '#292524';

          adicionarElipsoide3D(listaFaces, [px, py, pz], [0, 0, 0], [0.042, h * 0.5, 0.042], corPeca, 0.98, cam, luzDir, 10, 8);
          if (peca.tipo === 'rei' || peca.tipo === 'rainha') {
            adicionarElipsoide3D(listaFaces, [px, py + h * 0.55, pz], [0, 0, 0], [0.022, 0.024, 0.022], '#eab308', 0.98, cam, luzDir, 10, 8);
          }
        }
      }

      function renderizarCena(dt) {
        ajustarTamanhoCanvas();

        estado.tempo += dt;

        const suavCam = Math.min(1, dt * 7.5);
        estado.yaw += (estado.alvoYaw - estado.yaw) * suavCam;
        estado.pitch += (estado.alvoPitch - estado.pitch) * suavCam;
        estado.distancia += (estado.alvoDistancia - estado.distancia) * suavCam;
        estado.alvoCamX += (estado.alvoAlvoCamX - estado.alvoCamX) * suavCam;
        estado.alvoCamY += (estado.alvoAlvoCamY - estado.alvoCamY) * suavCam;
        estado.alvoCamZ += (estado.alvoAlvoCamZ - estado.alvoCamZ) * suavCam;

        estado.tempoPiscar += dt;
        if (!estado.piscando && estado.tempoPiscar >= estado.proximoPiscar) {
          estado.piscando = true;
          estado.tempoPiscar = 0;
        } else if (estado.piscando && estado.tempoPiscar >= 0.14) {
          estado.piscando = false;
          estado.tempoPiscar = 0;
          estado.proximoPiscar = 2.0 + Math.random() * 2.8;
        }

        if (estado.modoOlhar === 'aleatorio') {
          estado.tempoProximoOlhar -= dt;
          if (estado.tempoProximoOlhar <= 0) {
            estado.olharAleatorioX = (Math.random() - 0.5) * 0.7;
            estado.olharAleatorioY = (Math.random() - 0.5) * 0.5;
            estado.tempoProximoOlhar = 1.1 + Math.random() * 1.4;
          }
        }

        if (estado.falandoAtivo) {
          estado.tempoFalaRestante -= dt;
          if (estado.tempoFalaRestante <= 0) {
            estado.falandoAtivo = false;
          }
        }

        if (estado.tempoLaser > 0) {
          estado.tempoLaser = Math.max(0, estado.tempoLaser - dt);
        }

        if (estado.animacaoPeca) {
          estado.animacaoPeca.progresso += dt * 3.4;
          if (estado.animacaoPeca.progresso >= 1) {
            concluirAnimacaoLance();
          }
        }

        for (let i = estado.particulas.length - 1; i >= 0; i--) {
          const pt = estado.particulas[i];
          pt.vida -= dt;
          if (pt.vida <= 0) {
            estado.particulas.splice(i, 1);
          } else {
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.z += pt.vz * dt;
          }
        }

        ctx.save();
        ctx.scale(dprAtual, dprAtual);
        ctx.clearRect(0, 0, larguraCanvas, alturaCanvas);

        const cam = criarCameraBase();
        const luzDir = [0.45, 0.78, 0.43];
        const listaFaces = [];

        const prop = calcularFatoresProporcao();
        const peloBase = prop.reticencias ? '#d97706' : '#f59e0b';
        const peloClaro = prop.reticencias ? '#fde68a' : '#fef3c7';
        const orelhaInterna = prop.reticencias ? '#be123c' : '#fda4af';
        const estiloPeloSuave = { mostrarBorda: true, larguraBorda: 0.45 };

        let corpoPos = [0, -0.05, 0];
        let corpoRot = [0, 0, 0];
        let cabecaOffset = [0, 0.72, 0.06];
        let cabecaRot = [0, 0, 0];
        let caudaRot = [0.45, Math.sin(estado.tempo * 2.4) * 0.35, 0];

        if (estado.animacao === 'ociosa') {
          corpoPos[1] = -0.05 + Math.sin(estado.tempo * 2.0) * 0.015;
          cabecaRot[0] = Math.sin(estado.tempo * 1.5) * 0.04;
        } else if (estado.animacao === 'saltar') {
          corpoPos[1] = -0.05 + Math.abs(Math.sin(estado.tempo * 4.5)) * 0.32;
        } else if (estado.animacao === 'espreguicar') {
          corpoRot[0] = 0.22 + Math.sin(estado.tempo * 2.2) * 0.06;
          cabecaRot[0] = -0.18;
        } else if (estado.animacao === 'abanar_cauda') {
          caudaRot[1] = Math.sin(estado.tempo * 8.5) * 0.75;
        } else if (estado.animacao === 'inclinar') {
          cabecaRot[2] = Math.sin(estado.tempo * 2.5) * 0.28;
        } else if (estado.animacao === 'dancar') {
          corpoPos[0] = Math.sin(estado.tempo * 5.0) * 0.14;
          corpoPos[1] = -0.05 + Math.abs(Math.cos(estado.tempo * 5.0)) * 0.12;
          corpoRot[2] = Math.cos(estado.tempo * 5.0) * 0.16;
          cabecaRot[2] = -Math.sin(estado.tempo * 5.0) * 0.22;
        } else if (estado.animacao === 'falar') {
          cabecaRot[0] = Math.sin(estado.tempo * 9.0) * 0.05;
        }

        const cabecaPos = [
          corpoPos[0] + cabecaOffset[0],
          corpoPos[1] + cabecaOffset[1],
          corpoPos[2] + cabecaOffset[2]
        ];

        adicionarElipsoide3D(listaFaces, corpoPos, corpoRot, [0.34 * prop.baseLargura, 0.38, 0.32 * prop.baseProfundidade], peloBase, prop.opacidadeCorpo, cam, luzDir, 16, 12, estiloPeloSuave);
        adicionarElipsoide3D(listaFaces, [corpoPos[0], corpoPos[1] - 0.02, corpoPos[2] + prop.barrigaRecuoZ], corpoRot, [0.24 * prop.baseLargura, 0.28, 0.20 * prop.baseProfundidade], peloClaro, prop.opacidadeCorpo, cam, luzDir, 14, 10, estiloPeloSuave);

        for (const lado of [-1, 1]) {
          let pataRotX = 0;
          let pataPosY = corpoPos[1] - 0.34;
          if (estado.animacao === 'acenar' && lado === 1) {
            pataRotX = -1.6 + Math.sin(estado.tempo * 10) * 0.35;
            pataPosY = corpoPos[1] + 0.08;
          } else if (estado.animacao === 'dancar') {
            pataRotX = Math.sin(estado.tempo * 5 + lado) * 0.45;
          }
          adicionarElipsoide3D(listaFaces, [corpoPos[0] + lado * 0.18 * prop.baseLargura, pataPosY, corpoPos[2] + 0.08], [pataRotX, 0, 0], [0.095, 0.16, 0.105], peloClaro, prop.opacidadeCorpo, cam, luzDir, 12, 10, estiloPeloSuave);
        }

        const caudaPos = [corpoPos[0], corpoPos[1] - 0.16, corpoPos[2] - 0.34];
        adicionarElipsoide3D(listaFaces, caudaPos, caudaRot, [0.065, 0.28, 0.065], peloBase, prop.opacidadeCorpo, cam, luzDir, 12, 10, estiloPeloSuave);

        adicionarElipsoide3D(listaFaces, cabecaPos, cabecaRot, [0.33, 0.29, 0.31], peloBase, 1.0, cam, luzDir, 18, 14, estiloPeloSuave);

        for (const lado of [-1, 1]) {
          const earLocal = [lado * 0.21, 0.28, 0.02];
          const earRot = [cabecaRot[0] + 0.1, cabecaRot[1], cabecaRot[2] - lado * 0.22];
          const earMundo = transformarMundo(earLocal, cabecaPos, cabecaRot, [1, 1, 1]);
          adicionarElipsoide3D(listaFaces, earMundo, earRot, [0.11, 0.17, 0.08], peloBase, 1.0, cam, luzDir, 12, 10, estiloPeloSuave);

          const innerLocal = [lado * 0.21, 0.27, 0.055];
          const innerMundo = transformarMundo(innerLocal, cabecaPos, cabecaRot, [1, 1, 1]);
          adicionarElipsoide3D(listaFaces, innerMundo, earRot, [0.065, 0.11, 0.04], orelhaInterna, 1.0, cam, luzDir, 12, 10, estiloPeloSuave);
        }

        desenharTabuleiroEPecas3D(listaFaces, cam, luzDir);

        listaFaces.sort(function (a, b) { return b.profundidade - a.profundidade; });
        for (const f of listaFaces) {
          f.draw();
        }

        desenharRostoFrontalMittens(cabecaPos, cabecaRot, prop, cam);

        if (estado.tempoLaser > 0) {
          const olhar = calcularAngulosOlhar();
          for (const lado of [-1, 1]) {
            const pOrigem = projetarPonto(transformarMundo([lado * 0.145 + olhar.ox * 0.02, 0.025 + olhar.oy * 0.02, 0.34], cabecaPos, cabecaRot, [1, 1, 1]), cam);
            const pFim = projetarPonto(transformarMundo([lado * 0.22 + olhar.ox * 0.55, -0.15 + olhar.oy * 0.45, 2.2], cabecaPos, cabecaRot, [1, 1, 1]), cam);
            if (pOrigem && pFim) {
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(pOrigem.x, pOrigem.y);
              ctx.lineTo(pFim.x, pFim.y);
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.88)';
              ctx.lineWidth = Math.max(3, 6 * (pOrigem.escala * 0.12));
              ctx.lineCap = 'round';
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(pOrigem.x, pOrigem.y);
              ctx.lineTo(pFim.x, pFim.y);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = Math.max(1.2, 2.2 * (pOrigem.escala * 0.12));
              ctx.stroke();
              ctx.restore();
            }
          }
        }

        for (const pt of estado.particulas) {
          const pProj = projetarPonto([pt.x, pt.y, pt.z], cam);
          if (pProj) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, pt.vida / pt.maxVida);
            ctx.beginPath();
            ctx.arc(pProj.x, pProj.y, Math.max(2, 4.5 * (pProj.escala * 0.12)), 0, Math.PI * 2);
            ctx.fillStyle = '#ef4444';
            ctx.fill();
            ctx.restore();
          }
        }

        ctx.restore();
      }

      // =====================================================================
      // 5. CONTROLES DE CÂMERA (360° ARRASTO, TOQUE, PINÇA, RODA, DUPLO CLIQUE)
      // =====================================================================
      let ponteiroAtivo = false;
      let ultimoX = 0;
      let ultimoY = 0;
      let moveuDuranteClique = false;
      let distPinçaInicial = null;
      let distCamInicial = null;

      function obterPosCanvas(ev) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ev.clientX - rect.left,
          y: ev.clientY - rect.top
        };
      }

      canvas.addEventListener('pointerdown', function (ev) {
        garantirAudioContexto();
        ponteiroAtivo = true;
        moveuDuranteClique = false;
        const pos = obterPosCanvas(ev);
        ultimoX = pos.x;
        ultimoY = pos.y;
      });

      window.addEventListener('pointermove', function (ev) {
        const pos = obterPosCanvas(ev);
        estado.cursorNormX = Math.max(-1, Math.min(1, (pos.x / Math.max(1, larguraCanvas)) * 2 - 1));
        estado.cursorNormY = Math.max(-1, Math.min(1, (pos.y / Math.max(1, alturaCanvas)) * 2 - 1));

        if (!ponteiroAtivo) return;
        const dx = pos.x - ultimoX;
        const dy = pos.y - ultimoY;
        if (Math.hypot(dx, dy) > 4) {
          moveuDuranteClique = true;
        }
        ultimoX = pos.x;
        ultimoY = pos.y;

        estado.alvoYaw += dx * 0.0085;
        estado.alvoPitch = Math.max(-1.15, Math.min(1.25, estado.alvoPitch + dy * 0.0075));
      });

      window.addEventListener('pointerup', function (ev) {
        if (!ponteiroAtivo) return;
        ponteiroAtivo = false;

        if (!moveuDuranteClique && ev.target === canvas) {
          const pos = obterPosCanvas(ev);
          tratarCliqueXadrez(pos.x, pos.y);
        }
      });

      canvas.addEventListener('wheel', function (ev) {
        ev.preventDefault();
        const delta = ev.deltaY > 0 ? 0.28 : -0.28;
        estado.alvoDistancia = Math.max(1.15, Math.min(9.5, estado.alvoDistancia + delta));
      }, { passive: false });

      canvas.addEventListener('touchstart', function (ev) {
        if (ev.touches && ev.touches.length === 2) {
          const t0 = ev.touches[0];
          const t1 = ev.touches[1];
          distPinçaInicial = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          distCamInicial = estado.alvoDistancia;
        }
      }, { passive: true });

      canvas.addEventListener('touchmove', function (ev) {
        if (ev.touches && ev.touches.length === 2 && distPinçaInicial) {
          const t0 = ev.touches[0];
          const t1 = ev.touches[1];
          const atual = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          if (atual > 10) {
            const fator = distPinçaInicial / atual;
            estado.alvoDistancia = Math.max(1.15, Math.min(9.5, distCamInicial * fator));
          }
        }
      }, { passive: true });

      canvas.addEventListener('touchend', function (ev) {
        if (!ev.touches || ev.touches.length < 2) {
          distPinçaInicial = null;
          distCamInicial = null;
        }
      });

      canvas.addEventListener('dblclick', function () {
        const alvoPreset = estado.xadrezAtivo ? CAMERA_XADREZ : CAMERA_NORMAL;
        aplicarPresetCamera(alvoPreset);
        mostrarBalao('🎯 Câmera recentrada!', 1500);
      });

      // =====================================================================
      // 6. MONTAGEM DA INTERFACE E INICIALIZAÇÃO IMEDIATA (0 MS)
      // =====================================================================
      function montarControles() {
        const divEmocoes = document.getElementById('botoes-emocoes');
        const divAnimacoes = document.getElementById('botoes-animacoes');
        const divOlhar = document.getElementById('botoes-olhar');
        const divAlimentos = document.getElementById('botoes-alimentos');

        EMOCOES.forEach(function (emo) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-item';
          btn.dataset.id = emo.id;
          btn.textContent = emo.emoji + ' ' + emo.label;
          btn.addEventListener('click', function () {
            garantirAudioContexto();
            definirEmocao(emo.id);
          });
          divEmocoes.appendChild(btn);
        });

        ANIMACOES.forEach(function (ani) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-item';
          btn.dataset.id = ani.id;
          btn.textContent = ani.emoji + ' ' + ani.label;
          btn.addEventListener('click', function () {
            garantirAudioContexto();
            definirAnimacao(ani.id);
          });
          divAnimacoes.appendChild(btn);
        });

        const btnLaser = document.createElement('button');
        btnLaser.type = 'button';
        btnLaser.className = 'btn-item btn-laser-destaque';
        btnLaser.textContent = '⚡ Soltar Laser';
        btnLaser.addEventListener('click', function () {
          garantirAudioContexto();
          soltarLaserMittens();
        });
        divAnimacoes.appendChild(btnLaser);

        MODOS_OLHAR.forEach(function (modo) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-item';
          btn.dataset.id = modo.id;
          btn.textContent = modo.emoji + ' ' + modo.label;
          btn.addEventListener('click', function () {
            estado.modoOlhar = modo.id;
            atualizarResumoUI();
          });
          divOlhar.appendChild(btn);
        });

        ALIMENTOS.forEach(function (alim) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-item';
          btn.textContent = alim.emoji + ' ' + alim.label;
          btn.addEventListener('click', function () {
            garantirAudioContexto();
            estado.saciedade = Math.min(100, estado.saciedade + alim.ganho);
            definirEmocao('feliz');
            tocarSomGraveProcedural(0.45, 74);
            mostrarBalao(alim.fala, 2000);
            atualizarResumoUI();
          });
          divAlimentos.appendChild(btn);
        });

        document.querySelectorAll('.aba-btn[data-aba]').forEach(function (abaBtn) {
          abaBtn.addEventListener('click', function () {
            const alvoId = abaBtn.dataset.aba;
            document.querySelectorAll('.aba-btn[data-aba]').forEach(function (b) {
              b.classList.toggle('ativa', b.dataset.aba === alvoId);
            });
            document.querySelectorAll('.secao-aba').forEach(function (sec) {
              sec.classList.toggle('ativa', sec.id === 'secao-' + alvoId);
            });
          });
        });

        document.getElementById('btn-recentrar').addEventListener('click', function () {
          aplicarPresetCamera(estado.xadrezAtivo ? CAMERA_XADREZ : CAMERA_NORMAL);
          mostrarBalao('🎯 Câmera recentrada!', 1400);
        });

        document.getElementById('btn-tema').addEventListener('click', function () {
          estado.temaEscuro = !estado.temaEscuro;
          atualizarResumoUI();
        });

        document.getElementById('btn-comecar-xadrez').addEventListener('click', function () {
          garantirAudioContexto();
          comecarXadrez();
        });

        document.getElementById('btn-sair-xadrez').addEventListener('click', function () {
          sairDoXadrez();
        });

        document.getElementById('btn-nova-partida-xadrez').addEventListener('click', function () {
          garantirAudioContexto();
          reiniciarPartidaXadrez();
        });

        document.getElementById('btn-falar-texto').addEventListener('click', function () {
          const inp = document.getElementById('input-texto-voz');
          falarTextoMittens(inp ? inp.value : 'Miau! Voz grave!');
        });

        document.getElementById('input-texto-voz').addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            falarTextoMittens(ev.target.value);
          }
        });
      }

      montarControles();
      atualizarResumoUI();
      atualizarStatusXadrezUI();

      // Renderização síncrona imediata no frame 0 (0 ms)
      renderizarCena(0.016);

      let ultimoTimestamp = performance.now();
      function loopPrincipal(agora) {
        const dt = Math.max(0.001, Math.min(0.05, (agora - ultimoTimestamp) / 1000));
        ultimoTimestamp = agora;
        try {
          renderizarCena(dt);
        } catch (err) {
          exibirBannerErro(err && err.message ? err.message : String(err));
        }
        requestAnimationFrame(loopPrincipal);
      }
      requestAnimationFrame(loopPrincipal);

      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
          if (window.location.protocol === 'https:' || window.location.protocol === 'http:') { navigator.serviceWorker.register('./sw.js').catch(function () {}); }
        });
      }
    })();
