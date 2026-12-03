/* Ditado por voz nos campos de texto (cadastros, anúncios, mensagens). Recurso do próprio navegador.
   Um único microfone flutuante aparece ao focar um campo elegível — não altera o layout existente.
   Fora: senha, e-mail, telefone, números, datas, documentos (CPF/CNPJ/IBAN…), códigos e campos marcados data-sem-mic. */
(function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;                                   // sem suporte: nada aparece
  const TX = {
    pt: { ouvir: 'Ditar por voz', parar: 'Parar ditado', erro: 'Não consegui ouvir. Verifique a permissão do microfone.' },
    en: { ouvir: 'Dictate', parar: 'Stop dictation', erro: 'Could not hear you. Check microphone permission.' },
    es: { ouvir: 'Dictar por voz', parar: 'Detener dictado', erro: 'No pude escucharte. Revisa el permiso del micrófono.' },
    ar: { ouvir: 'إملاء صوتي', parar: 'إيقاف الإملاء', erro: 'تعذّر السماع. تحقق من إذن الميكروفون.' }
  };
  const LANG = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-SA' };
  const idioma = () => { try { return localStorage.getItem('wg-idioma') || 'pt'; } catch (_) { return 'pt'; } };
  const tx = k => (TX[idioma()] || TX.pt)[k];
  const TIPOS_OK = ['text', 'search', ''];
  const NOME_NO = /senha|password|cpf|cnpj|iban|swift|doc|codigo|code|cep|zip|email|mail|tel|phone|cvv|token|otp|pin|matric|cartao|card|pix/i;

  function elegivel(el) {
    if (!el || el.disabled || el.readOnly || el.hasAttribute('data-sem-mic')) return false;
    if (el.closest('[data-sem-mic]')) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName !== 'INPUT') return false;
    if (!TIPOS_OK.includes((el.getAttribute('type') || '').toLowerCase())) return false;
    if (NOME_NO.test((el.name || '') + ' ' + (el.id || '') + ' ' + (el.autocomplete || ''))) return false;
    if (el.inputMode && /numeric|decimal|tel|email/.test(el.inputMode)) return false;
    const r = el.getBoundingClientRect(); return r.width >= 120 && r.height > 0;
  }

  let btn, alvo = null, rec = null;
  function criar() {
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'mic-flutuante'; btn.hidden = true;
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12h-2Z"/></svg>';
    btn.addEventListener('mousedown', e => e.preventDefault());      // não tira o foco do campo
    btn.addEventListener('click', alternar);
    document.body.appendChild(btn);
  }
  function posicionar() {
    if (!alvo || !btn) return;
    const r = alvo.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { btn.hidden = true; return; }
    btn.hidden = false;
    const rtl = document.documentElement.dir === 'rtl' || getComputedStyle(alvo).direction === 'rtl';
    const y = alvo.tagName === 'TEXTAREA' ? r.bottom - 32 : r.top + (r.height - 28) / 2;
    btn.style.top = Math.round(y) + 'px';
    btn.style.left = Math.round(rtl ? r.left + 6 : r.right - 34) + 'px';
    btn.title = btn.ariaLabel = tx(rec ? 'parar' : 'ouvir');
  }
  function parar() { if (rec) { try { rec.stop(); } catch (_) {} } }
  function alternar() {
    if (rec) { parar(); return; }
    if (!alvo) return;
    const campo = alvo, base = campo.value;
    rec = new SR(); rec.lang = LANG[idioma()] || 'pt-BR'; rec.interimResults = true; rec.continuous = true;
    let final = '';
    rec.onstart = () => { btn.classList.add('gravando'); posicionar(); };
    rec.onresult = e => {
      let parcial = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t; else parcial += t;
      }
      const sep = base && !/\s$/.test(base) ? ' ' : '';
      campo.value = base + sep + (final + parcial).trimStart();
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    };
    rec.onerror = ev => { if (ev.error !== 'no-speech' && ev.error !== 'aborted') alert(tx('erro')); };
    rec.onend = () => {
      rec = null; btn.classList.remove('gravando');
      campo.dispatchEvent(new Event('change', { bubbles: true })); posicionar();
    };
    try { rec.start(); } catch (_) { rec = null; }
  }
  document.addEventListener('focusin', e => {
    if (!btn) criar();
    if (e.target === btn) return;
    if (elegivel(e.target)) { alvo = e.target; posicionar(); }
    else if (!rec) { alvo = null; btn.hidden = true; }
  });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!rec && document.activeElement !== alvo) { btn && (btn.hidden = true); alvo = null; }
  }, 200));
  addEventListener('scroll', posicionar, true); addEventListener('resize', posicionar);
})();
