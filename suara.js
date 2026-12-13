/* Suara English studio: pilih suara terbaik, kecepatan, baca per kalimat/kata/huruf, panduan cara baca. */
(() => {
  const TS = window.speechSynthesis;
  const get = () => {
    try {
      return JSON.parse(localStorage.getItem('bl_voice')) || {};
    } catch (e) {
      return {};
    }
  };
  const set = (k, v) => {
    const o = get();
    o[k] = v;
    try {
      localStorage.setItem('bl_voice', JSON.stringify(o));
    } catch (e) {}
  };
  const english = () => (TS ? TS.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang)) : []);
  const score = (v) =>
    (/natural|neural|premium|enhanced/i.test(v.name) ? 8 : 0) +
    (/google|siri|samantha|daniel|aria|jenny/i.test(v.name) ? 4 : 0) +
    (/en[-_]US/i.test(v.lang) ? 3 : /en[-_]GB/i.test(v.lang) ? 2 : 0) -
    (/compact|espeak|eloquence/i.test(v.name) ? 10 : 0);
  const best = () => english().sort((a, b) => score(b) - score(a));
  let queue = [];
  function speak(parts, rate, note, fail) {
    if (!TS) {
      if (note) note.textContent = fail;
      return false;
    }
    if (!parts.length) return false;
    try {
      if (TS.speaking || TS.pending) TS.cancel();
      TS.resume();
      const v = best().find((x) => x.name === get().name) || best()[0];
      queue = parts.map((t) => {
        const u = new SpeechSynthesisUtterance(t);
        u.lang = v ? v.lang.replace('_', '-') : 'en-US';
        if (v) u.voice = v;
        u.rate = rate * (get().speed || 1);
        u.volume = 1;
        u.onstart = () => {
          if (note) note.textContent = '';
        };
        u.onerror = (e) => {
          if (note && e.error !== 'interrupted' && e.error !== 'canceled') note.textContent = fail;
        };
        return u;
      });
      queue.forEach((u) => TS.speak(u));
      let ok = false;
      const first = queue[0];
      if (first) {
        const s = first.onstart;
        first.onstart = () => {
          ok = true;
          s();
        };
        setTimeout(() => {
          if (!ok && !TS.speaking && queue[0] === first && note) note.textContent = fail;
        }, 2500);
      }
      return true;
    } catch (e) {
      if (note) note.textContent = fail;
      return false;
    }
  }
  const sentences = (t) => (String(t || '').match(/[^.!?]+[.!?]*/g) || []).map((s) => s.trim()).filter(Boolean);
  const B = {};
  `afford=e-FORD|decide=di-SAID|forgive=fer-GIV|hurry=HAR-i|invite=in-VAIT|journey=JER-ni|mention=MEN-syen|notice=NOU-tis|prefer=pri-FER|receipt=ri-SIIT|several=SEV-rel|though=dhou|whole=houl|worth=werth|yet=yet|achieve=e-CIIV|improve=im-PRUUV|require=ri-KWAI-er|consider=ken-SID-er|avoid=e-VOID|maintain=mein-TEIN|provide=pre-VAID|increase=in-KRIIS|reduce=ri-DYUUS|develop=di-VEL-ep|solve=solv|explain=ik-SPLEIN|borrow=BOR-ou|lend=lend|schedule=SKE-juul|deadline=DED-lain|assignment=e-SAIN-ment|knowledge=NOL-ij|behavior=bi-HEIV-yer|opportunity=op-er-TYUU-ni-ti|challenge=CAL-inj|evidence=EV-i-dens|purpose=PER-pes|available=e-VEIL-e-bel|accurate=AK-yu-ret|efficient=i-FISY-ent|confident=KON-fi-dent|curious=KYUR-i-es|stubborn=STAB-ern|reliable=ri-LAI-e-bel|although=ol-DHOU|therefore=DHEHR-for|however=hau-EV-er|meanwhile=MIIN-wail|eventually=i-VEN-cu-e-li|rarely=REHR-li|recently=RII-sent-li|struggle=STRAG-el|figure out=FIG-yer aut|give up=giv ap|look forward to=luk FOR-werd tu|run out of=ran aut ev|accept=ek-SEPT|refuse=ri-FYUUZ|admit=ed-MIT|deny=di-NAI|suggest=seg-JEST|recommend=rek-e-MEND|prevent=pri-VENT|allow=e-LAU|expect=ik-SPEKT|prepare=pri-PEHR|compare=kem-PEHR|describe=di-SKRAIB|discover=dis-KAV-er|involve=in-VOLV|depend=di-PEND|belong=bi-LONG|remind=ri-MAIND|apologize=e-POL-e-jaiz|complain=kem-PLEIN|encourage=in-KER-ij|attempt=e-TEMPT|advantage=ed-VAN-tij|disadvantage=dis-ed-VAN-tij|requirement=ri-KWAI-er-ment|environment=in-VAI-ren-ment|experience=ik-SPIR-i-ens|improvement=im-PRUUV-ment|decision=di-SIZH-en|solution=se-LUU-syen|issue=ISY-uu|feature=FII-cer|device=di-VAIS|network=NET-werk|storage=STOR-ij|failure=FEIL-yer|success=sek-SES|effort=EF-ert|habit=HAB-it|skill=skil|goal=goul|brave=breiv|shy=syai|generous=JEN-er-es|selfish=SEL-fisy|patient=PEI-syent|careless=KEHR-les|crowded=KRAU-did|empty=EMP-ti|ancient=EIN-syent|modern=MOD-ern|expensive=ik-SPEN-siv|affordable=e-FOR-de-bel|complicated=KOM-pli-kei-tid|obvious=OB-vi-es|rare=rehr|common=KOM-en|urgent=ER-jent|temporary=TEM-pe-reh-ri|permanent=PER-me-nent|unless=en-LES|whereas=wehr-AZ|besides=bi-SAIDZ|otherwise=ADH-er-waiz|instead=in-STED|almost=OL-moust|already=ol-RED-i|still=stil|enough=i-NAF|call off=kol of|put off=put of|find out=faind aut|carry on=KEH-ri on|turn down=tern daun|look after=luk AF-ter|get along=get e-LONG|set up=set ap`
    .split('|')
    .forEach((x) => {
      const [w, c] = x.split('=');
      B[w] = c;
    });
  window.BLSpeak = {
    say: (t, r, note, fail) => speak(sentences(t), r || 0.9, note, fail),
    words: (t) =>
      speak(
        t
          .replace(/[^A-Za-z' -]/g, '')
          .split(/\s+/)
          .filter(Boolean),
        0.7,
      ),
    spell: (t) => speak([...t.toUpperCase().replace(/[^A-Z]/g, '')], 0.7),
    guide: (w) => (B[w] ? 'Cara baca: ' + B[w] + ' (huruf besar = tekanan)' : ''),
    panel(host) {
      if (!TS) return;
      const box = document.createElement('div');
      box.className = 'row';
      const add = (label, fn) => {
        const s = document.createElement('select');
        s.setAttribute('aria-label', label);
        s.onchange = () => fn(s.value);
        box.append(s);
        return s;
      };
      const voice = add('Suara Inggris', (v) => {
        set('name', v);
        this.say('This is my voice.');
      });
      const speed = add('Kecepatan', (v) => set('speed', +v));
      [
        ['1', 'Kecepatan normal'],
        ['0.8', 'Pelan'],
        ['0.65', 'Sangat pelan'],
      ].forEach(([v, t]) => speed.add(new Option(t, v)));
      speed.value = String(get().speed || 1);
      const fill = () => {
        voice.textContent = '';
        voice.add(new Option('Suara otomatis (terbaik)', ''));
        best().forEach((v) => voice.add(new Option(v.name + ' (' + v.lang + ')', v.name)));
        voice.value = get().name || '';
        if (voice.selectedIndex < 0) voice.selectedIndex = 0;
      };
      fill();
      TS.addEventListener && TS.addEventListener('voiceschanged', fill);
      host.append(box);
    },
  };
})();
