// Gray Zones Mapper v2 · versión de prueba.
// Matriz con el criterio «sin decidir» y diario de elementos por lente.
// Reglas: propuesta-matriz-diario v2.3 (§2, §3.4 bis, §3.6 bis, §4, §5). Sin IA y sin servidor:
// los mapas se guardan solo en este navegador (IndexedDB, ver db.js).
(function () {
  'use strict';
  var K = ['OR', 'OW', 'UN', 'CO'];
  var GROUP = { OR: 'know', UN: 'know', OW: 'struct', CO: 'struct' };
  var PAIR = { OR: 'UN', UN: 'OR', OW: 'CO', CO: 'OW' };
  var NAMES = { OR: 'Over-reliance', OW: 'Ownership', UN: 'Uncertainty', CO: 'Constraints' };
  var ICON = ['○', '◔', '◑', '●'];
  var MAX_ELEMS = 200, MAX_TXT = 300;

  /* ===== Textos ES / EN (pendientes de revisión) ===== */
  var T = {
    es: {
      badge: 'v2 · versión de prueba', theme: 'Claro / oscuro', legal: 'Aviso legal y privacidad',
      intro: 'Piensa en <strong>una decisión concreta</strong>. En cada lente, la pregunta te ayuda a <strong>encontrar</strong> cosas; la cifra dice cuánto queda <strong>sin decidir</strong>. No cuenta cuántas cosas encuentras, sino si están decididas. <strong>Crítico</strong> = si falla, tumba la decisión.',
      titleLabel: 'Decisión que vas a mapear (opcional)', titleHint: 'Solo en tu dispositivo y en la ficha. Nunca va en el enlace. Usa roles, no nombres de personas.',
      modeLabel: 'Modo', modeQ: 'Rápido (a ojo)', modeD: 'Con diario',
      helpQ: 'Rápido: eliges la cifra de cada lente leyendo los criterios. Unos 2 minutos.',
      helpD: 'Con diario: apuntas cada cosa que encuentras, con su decisión y su dueño, y la cifra de la lente sale sola.',
      fogBefore: 'Niebla antes de mapear (opcional): ¿cuánta sientes ahora?', fogAfter: 'Niebla después de mapear (opcional)',
      fogScale: '1 = lo veo claro · 7 = no veo nada. Es una sensación: no entra en el código.',
      myMaps: 'Mis mapas (guardados en este dispositivo)', newMap: 'Nuevo mapa', open: 'Abrir', delMap: 'Borrar',
      exportAll: 'Exportar (JSON)', importF: 'Importar (JSON)', wipe: 'Borrar todo', history: 'Historial de este mapa',
      restore: 'Restaurar', noMaps: 'Todavía no hay mapas guardados.', noHist: 'Sin versiones guardadas. Se guarda una al imprimir la ficha o con «Guardar versión».',
      storeNote: 'Se guarda solo en este navegador y este dispositivo; nadie más lo ve. Exporta si quieres una copia o pasarlo a otro dispositivo.',
      noStore: 'Este navegador no permite guardar (¿modo privado?). Puedes usar la herramienta, pero no se guardará nada.',
      wipeConfirm: '¿Borrar todos los mapas e historiales de este dispositivo? No se puede deshacer.',
      delConfirm: '¿Borrar este mapa y su historial? No se puede deshacer.', restoreConfirm: '¿Sustituir el mapa abierto por esta versión?',
      importOk: 'Importados: {n} mapas.', importBad: 'El archivo no es una exportación válida de Gray Zones Mapper.',
      versionSaved: 'Versión guardada.', untitled: '(sin título)', curMark: 'abierto',
      seeFicha: 'Ver ficha', copy: 'Copiar enlace', saveVersion: 'Guardar versión', copied: 'Enlace copiado.', copyFail: 'No se pudo copiar. Copia el enlace de la barra de direcciones.',
      print: 'Imprimir / Guardar PDF', close: 'Cerrar', seeResult: 'Ver resultado',
      noteLabel: 'Una línea: qué has visto y qué has decidido (opcional; sin nombres de personas)',
      star: 'Revisado: no hay nada relevante en esta lente. Anota por qué en la línea.',
      critRef: 'Criterios (la cifra se calcula con tu lista):',
      look: '¿Has mirado? Falta esta lente.', sc: 'Sin consenso (se usa la cifra más alta del rango).',
      know: 'CONOCIMIENTO', struct: 'ESTRUCTURA', knowS: 'CONOC.', structS: 'ESTRUCT.',
      axis: { OR: 'eje vertical derecho', OW: 'eje horizontal superior', UN: 'eje vertical izquierdo', CO: 'eje horizontal inferior' },
      gl: { OR: 'sobreconfianza', OW: 'responsabilidad', UN: 'incertidumbre', CO: 'limitaciones' },
      q: { OR: '¿Qué elementos críticos estamos dando por sentado que funcionarán según lo previsto?',
        OW: '¿Qué fronteras entre sistemas necesitan dueño y no lo tienen?',
        UN: '¿Qué zonas de incertidumbre estamos asumiendo sin escrutinio?',
        CO: '¿Qué límites afectarán a nuestro juicio?' },
      c: { OR: ['Lo que damos por sentado tiene plan B, o lo aceptamos sabiendo qué pasaría si fallase.', 'Hay cosas que damos por sentadas sin decidir qué hacer si fallan; ninguna es crítica.', 'Hay al menos un elemento crítico que damos por sentado, sin decidir.'],
        OW: ['Las fronteras que hemos visto tienen un dueño designado (un rol, no un nombre) que lo sabe.', 'Hay fronteras sin dueño claro; ninguna es crítica.', 'Hay al menos una frontera crítica sin dueño, o con dos que creen que es cosa del otro.'],
        UN: ['Las incertidumbres encontradas tienen decisión: se reducen (con una acción) o se aceptan conscientemente.', 'Hay incertidumbres sin decidir si se reducen o se aceptan; ninguna es crítica.', 'Hay al menos una incertidumbre crítica sin decidir.'],
        CO: ['Los límites encontrados están mitigados o aceptados.', 'Hay límites sin decidir qué hacer con ellos; ninguno es crítico.', 'Hay al menos un límite crítico (p. ej., una fecha imposible) sin mitigar ni aceptar.'] },
      ex: { OR: 'p. ej., «La exportación del CRM antiguo funcionará como siempre.»', OW: 'p. ej., «Nadie ha dicho quién aprueba el paso a producción.»', UN: 'p. ej., «No sabemos si el proveedor entrega en marzo.»', CO: 'p. ej., «Entrega el viernes y falta una persona del equipo.»' },
      addEl: '+ Añadir elemento', elText: 'Qué es', elTextPh: 'Una frase concreta, con roles y sin nombres',
      elCrit: 'Crítico: si falla, tumba la decisión', elDec: 'Decisión', decNone: 'Sin decidir', decReduce: 'Reducir (con una acción)', decMitigate: 'Mitigar (plan B)', decAccept: 'Aceptar conscientemente',
      elOwner: 'Dueño (un rol)', elOwnerPh: 'p. ej., yo, responsable de sistemas', elFail: 'Si falla, ¿qué pasa?', elAction: 'Acción y fecha (opcional)',
      elCascade: 'Efecto cascada: arrastra a otras cosas', elCascadeWhat: '¿Qué arrastra?', del: 'Quitar',
      stDec: 'decidido', stPend: 'pendiente', stCrit: 'crítico sin decidir',
      missing: 'Para darlo por decidido falta: {list}.', fDec: 'la decisión', fOwner: 'el dueño', fFail: 'qué pasa si falla',
      reviewed: 'Revisado: no hay nada relevante en esta lente', reviewedWhy: 'Por qué (una línea)',
      noElems: 'Aún no hay elementos en esta lente.', computed: 'Cifra de la lente: {v}', computedNone: 'Sin cifra: apunta algo o márcala como revisada.',
      bands: ['Despejado', 'Gris claro', 'Gris oscuro', 'Niebla'], toConfirm: 'Por confirmar', provisional: 'provisional',
      v0: 'Todo lo que has visto tiene decisión y dueño.',
      vTC: 'Has puntuado 1111 a ojo. Revísalo lente a lente antes de darlo por despejado.',
      v1: 'Hay pendientes, ninguno crítico. Sigue, pero ciérralos con fecha.',
      v2: 'Hay algo crítico sin decidir en {l}. No avances en eso sin decidirlo.',
      v3: 'Varias cosas críticas sin decidir. Para a decidir antes de comprometerte.',
      vEmpty: 'Elige una cifra por lente (o apunta elementos) y el mapa se dibuja solo.',
      incOnly: 'Incompleto · {falta} {list}.', incProv: 'Incompleto · al menos {band} (provisional). Falta mirar {list}.', falta1: 'falta', falta2: 'faltan',
      hLevel: 'I · Nivel', hBal: 'II · Balance', hFoco: 'III · Foco',
      sum: '{s} de 12 (la suma informa; la banda la decide la peor lente).',
      balK: 'Pesa el <b>conocimiento</b> (conocimiento {k} · estructura {s}).', balS: 'Pesa la <b>estructura</b> (conocimiento {k} · estructura {s}).', balE: '<b>Equilibrado</b> (conocimiento {k} · estructura {s}).',
      balTag: 'Lectura de trabajo, por comprobar con casos reales.', balNo: 'Se calcula cuando las cuatro lentes tienen cifra.',
      fFirst: '<b>Primero:</b> mira {list}.', fProv: '<b>De lo ya puntuado (provisional):</b> la cifra más alta es {list} ({n}).',
      fCritAlready: 'Ya hay algo crítico sin decidir en {l}, aunque falte mirar {m}.',
      fTC: '<b>Primero:</b> revisa lente a lente. Empieza por {l}: escribe una línea con lo que has visto y decidido, o márcala como revisada sin elementos.',
      f0: '<b>Sin prioridad:</b> todo lo que has visto tiene decisión y dueño.', f0star: '<b>Revisa</b> las lentes marcadas sin elementos: {list}.',
      f1: '<b>Prioridad:</b> {list} (2): hay pendientes, ninguno crítico. Ciérralos con fecha.',
      f3: '<b>Prioridad:</b> {list} (3): hay algo crítico sin decidir. Decídelo antes de seguir.',
      fCritList: 'Críticos sin decidir:', fPendList: 'Pendientes por cerrar:', owner: 'dueño', ifFails: 'si falla', cascade: 'efecto cascada', noOwner: 'sin dueño',
      secS: '<b>Además</b> <span class="tag">(hipótesis)</span>: la estructura está desalineada.', secK: '<b>Además</b> <span class="tag">(hipótesis)</span>: el conocimiento está desalineado.', secB: '<b>Además</b> <span class="tag">(hipótesis)</span>: hay desajuste en los dos grupos.',
      secL: ' Mira por qué {l} ({a}) no va a la par de {p} ({b}).',
      recta: { horizontal: 'Recta horizontal', vertical: 'Recta vertical', inclined: 'Recta inclinada', point: 'Un solo punto' },
      v1Banner: 'Este código usa la escala anterior («cuantas más cosas encuentres»). Con la escala v2 las cifras significan otra cosa, así que no lo abrimos como si fuera nuevo.',
      rescore: 'Puntuar de nuevo con la escala v2', example: 'Ver un ejemplo', badCode: 'No reconocemos el código del enlace.', startEmpty: 'Empezar vacía',
      fromLink: 'Mapa abierto desde un enlace. No se guarda hasta que cambies algo.', fromLinkD: 'Mapa abierto desde un enlace con diario. El diario de quien lo envió no viaja en el enlace: aquí ves solo las cifras. No se guarda hasta que cambies algo.',
      fbTitle: '¿Te ha servido? (opcional, 30 segundos)',
      fbIntro: 'Se envían solo tu código, el modo, la niebla (si la marcaste) y tus respuestas. No pedimos email ni nombre, y no usamos cookies. Por favor, no escribas nombres de personas ni datos confidenciales en el comentario.',
      fq1: '1. ¿El mapa te ha hecho ver algo que no veías?', fq2: '2. ¿Has decidido algo que antes estaba sin decidir?', fq3: '3. ¿La recta y el Balance te han dicho algo útil?', fq4: '4. Comentario (opcional)',
      yes: 'Sí', no: 'No', abit: 'Un poco', notUnderstood: 'No lo he entendido', send: 'Enviar',
      fbCode: 'Se enviará el código: {c}', fbNoCode: 'Aún no hay código: se enviará vacío.', fbOk: 'Gracias. Recibido.', fbErr: 'No se ha podido enviar. Inténtalo más tarde.',
      howTitle: 'Cómo se lee',
      howBody: '<p><b>Criterio común:</b> 1 = todo lo encontrado está decidido · 2 = hay pendientes · 3 = hay algo crítico sin decidir. Decidir es reducir (con una acción), mitigar (plan B) o aceptar conscientemente, y necesita un dueño (un rol).</p><p><b>Con diario,</b> un elemento está decidido si tiene decisión y dueño (y, si es crítico, qué pasa si falla). La cifra de la lente sale sola: algún crítico sin decidir = 3; algún pendiente = 2; todo decidido = 1.</p><p><b>El mapa:</b> el punto 1 cruza Ownership (horizontal) con Over-reliance (vertical); el punto 2 cruza Constraints con Uncertainty. «ok» abajo a la izquierda; «No» arriba a la derecha. La diagonal punteada es el camino de mitigación.</p><p><b>Bandas:</b> manda la peor lente. Ningún 3 y algún 2 = Gris claro; un 3 = Gris oscuro; dos o más 3 = Niebla. Un 1111 puntuado a ojo queda «Por confirmar» hasta revisar cada lente con una línea.</p><p><b>Balance y recta</b> son hipótesis de trabajo: conocimiento (Over-reliance, Uncertainty) frente a estructura (Ownership, Constraints). Están por comprobar con casos reales.</p><p>1* = revisado sin elementos.</p>',
      foot1: 'Heurística para ordenar la conversación, no una medida: mide si hay decisión, no si es buena. No evalúa a personas.',
      foot2: 'Sin inteligencia artificial. Tus mapas se guardan solo en este navegador. Si envías el feedback, se guardan el código y tus respuestas, sin datos personales.',
      mapAria: 'Mapa. {p1} {p2}', p1: 'Punto 1: Ownership {x}, Over-reliance {y}.', p2: 'Punto 2: Constraints {x}, Uncertainty {y}.', noPts: 'Sin puntos todavía.', mit: 'mitigación',
      fichaT: 'GRAY ZONES MAPPER · Ficha de decisión', fichaScale: 'escala v2', fichaDec: 'Decisión', fichaMode: 'Modo', fichaModeQ: 'rápido', fichaModeD: 'con diario',
      fichaFog: 'Niebla (1–7, sensación): {a} antes → {b} después · no es una cifra del código.',
      fichaLines: 'Lo anotado por lente', fichaLens: 'Lente', fichaVal: 'Cifra', fichaNote: 'Línea', fichaCount: 'Elementos por lente: {list}.',
      grpCrit: 'Críticos sin decidir', grpPend: 'Pendientes', grpDec: 'Decididos', fichaAccepted: 'aceptado por',
      flagProv: 'PROVISIONAL · no es un veredicto definitivo', flagTC: 'POR CONFIRMAR · 1111 puntuado a ojo: revisar lente a lente',
      fichaLegend: '1* = revisado sin elementos · ● = crítico sin decidir · ~ = sin consenso · rayado cruzado = Niebla · anillo doble = provisional · contorno doble = Por confirmar.',
      fichaFoot: 'Interna / Confidencial según el contenido.', and: 'y'
    },
    en: {
      badge: 'v2 · test version', theme: 'Light / dark', legal: 'Legal notice and privacy',
      intro: 'Think of <strong>one specific decision</strong>. In each lens, the question helps you <strong>find</strong> things; the score says how much is still <strong>undecided</strong>. It does not count how many things you find, only whether they are decided. <strong>Critical</strong> = if it fails, it brings the decision down.',
      titleLabel: 'Decision you are mapping (optional)', titleHint: 'Only on your device and on the sheet. Never in the link. Use roles, not people\'s names.',
      modeLabel: 'Mode', modeQ: 'Quick (at a glance)', modeD: 'With diary',
      helpQ: 'Quick: you choose each lens\'s score by reading the criteria. About 2 minutes.',
      helpD: 'With diary: you note each thing you find, with its decision and owner, and the lens score works itself out.',
      fogBefore: 'Fog before mapping (optional): how much do you feel now?', fogAfter: 'Fog after mapping (optional)',
      fogScale: '1 = I see it clearly · 7 = I can\'t see a thing. It is a feeling: it is not part of the code.',
      myMaps: 'My maps (saved on this device)', newMap: 'New map', open: 'Open', delMap: 'Delete',
      exportAll: 'Export (JSON)', importF: 'Import (JSON)', wipe: 'Delete everything', history: 'History of this map',
      restore: 'Restore', noMaps: 'No saved maps yet.', noHist: 'No saved versions. One is saved when you print the sheet or press "Save version".',
      storeNote: 'Saved only in this browser on this device; nobody else sees it. Export if you want a copy or to move it to another device.',
      noStore: 'This browser does not allow saving (private mode?). You can use the tool, but nothing will be saved.',
      wipeConfirm: 'Delete all maps and histories on this device? This cannot be undone.',
      delConfirm: 'Delete this map and its history? This cannot be undone.', restoreConfirm: 'Replace the open map with this version?',
      importOk: 'Imported: {n} maps.', importBad: 'The file is not a valid Gray Zones Mapper export.',
      versionSaved: 'Version saved.', untitled: '(untitled)', curMark: 'open',
      seeFicha: 'See sheet', copy: 'Copy link', saveVersion: 'Save version', copied: 'Link copied.', copyFail: 'Could not copy. Copy the link from the address bar.',
      print: 'Print / Save as PDF', close: 'Close', seeResult: 'See result',
      noteLabel: 'One line: what you saw and what you decided (optional; no people\'s names)',
      star: 'Checked: nothing relevant in this lens. Note why on the line.',
      critRef: 'Criteria (the score is worked out from your list):',
      look: 'Have you looked? This lens is missing.', sc: 'No consensus (the highest score in the range is used).',
      know: 'KNOWLEDGE', struct: 'STRUCTURE', knowS: 'KNOW.', structS: 'STRUCT.',
      axis: { OR: 'right vertical axis', OW: 'top horizontal axis', UN: 'left vertical axis', CO: 'bottom horizontal axis' },
      gl: { OR: '', OW: '', UN: '', CO: '' },
      q: { OR: 'Which critical elements are we taking for granted will work as planned?',
        OW: 'Which boundaries between systems need an owner and don\'t have one?',
        UN: 'Which areas of uncertainty are we assuming without scrutiny?',
        CO: 'Which limits will affect our judgement?' },
      c: { OR: ['What we take for granted has a plan B, or we accept it knowing what would happen if it failed.', 'Some things we take for granted have no decision on what to do if they fail; none is critical.', 'At least one critical element is taken for granted, undecided.'],
        OW: ['The boundaries we have seen have a designated owner (a role, not a name) who knows it.', 'Some boundaries have no clear owner; none is critical.', 'At least one critical boundary has no owner, or two owners who each think it is the other\'s job.'],
        UN: ['The uncertainties found have a decision: reduce them (with an action) or accept them consciously.', 'Some uncertainties have no decision yet on reducing or accepting them; none is critical.', 'At least one critical uncertainty is undecided.'],
        CO: ['The limits found are mitigated or accepted.', 'Some limits have no decision on what to do about them; none is critical.', 'At least one critical limit (e.g. an impossible deadline) is neither mitigated nor accepted.'] },
      ex: { OR: 'e.g. "The old CRM export will work as it always has."', OW: 'e.g. "Nobody has said who approves the move to production."', UN: 'e.g. "We don\'t know if the supplier delivers in March."', CO: 'e.g. "Due on Friday and one team member is missing."' },
      addEl: '+ Add element', elText: 'What it is', elTextPh: 'One specific sentence, with roles and no names',
      elCrit: 'Critical: if it fails, it brings the decision down', elDec: 'Decision', decNone: 'Undecided', decReduce: 'Reduce (with an action)', decMitigate: 'Mitigate (plan B)', decAccept: 'Accept consciously',
      elOwner: 'Owner (a role)', elOwnerPh: 'e.g. me, head of IT', elFail: 'If it fails, what happens?', elAction: 'Action and date (optional)',
      elCascade: 'Cascade effect: it drags other things down', elCascadeWhat: 'What does it drag down?', del: 'Remove',
      stDec: 'decided', stPend: 'open', stCrit: 'critical, undecided',
      missing: 'To count as decided it still needs: {list}.', fDec: 'a decision', fOwner: 'an owner', fFail: 'what happens if it fails',
      reviewed: 'Checked: nothing relevant in this lens', reviewedWhy: 'Why (one line)',
      noElems: 'No elements in this lens yet.', computed: 'Lens score: {v}', computedNone: 'No score: note something or mark it as checked.',
      bands: ['Clear', 'Light grey', 'Dark grey', 'Fog'], toConfirm: 'To confirm', provisional: 'provisional',
      v0: 'Everything you have seen has a decision and an owner.',
      vTC: 'You scored 1111 at a glance. Check it lens by lens before calling it clear.',
      v1: 'There are open items, none critical. Carry on, but close them with a date.',
      v2: 'There is something critical undecided in {l}. Don\'t move forward on it until it is decided.',
      v3: 'Several critical things undecided. Stop and decide before you commit.',
      vEmpty: 'Choose a score for each lens (or note elements) and the map draws itself.',
      incOnly: 'Incomplete · {list} {falta}.', incProv: 'Incomplete · at least {band} (provisional). Still to look at: {list}.', falta1: 'is missing', falta2: 'are missing',
      hLevel: 'I · Level', hBal: 'II · Balance', hFoco: 'III · Focus',
      sum: '{s} out of 12 (the sum is for reference; the worst lens sets the band).',
      balK: '<b>Knowledge</b> weighs more (knowledge {k} · structure {s}).', balS: '<b>Structure</b> weighs more (knowledge {k} · structure {s}).', balE: '<b>Balanced</b> (knowledge {k} · structure {s}).',
      balTag: 'Working reading, still to be tested on real cases.', balNo: 'Calculated once all four lenses have a score.',
      fFirst: '<b>First:</b> look at {list}.', fProv: '<b>From what is scored so far (provisional):</b> the highest score is {list} ({n}).',
      fCritAlready: 'There is already something critical undecided in {l}, even though {m} is still missing.',
      fTC: '<b>First:</b> check lens by lens. Start with {l}: write one line on what you saw and decided, or mark it as checked with nothing relevant.',
      f0: '<b>No priority:</b> everything you have seen has a decision and an owner.', f0star: '<b>Check</b> the lenses marked with nothing relevant: {list}.',
      f1: '<b>Priority:</b> {list} (2): open items, none critical. Close them with a date.',
      f3: '<b>Priority:</b> {list} (3): something critical is undecided. Decide it before moving on.',
      fCritList: 'Critical, undecided:', fPendList: 'Open items to close:', owner: 'owner', ifFails: 'if it fails', cascade: 'cascade effect', noOwner: 'no owner',
      secS: '<b>Also</b> <span class="tag">(hypothesis)</span>: structure is out of line.', secK: '<b>Also</b> <span class="tag">(hypothesis)</span>: knowledge is out of line.', secB: '<b>Also</b> <span class="tag">(hypothesis)</span>: both groups are out of line.',
      secL: ' Look at why {l} ({a}) is not level with {p} ({b}).',
      recta: { horizontal: 'Horizontal line', vertical: 'Vertical line', inclined: 'Sloping line', point: 'A single point' },
      v1Banner: 'This code uses the previous scale ("the more things you find"). On the v2 scale the numbers mean something else, so we do not open it as if it were new.',
      rescore: 'Score again on the v2 scale', example: 'See an example', badCode: 'We don\'t recognise the code in this link.', startEmpty: 'Start empty',
      fromLink: 'Map opened from a link. It is not saved until you change something.', fromLinkD: 'Map opened from a link with a diary. The sender\'s diary is never included in links: you only see the scores. It is not saved until you change something.',
      fbTitle: 'Was it useful? (optional, 30 seconds)',
      fbIntro: 'Only your code, the mode, the fog (if you marked it) and your answers are sent. We don\'t ask for email or name, and we don\'t use cookies. Please don\'t write people\'s names or confidential details in the comment.',
      fq1: '1. Did the map make you see something you hadn\'t seen?', fq2: '2. Did you decide something that was undecided before?', fq3: '3. Did the line and the Balance tell you anything useful?', fq4: '4. Comment (optional)',
      yes: 'Yes', no: 'No', abit: 'A little', notUnderstood: 'I didn\'t understand it', send: 'Send',
      fbCode: 'Code to be sent: {c}', fbNoCode: 'No code yet: it will be sent empty.', fbOk: 'Thank you. Received.', fbErr: 'It could not be sent. Please try again later.',
      howTitle: 'How to read it',
      howBody: '<p><b>Common criterion:</b> 1 = everything found is decided · 2 = there are open items · 3 = something critical is undecided. Deciding means reducing (with an action), mitigating (plan B) or consciously accepting, and it needs an owner (a role).</p><p><b>With the diary,</b> an element is decided if it has a decision and an owner (and, if it is critical, what happens if it fails). The lens score works itself out: any critical undecided = 3; any open item = 2; all decided = 1.</p><p><b>The map:</b> point 1 crosses Ownership (horizontal) with Over-reliance (vertical); point 2 crosses Constraints with Uncertainty. "ok" is bottom left; "No" is top right. The dotted diagonal is the mitigation path.</p><p><b>Bands:</b> the worst lens decides. No 3 and some 2 = Light grey; one 3 = Dark grey; two or more 3 = Fog. A 1111 scored at a glance stays "To confirm" until each lens is checked with one line.</p><p><b>Balance and line</b> are working hypotheses: knowledge (Over-reliance, Uncertainty) versus structure (Ownership, Constraints). They are still to be tested on real cases.</p><p>1* = checked, nothing relevant.</p>',
      foot1: 'A heuristic to structure the conversation, not a measurement: it shows whether there is a decision, not whether it is a good one. It does not assess people.',
      foot2: 'No artificial intelligence. Your maps are saved only in this browser. If you send feedback, the code and your answers are stored, with no personal data.',
      mapAria: 'Map. {p1} {p2}', p1: 'Point 1: Ownership {x}, Over-reliance {y}.', p2: 'Point 2: Constraints {x}, Uncertainty {y}.', noPts: 'No points yet.', mit: 'mitigation',
      fichaT: 'GRAY ZONES MAPPER · Decision sheet', fichaScale: 'v2 scale', fichaDec: 'Decision', fichaMode: 'Mode', fichaModeQ: 'quick', fichaModeD: 'with diary',
      fichaFog: 'Fog (1–7, feeling): {a} before → {b} after · not a score in the code.',
      fichaLines: 'Notes by lens', fichaLens: 'Lens', fichaVal: 'Score', fichaNote: 'Line', fichaCount: 'Elements per lens: {list}.',
      grpCrit: 'Critical, undecided', grpPend: 'Open items', grpDec: 'Decided', fichaAccepted: 'accepted by',
      flagProv: 'PROVISIONAL · not a final verdict', flagTC: 'TO CONFIRM · 1111 scored at a glance: check lens by lens',
      fichaLegend: '1* = checked, nothing relevant · ● = critical, undecided · ~ = no consensus · cross-hatch = Fog · double ring = provisional · double outline = To confirm.',
      fichaFoot: 'Internal / Confidential depending on content.', and: 'and'
    }
  };

  var lang = (function () {
    try { var s = localStorage.getItem('gzm-lang'); if (s === 'es' || s === 'en') return s; } catch (e) {}
    return (navigator.language || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  })();
  function L() { return T[lang]; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nm(k) { return NAMES[k]; }
  function list(a) { a = a.map(nm); if (a.length < 2) return a.join(''); return a.slice(0, -1).join(', ') + ' ' + L().and + ' ' + a[a.length - 1]; }
  function words(a) { if (a.length < 2) return a.join(''); return a.slice(0, -1).join(', ') + ' ' + L().and + ' ' + a[a.length - 1]; }
  function $(id) { return document.getElementById(id); }
  function uid() { try { return crypto.randomUUID(); } catch (e) { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); } }

  /* ===== Modelo ===== */
  function blankMap() {
    var lenses = {};
    K.forEach(function (k) { lenses[k] = { q: null, note: '', reviewed: false, reason: '' }; });
    return { id: uid(), format: 'gz-mapa', v: 2, title: '', mode: 'q', lenses: lenses, elements: [], fogBefore: null, fogAfter: null,
      sc: {}, linkConfirmed: false, created: Date.now(), updated: Date.now() };
  }
  var cur = blankMap();
  var transient = null; // 'link' | 'linkD' | null: el mapa abierto aún no se ha guardado
  var storeOK = true;

  function elStatus(e) {
    var decided = !!e.decision && !!e.owner.trim() && (!e.critical || !!e.ifFails.trim());
    if (decided) return 'dec';
    return e.critical ? 'crit' : 'pend';
  }
  function elMissing(e) {
    var l = L(), m = [];
    if (!e.decision) m.push(l.fDec);
    if (!e.owner.trim()) m.push(l.fOwner);
    if (e.critical && !e.ifFails.trim()) m.push(l.fFail);
    return m;
  }
  // Un elemento sin texto todavía no cuenta para la cifra.
  function filled(k) { return elemsOf(k).filter(function (e) { return e.text.trim(); }); }
  function elemsOf(k) { return cur.elements.filter(function (e) { return e.lens === k; }); }
  function val(k) {
    if (cur.mode === 'q') return cur.lenses[k].q;
    var els = filled(k);
    if (!els.length) return cur.lenses[k].reviewed ? 'r' : null;
    var st = els.map(elStatus);
    if (st.indexOf('crit') >= 0) return 3;
    if (st.indexOf('pend') >= 0) return 2;
    return 1;
  }
  function num(x) { return x === 'r' ? 1 : x; }

  function analyze() {
    var V = {}; K.forEach(function (k) { V[k] = val(k); });
    var set = K.filter(function (k) { return V[k] !== null; }), miss = K.filter(function (k) { return V[k] === null; });
    var n = function (k) { return num(V[k]); };
    if (!set.length) return { st: 'empty', set: set, miss: miss, V: V };
    var threes = set.filter(function (k) { return n(k) === 3; }), twos = set.filter(function (k) { return n(k) === 2; });
    var minBand = threes.length >= 2 ? 3 : threes.length === 1 ? 2 : twos.length ? 1 : 0;
    var max = Math.max.apply(null, set.map(n));
    var complete = !miss.length, d = null, sum = null, pattern = null, kn = null, stS = null;
    if (complete) {
      kn = n('OR') + n('UN'); stS = n('OW') + n('CO'); d = (kn - stS) / 2; sum = kn + stS;
      var h = n('OR') === n('UN'), v = n('OW') === n('CO');
      pattern = h && v ? 'point' : h ? 'horizontal' : v ? 'vertical' : 'inclined';
    }
    var heavy = d > 0 ? 'know' : d < 0 ? 'struct' : null;
    var primary = set.filter(function (k) { return n(k) === max; }).sort(function (a, b) {
      if (heavy) { var ga = GROUP[a] === heavy ? 0 : 1, gb = GROUP[b] === heavy ? 0 : 1; if (ga !== gb) return ga - gb; }
      return K.indexOf(a) - K.indexOf(b);
    });
    var confirmed = function (k) { return cur.mode === 'd' || cur.linkConfirmed || V[k] === 'r' || !!cur.lenses[k].note.trim(); };
    var st;
    if (!complete) st = 'incomplete';
    else if (minBand === 0 && !K.every(confirmed)) st = 'toconfirm';
    else st = 'band';
    var worst = function (a, b) { return n(a) >= n(b) ? a : b; };
    var sec = [];
    if (complete && st === 'band' && pattern !== 'point') {
      if (pattern === 'horizontal') sec = [worst('OW', 'CO')];
      else if (pattern === 'vertical') sec = [worst('OR', 'UN')];
      else sec = [worst('OR', 'UN'), worst('OW', 'CO')];
    }
    return { st: st, V: V, set: set, miss: miss, n: n, threes: threes, minBand: minBand, max: max, complete: complete,
      d: d, sum: sum, kn: kn, stS: stS, pattern: pattern, primary: primary, sec: sec, confirmed: confirmed };
  }

  function hashStr(an) {
    an = an || analyze();
    if (!an.set.length) return '';
    var mode;
    if (cur.sc && Object.keys(cur.sc).length) mode = 'e';
    else if (cur.mode === 'd' || cur.linkConfirmed) mode = 'd';
    else mode = K.every(function (k) { return an.V[k] !== null && (an.V[k] === 'r' || cur.lenses[k].note.trim()); }) ? 'd' : 'q';
    return 'v2-' + mode + '-' + K.map(function (k) {
      var x = an.V[k]; return (x === null ? '-' : String(x)) + (mode === 'e' && cur.sc[k] ? '~' : '');
    }).join('');
  }
  function dig(an, k) { var x = an.V[k]; return x === null ? '–' : x === 'r' ? '1*' : String(x) + (cur.sc[k] ? '~' : ''); }
  function codeStr(an) { return dig(an, 'OR') + '·' + dig(an, 'OW') + ' | ' + dig(an, 'UN') + '·' + dig(an, 'CO'); }

  /* ===== Mapa SVG (capas: márgenes y rejilla · diagonal · flecha · recta · puntos) ===== */
  var mapSeq = 0;
  function mapSVG(an) {
    var id = 'gzm' + (++mapSeq), l = L();
    var X0 = 70, Y0 = 40, C = 96, W = X0 + 3 * C + 62, H = Y0 + 3 * C + 60;
    var gx = function (g) { return X0 + g * C; }, gy = function (g) { return Y0 + 3 * C - g * C; };
    var n = function (k) { return an.V && an.V[k] !== null && an.V[k] !== undefined ? num(an.V[k]) : null; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ariaMap(an)) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="' + id + 'h" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="m-mit-head"/></marker></defs>';
    s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + 3 * C + '" height="' + 3 * C + '" class="m-frame"/>';
    for (var i = 1; i < 3; i++) {
      s += '<line x1="' + gx(i) + '" y1="' + gy(0) + '" x2="' + gx(i) + '" y2="' + gy(3) + '" class="m-grid"/>';
      s += '<line x1="' + gx(0) + '" y1="' + gy(i) + '" x2="' + gx(3) + '" y2="' + gy(i) + '" class="m-grid"/>';
    }
    s += '<text x="' + gx(0.5) + '" y="' + gy(0.2) + '" text-anchor="middle" class="m-ok">ok</text>';
    s += '<text x="' + gx(2.5) + '" y="' + gy(2.72) + '" text-anchor="middle" class="m-no">No</text>';
    for (var v = 1; v <= 3; v++) {
      var c = gx(v - 0.5), r = gy(v - 0.5);
      s += '<text x="' + c + '" y="' + (Y0 - 8) + '" text-anchor="middle" class="m-tick' + (n('OW') === v ? ' on' : '') + '">' + v + '</text>';
      s += '<text x="' + c + '" y="' + (gy(0) + 18) + '" text-anchor="middle" class="m-tick' + (n('CO') === v ? ' on' : '') + '">' + v + '</text>';
      s += '<text x="' + (X0 - 10) + '" y="' + (r + 4) + '" text-anchor="end" class="m-tick' + (n('UN') === v ? ' on' : '') + '">' + v + '</text>';
      s += '<text x="' + (gx(3) + 10) + '" y="' + (r + 4) + '" class="m-tick' + (n('OR') === v ? ' on' : '') + '">' + v + '</text>';
    }
    s += '<text x="' + gx(1.5) + '" y="' + (Y0 - 24) + '" text-anchor="middle" class="m-ax">Ownership · <tspan class="m-g-struct">' + l.structS + '</tspan></text>';
    s += '<text x="' + gx(1.5) + '" y="' + (gy(0) + 38) + '" text-anchor="middle" class="m-ax">Constraints · <tspan class="m-g-struct">' + l.structS + '</tspan></text>';
    s += '<text transform="translate(' + (X0 - 34) + ',' + gy(1.5) + ') rotate(-90)" text-anchor="middle" class="m-ax">Uncertainty · <tspan class="m-g-know">' + l.knowS + '</tspan></text>';
    s += '<text transform="translate(' + (gx(3) + 34) + ',' + gy(1.5) + ') rotate(90)" text-anchor="middle" class="m-ax">Over-reliance · <tspan class="m-g-know">' + l.knowS + '</tspan></text>';
    s += '<line x1="' + gx(0) + '" y1="' + gy(0) + '" x2="' + gx(3) + '" y2="' + gy(3) + '" class="m-diag"/>';
    s += '<line x1="' + gx(1.95) + '" y1="' + gy(1.95) + '" x2="' + gx(0.7) + '" y2="' + gy(0.7) + '" class="m-mit" marker-end="url(#' + id + 'h)"/>';
    s += '<text transform="translate(' + (gx(1.1) - 17) + ',' + (gy(1.1) - 17) + ') rotate(-45)" text-anchor="middle" class="m-mit-t">' + l.mit + '</text>';
    var p1 = (n('OW') !== null && n('OR') !== null) ? [gx(n('OW') - 0.5), gy(n('OR') - 0.5)] : null;
    var p2 = (n('CO') !== null && n('UN') !== null) ? [gx(n('CO') - 0.5), gy(n('UN') - 0.5)] : null;
    var same = p1 && p2 && p1[0] === p2[0] && p1[1] === p2[1];
    if (p1 && p2 && !same) s += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" class="m-line"/>';
    var pt = function (p, t) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="17" class="m-pt"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" class="m-pt-t">' + t + '</text>'; };
    if (same) s += pt(p1, '1·2');
    else { if (p2) s += pt(p2, '2'); if (p1) s += pt(p1, '1'); }
    return s + '</svg>';
  }
  function ariaMap(an) {
    var l = L(), n = function (k) { return an.V && an.V[k] != null ? num(an.V[k]) : null; };
    var a = (n('OW') !== null && n('OR') !== null) ? fill(l.p1, { x: n('OW'), y: n('OR') }) : '';
    var b = (n('CO') !== null && n('UN') !== null) ? fill(l.p2, { x: n('CO'), y: n('UN') }) : '';
    return (a || b) ? fill(l.mapAria, { p1: a, p2: b }) : l.noPts;
  }

  /* ===== Bandas, veredicto y lecturas ===== */
  function bandsHTML(an) {
    var l = L(), h = '';
    for (var i = 0; i < 4; i++) {
      var wc = 'bw', bc = 'band b' + i, inner = '<span class="lb">' + ICON[i] + ' ' + l.bands[i] + '</span>';
      if (an.st === 'empty') { bc += ' empty'; inner = '<span class="lb">' + l.bands[i] + '</span>'; }
      else if (an.st === 'incomplete') {
        if (an.minBand === 0) bc += ' empty';
        else if (i === an.minBand) { bc += ' prov' + (i !== 3 ? ' hs' : ''); inner = '<span class="lb">' + ICON[i] + ' ' + l.bands[i] + '</span><span class="lb pw">' + l.provisional + '</span>'; }
        else if (i > an.minBand) wc += ' lc';
      } else if (an.st === 'toconfirm') {
        if (i === 0) { bc = 'band tc'; inner = '<span class="lb">◎ ' + l.toConfirm + '</span>'; }
      } else if (i === an.minBand) { bc += ' active'; inner = '<span class="lb">' + ICON[i] + ' ' + l.bands[i] + ' ●</span>'; }
      h += '<div class="' + wc + '"><div class="' + bc + '">' + inner + '</div></div>';
    }
    return h;
  }
  function verdictHTML(an) {
    var l = L();
    if (an.st === 'empty') return l.vEmpty;
    if (an.st === 'incomplete') {
      var f = an.miss.length > 1 ? l.falta2 : l.falta1;
      return an.minBand === 0 ? fill(l.incOnly, { falta: f, list: list(an.miss) }) : fill(l.incProv, { band: l.bands[an.minBand], list: list(an.miss) });
    }
    if (an.st === 'toconfirm') return '<b>' + l.toConfirm + '.</b> ' + l.vTC;
    var b = an.minBand, head = '<b>' + l.bands[b] + '.</b> ';
    if (b === 0) return head + l.v0;
    if (b === 1) return head + l.v1;
    if (b === 2) return head + fill(l.v2, { l: list(an.threes) });
    return head + l.v3;
  }
  function elLine(e) {
    var l = L(), bits = [];
    bits.push(e.owner.trim() ? l.owner + ': ' + esc(e.owner) : l.noOwner);
    if (e.ifFails.trim()) bits.push(l.ifFails + ': ' + esc(e.ifFails));
    if (e.cascade) bits.push(l.cascade + (e.cascadeWhat.trim() ? ': ' + esc(e.cascadeWhat) : ''));
    if (e.action.trim()) bits.push(esc(e.action));
    return esc(e.text || '…') + ' <span class="tag">(' + nm(e.lens) + ' · ' + bits.join(' · ') + ')</span>';
  }
  // Elementos del Foco con diario: como máximo tres, primero los de efecto cascada (J-34).
  function focoElems(lenses, want) {
    var els = cur.elements.filter(function (e) { return e.text.trim() && lenses.indexOf(e.lens) >= 0 && elStatus(e) === want; });
    els.sort(function (a, b) { return (b.cascade ? 1 : 0) - (a.cascade ? 1 : 0); });
    return els.slice(0, 3);
  }
  function focoHTML(an) {
    var l = L(), n = an.n, h = '';
    var listEls = function (title, els, dot) {
      if (!els.length) return '';
      return '<p>' + title + '</p><ul>' + els.map(function (e) { return '<li>' + (dot ? '<span class="crit-dot">●</span> ' : '') + elLine(e) + '</li>'; }).join('') + '</ul>';
    };
    if (an.st === 'incomplete') {
      h += '<p>' + fill(l.fFirst, { list: list(an.miss) }) + '</p>';
      h += '<p>' + fill(l.fProv, { list: list(an.primary), n: an.max }) + '</p>';
      if (an.minBand >= 2) h += '<p>' + fill(l.fCritAlready, { l: list(an.threes), m: list(an.miss) }) + '</p>';
      if (cur.mode === 'd' && an.max === 3) h += listEls(l.fCritList, focoElems(an.primary, 'crit'), true);
      return h;
    }
    if (an.st === 'toconfirm') {
      var first = K.filter(function (k) { return !an.confirmed(k); })[0];
      return '<p>' + fill(l.fTC, { l: nm(first) }) + '</p>';
    }
    if (an.minBand === 0) {
      h += '<p>' + l.f0 + '</p>';
      var stars = K.filter(function (k) { return an.V[k] === 'r'; });
      if (stars.length) h += '<p>' + fill(l.f0star, { list: list(stars) }) + '</p>';
      return h;
    }
    h += '<p>' + fill(an.max === 2 ? l.f1 : l.f3, { list: list(an.primary) }) + '</p>';
    if (cur.mode === 'd') {
      if (an.max === 3) h += listEls(l.fCritList, focoElems(an.primary, 'crit'), true);
      else h += listEls(l.fPendList, focoElems(an.primary, 'pend'), false);
    }
    if (an.sec.length) {
      var t = an.pattern === 'horizontal' ? l.secS : an.pattern === 'vertical' ? l.secK : l.secB;
      var show = an.sec.filter(function (k) { return !(an.primary.length === 1 && an.primary[0] === k); });
      show.forEach(function (k) { t += fill(l.secL, { l: nm(k), a: n(k), p: nm(PAIR[k]), b: n(PAIR[k]) }); });
      if (show.length) h += '<p>' + t + '</p>';
    }
    return h;
  }
  function readingsHTML(an) {
    var l = L(); if (an.st === 'empty') return '';
    var h = '<h3>' + l.hLevel + '</h3><p>' + (an.complete ? fill(l.sum, { s: an.sum }) : '—') + '</p>';
    h += '<h3>' + l.hBal + '</h3>';
    if (an.complete) {
      var o = { k: an.kn, s: an.stS };
      h += '<p>' + (an.d > 0 ? fill(l.balK, o) : an.d < 0 ? fill(l.balS, o) : fill(l.balE, o)) + ' <span class="tag">' + l.recta[an.pattern] + '. ' + l.balTag + '</span></p>';
    } else h += '<p class="tag">' + l.balNo + '</p>';
    return h + '<h3>' + l.hFoco + '</h3>' + focoHTML(an);
  }

  /* ===== Lentes ===== */
  function decOptions(sel) {
    var l = L();
    return [['', l.decNone], ['reduce', l.decReduce], ['mitigate', l.decMitigate], ['accept', l.decAccept]].map(function (o) {
      return '<option value="' + o[0] + '"' + (sel === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
  }
  function elHTML(e) {
    var l = L(), st = elStatus(e), ix = e.id;
    return '<div class="el" data-eid="' + ix + '" data-st="' + st + '"><div class="g">' +
      '<div class="full"><label class="sr" for="t-' + ix + '">' + l.elText + '</label><input type="text" id="t-' + ix + '" data-f="text" maxlength="' + MAX_TXT + '" placeholder="' + esc(l.elTextPh) + '" value="' + esc(e.text) + '"></div>' +
      '<label class="cb full"><input type="checkbox" data-f="critical"' + (e.critical ? ' checked' : '') + '>' + l.elCrit + '</label>' +
      '<div><label class="flabel" for="d-' + ix + '">' + l.elDec + '</label><select id="d-' + ix + '" data-f="decision">' + decOptions(e.decision) + '</select></div>' +
      '<div><label class="flabel" for="o-' + ix + '">' + l.elOwner + '</label><input type="text" id="o-' + ix + '" data-f="owner" maxlength="120" placeholder="' + esc(l.elOwnerPh) + '" value="' + esc(e.owner) + '"></div>' +
      '<div><label class="flabel" for="f-' + ix + '">' + l.elFail + '</label><input type="text" id="f-' + ix + '" data-f="ifFails" maxlength="' + MAX_TXT + '" value="' + esc(e.ifFails) + '"></div>' +
      '<div><label class="flabel" for="a-' + ix + '">' + l.elAction + '</label><input type="text" id="a-' + ix + '" data-f="action" maxlength="' + MAX_TXT + '" value="' + esc(e.action) + '"></div>' +
      '<label class="cb full"><input type="checkbox" data-f="cascade"' + (e.cascade ? ' checked' : '') + '>' + l.elCascade + '</label>' +
      '<div class="full" data-casc' + (e.cascade ? '' : ' hidden') + '><label class="flabel" for="w-' + ix + '">' + l.elCascadeWhat + '</label><input type="text" id="w-' + ix + '" data-f="cascadeWhat" maxlength="' + MAX_TXT + '" value="' + esc(e.cascadeWhat) + '"></div>' +
      '</div><div class="foot"><span><span class="st ' + st + '" data-stl>' + stLabel(st) + '</span> <span class="miss" data-miss>' + missText(e) + '</span></span>' +
      '<button type="button" class="btn small" data-act="del">' + l.del + '</button></div></div>';
  }
  function stLabel(st) { var l = L(); return st === 'dec' ? '✓ ' + l.stDec : st === 'crit' ? l.stCrit : l.stPend; }
  function missText(e) { var m = elMissing(e); return m.length ? esc(fill(L().missing, { list: words(m) })) : ''; }

  function lensBodyHTML(k) {
    var l = L(), h = '', ln = cur.lenses[k];
    if (cur.mode === 'q') {
      h += '<fieldset aria-describedby="q-' + k + '"><legend class="sr">' + nm(k) + '</legend>';
      [1, 2, 3].forEach(function (v) {
        h += '<label class="opt" data-v="' + v + '"><input type="radio" name="r-' + k + '" value="' + v + '"><span class="n">' + v + '</span><span>' + l.c[k][v - 1] + '</span></label>';
      });
      h += '<label class="opt star" data-v="r"><input type="radio" name="r-' + k + '" value="r"><span class="n">1*</span><span>' + l.star + '</span></label></fieldset>';
      h += '<div class="note"><label for="n-' + k + '">' + l.noteLabel + '</label><input type="text" id="n-' + k + '" data-lf="note" maxlength="200" autocomplete="off" value="' + esc(ln.note) + '"></div>';
    } else {
      h += '<p class="flabel">' + l.critRef + '</p><ul class="crit-ref">';
      [1, 2, 3].forEach(function (v) { h += '<li data-v="' + v + '"><span class="n">' + v + '</span><span>' + l.c[k][v - 1] + '</span></li>'; });
      h += '</ul><div class="computed" data-computed></div><div data-els>';
      var els = elemsOf(k);
      if (!els.length) h += '<p class="hint" data-noels>' + l.noElems + ' ' + esc(l.ex[k]) + '</p>';
      els.forEach(function (e) { h += elHTML(e); });
      h += '</div><button type="button" class="btn" data-act="add">' + l.addEl + '</button>';
      h += '<div class="reviewed" data-rev' + (els.length ? ' hidden' : '') + '><label class="cb" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-lf="reviewed"' + (ln.reviewed ? ' checked' : '') + ' style="accent-color:var(--accent);width:17px;height:17px">' + l.reviewed + '</label>' +
        '<div class="note" data-why' + (ln.reviewed ? '' : ' hidden') + '><label for="y-' + k + '">' + l.reviewedWhy + '</label><input type="text" id="y-' + k + '" data-lf="reason" maxlength="200" value="' + esc(ln.reason) + '"></div></div>';
    }
    return h;
  }
  function buildLenses() {
    var l = L(), h = '';
    K.forEach(function (k, i) {
      var g = GROUP[k];
      h += '<section class="lens" id="lens-' + k + '" data-k="' + k + '"><div class="lens-head"><div class="lens-name">' + (i + 1) + ' · ' + nm(k) + (l.gl[k] ? ' <span class="gl">(' + l.gl[k] + ')</span>' : '') + '</div><span class="chip ' + g + '">' + l[g] + '</span></div>' +
        '<div class="axis-note">' + l.axis[k] + '</div><p class="q" id="q-' + k + '">' + l.q[k] + '</p>' +
        '<div data-body>' + lensBodyHTML(k) + '</div>' +
        '<div class="look" data-look hidden>' + l.look + '</div><div class="scbadge" data-sc hidden>' + l.sc + '</div></section>';
    });
    $('lenses').innerHTML = h;
  }
  function rebuildLens(k) { var sec = $('lens-' + k); sec.querySelector('[data-body]').innerHTML = lensBodyHTML(k); }
  function syncLensUI(an) {
    var l = L();
    K.forEach(function (k) {
      var sec = $('lens-' + k); if (!sec) return;
      var V = an.V[k];
      if (cur.mode === 'q') {
        sec.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = String(cur.lenses[k].q) === r.value; });
        sec.querySelectorAll('.opt').forEach(function (o) { o.classList.toggle('sel', String(cur.lenses[k].q) === o.dataset.v); });
      } else {
        sec.querySelectorAll('.crit-ref li').forEach(function (li) { li.classList.toggle('on', String(num(V)) === li.dataset.v); });
        var c = sec.querySelector('[data-computed]');
        if (c) { c.textContent = V === null ? l.computedNone : fill(l.computed, { v: V === 'r' ? '1*' : V }); c.classList.toggle('none', V === null); }
        var has = elemsOf(k).length > 0;
        var rev = sec.querySelector('[data-rev]'); if (rev) rev.hidden = has;
        var ne = sec.querySelector('[data-noels]'); if (ne) ne.hidden = has;
      }
      sec.querySelector('[data-look]').hidden = !(an.st === 'incomplete' && V === null);
      sec.querySelector('[data-sc]').hidden = !cur.sc[k];
    });
  }

  /* ===== Render del resultado ===== */
  var bannerLock = false;
  var booting = true; // no tocar la URL hasta haber leído el enlace de entrada
  function render() {
    var an = analyze(), l = L(), hs = hashStr(an);
    syncLensUI(an);
    $('map').innerHTML = mapSVG(an);
    $('code').textContent = codeStr(an);
    $('hash').textContent = hs ? '#' + hs : '';
    $('bands').innerHTML = bandsHTML(an);
    $('verdict').innerHTML = verdictHTML(an);
    $('readings').innerHTML = readingsHTML(an);
    $('bbCode').textContent = codeStr(an);
    $('bbBand').textContent = an.st === 'empty' ? '' : an.st === 'toconfirm' ? l.toConfirm : an.st === 'incomplete' ? (an.minBand ? l.bands[an.minBand] + ' · ' + l.provisional : '—') : l.bands[an.minBand];
    $('fbCodeShow').textContent = hs ? fill(l.fbCode, { c: '#' + hs }) : l.fbNoCode;
    if (!bannerLock && !booting) { try { history.replaceState(null, '', location.pathname + location.search + (hs ? '#' + hs : '')); } catch (e) {} }
    if ($('modal').classList.contains('open')) renderFicha();
  }
  function staticTexts() {
    var l = L();
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = l[e.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-html]').forEach(function (e) { e.innerHTML = l[e.dataset.i18nHtml]; });
    $('langBtn').textContent = lang === 'es' ? 'EN' : 'ES';
    $('legalLink').href = lang === 'es' ? '/legal/' : '/en/legal/';
    $('storeNote').textContent = storeOK ? l.storeNote : l.noStore;
    ['fogBefore', 'fogAfter'].forEach(function (id) {
      var s = $(id), v = cur[id];
      var o = '<option value="">—</option>';
      for (var i = 1; i <= 7; i++) o += '<option value="' + i + '"' + (v === i ? ' selected' : '') + '>' + i + '</option>';
      s.innerHTML = o;
    });
  }
  function syncSetup() {
    $('title').value = cur.title;
    $('modeQ').setAttribute('aria-pressed', cur.mode === 'q' ? 'true' : 'false');
    $('modeD').setAttribute('aria-pressed', cur.mode === 'd' ? 'true' : 'false');
    $('modeHelp').textContent = cur.mode === 'q' ? L().helpQ : L().helpD;
    $('fogBefore').value = cur.fogBefore == null ? '' : String(cur.fogBefore);
    $('fogAfter').value = cur.fogAfter == null ? '' : String(cur.fogAfter);
  }
  function fullRender() { staticTexts(); syncSetup(); buildLenses(); render(); refreshMaps(); }

  /* ===== Ficha ===== */
  function renderFicha() {
    var an = analyze(), l = L(), hs = hashStr(an);
    var date = new Date().toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB');
    var flag = an.st === 'incomplete' ? l.flagProv : an.st === 'toconfirm' ? l.flagTC : '';
    var body = '';
    if (cur.mode === 'q') {
      var rows = K.map(function (k) { return '<tr><td>' + nm(k) + '</td><td>' + dig(an, k) + '</td><td>' + esc(cur.lenses[k].note) + '</td></tr>'; }).join('');
      body = '<h4>' + l.fichaLines + '</h4><table><thead><tr><th>' + l.fichaLens + '</th><th>' + l.fichaVal + '</th><th>' + l.fichaNote + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
    } else {
      var grp = function (title, st, dot) {
        var els = cur.elements.filter(function (e) { return e.text.trim() && elStatus(e) === st; });
        if (!els.length) return '';
        return '<h4>' + title + ' (' + els.length + ')</h4><table><tbody>' + els.map(function (e) {
          var extra = (st === 'dec' ? (L()['dec' + cap(e.decision)] || '') + (e.decision === 'accept' && e.owner.trim() ? ' · ' + l.fichaAccepted + ' ' + esc(e.owner) : '') : '');
          return '<tr><td>' + (dot ? '<span class="crit-dot">●</span> ' : '') + elLine(e) + (extra ? '<br><span class="tag">' + extra + '</span>' : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
      };
      var counts = K.map(function (k) { return nm(k) + ' ' + filled(k).length + (an.V[k] === 'r' ? ' (1*: ' + esc(cur.lenses[k].reason) + ')' : ''); });
      body = '<p class="tag">' + fill(l.fichaCount, { list: counts.join(' · ') }) + '</p>' + grp(l.grpCrit, 'crit', true) + grp(l.grpPend, 'pend', false) + grp(l.grpDec, 'dec', false);
    }
    var fog = (cur.fogBefore || cur.fogAfter) ? '<p class="tag">' + fill(l.fichaFog, { a: cur.fogBefore || '—', b: cur.fogAfter || '—' }) + '</p>' : '';
    $('ficha').innerHTML =
      '<div class="f-head"><span class="t" id="fTitle">' + l.fichaT + '</span><span>' + l.fichaScale + ' · ' + date + '</span></div>' +
      '<div><b>' + l.fichaDec + ':</b> ' + esc(cur.title.trim() || l.untitled) + ' · <span class="tag">' + l.fichaMode + ': ' + (cur.mode === 'q' ? l.fichaModeQ : l.fichaModeD) + '</span></div>' +
      (flag ? '<div class="f-flag">' + flag + '</div>' : '') +
      '<div class="code">' + codeStr(an) + '</div><div class="hash">' + (hs ? '#' + hs : '') + '</div>' +
      '<div class="bands">' + bandsHTML(an) + '</div><div class="verdict">' + verdictHTML(an) + '</div>' + fog +
      '<div class="f-grid"><div>' + mapSVG(an) + '</div><div class="readings" style="border:0;padding:0">' + readingsHTML(an) + '</div></div>' +
      body +
      '<div class="f-foot"><p>' + l.fichaLegend + '</p><p>' + l.foot1 + '</p><p>' + l.fichaFoot + ' · grayzonesmapper.com · © José Luis Sanz Bretón</p></div>';
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

  /* ===== Guardado local ===== */
  var saveT = null;
  function hasContent(m) {
    return !!(m.title.trim() || m.elements.length || m.fogBefore || m.fogAfter ||
      K.some(function (k) { var x = m.lenses[k]; return x.q !== null || x.note.trim() || x.reviewed; }));
  }
  function touch() {
    cur.updated = Date.now();
    if (transient) { transient = null; clearBanners(); }
    clearTimeout(saveT);
    saveT = setTimeout(saveNow, 500);
  }
  var persistAsked = false;
  function saveNow() {
    clearTimeout(saveT);
    if (!storeOK || !hasContent(cur)) return Promise.resolve();
    if (!persistAsked && navigator.storage && navigator.storage.persist) { persistAsked = true; navigator.storage.persist().catch(function () {}); }
    var snap = JSON.parse(JSON.stringify(cur));
    return GZDB.put('maps', snap).then(function () { return GZDB.put('meta', { key: 'current', id: cur.id }); })
      .then(refreshMaps, function () {});
  }
  function refreshMaps() {
    var l = L();
    if (!storeOK) { $('mapList').innerHTML = ''; $('histList').innerHTML = ''; return; }
    GZDB.all('maps').then(function (maps) {
      maps.sort(function (a, b) { return b.updated - a.updated; });
      if (!maps.length) { $('mapList').innerHTML = '<li class="hint">' + l.noMaps + '</li>'; return; }
      $('mapList').innerHTML = maps.map(function (m) {
        var saved = cur; cur = normMap(m); var code = codeStr(analyze()); cur = saved;
        var isCur = m.id === cur.id;
        return '<li' + (isCur ? ' class="cur"' : '') + '><span class="mt">' + esc(m.title.trim() || l.untitled) + (isCur ? ' <span class="tag">· ' + l.curMark + '</span>' : '') + '</span>' +
          '<span class="mc">' + esc(code) + ' · ' + new Date(m.updated).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB') + '</span>' +
          '<span class="row">' + (isCur ? '' : '<button type="button" class="btn small" data-open="' + esc(m.id) + '">' + l.open + '</button>') +
          '<button type="button" class="btn small danger" data-del="' + esc(m.id) + '">' + l.delMap + '</button></span></li>';
      }).join('');
    }).catch(function () {});
    GZDB.versionsOf(cur.id).then(function (vs) {
      if (!vs.length) { $('histList').innerHTML = '<li class="hint">' + l.noHist + '</li>'; return; }
      $('histList').innerHTML = vs.map(function (v) {
        return '<li><span class="mt">' + new Date(v.at).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB') + '</span><span class="mc">' + esc(v.code || '') + '</span>' +
          '<button type="button" class="btn small" data-restore="' + esc(v.id) + '">' + l.restore + '</button></li>';
      }).join('');
    }).catch(function () {});
  }
  function saveVersion(silent) {
    if (!storeOK || !hasContent(cur)) return;
    if (transient) { transient = null; clearBanners(); }
    saveNow().then(function () {
      return GZDB.put('versions', { id: uid(), mapId: cur.id, at: Date.now(), code: codeStr(analyze()), data: JSON.parse(JSON.stringify(cur)) });
    }).then(function () { refreshMaps(); if (!silent) toast(L().versionSaved); }).catch(function () {});
  }

  // Normaliza cualquier mapa (guardado o importado): solo campos conocidos, tipos y longitudes acotados.
  function str(x, max) { return typeof x === 'string' ? x.slice(0, max || MAX_TXT) : ''; }
  function normMap(m) {
    var b = blankMap();
    if (!m || typeof m !== 'object') return b;
    if (typeof m.id === 'string' && m.id.length < 80) b.id = m.id;
    b.title = str(m.title, 140);
    b.mode = m.mode === 'd' ? 'd' : 'q';
    K.forEach(function (k) {
      var x = (m.lenses && m.lenses[k]) || {};
      b.lenses[k] = { q: [1, 2, 3].indexOf(x.q) >= 0 ? x.q : x.q === 'r' ? 'r' : null, note: str(x.note, 200), reviewed: x.reviewed === true, reason: str(x.reason, 200) };
    });
    if (Array.isArray(m.elements)) {
      b.elements = m.elements.slice(0, MAX_ELEMS).filter(function (e) { return e && K.indexOf(e.lens) >= 0; }).map(function (e) {
        return { id: typeof e.id === 'string' && e.id.length < 80 ? e.id : uid(), lens: e.lens, text: str(e.text), critical: e.critical === true,
          decision: ['reduce', 'mitigate', 'accept'].indexOf(e.decision) >= 0 ? e.decision : '', owner: str(e.owner, 120), ifFails: str(e.ifFails),
          action: str(e.action), cascade: e.cascade === true, cascadeWhat: str(e.cascadeWhat) };
      });
    }
    var fog = function (x) { return [1, 2, 3, 4, 5, 6, 7].indexOf(x) >= 0 ? x : null; };
    b.fogBefore = fog(m.fogBefore); b.fogAfter = fog(m.fogAfter);
    b.sc = {}; if (m.sc && typeof m.sc === 'object') K.forEach(function (k) { if (m.sc[k] === true) b.sc[k] = true; });
    b.linkConfirmed = m.linkConfirmed === true;
    b.created = typeof m.created === 'number' ? m.created : Date.now();
    b.updated = typeof m.updated === 'number' ? m.updated : Date.now();
    return b;
  }
  function openMap(m, why) {
    clearTimeout(saveT);
    cur = normMap(m); transient = why || null;
    fullRender();
  }
  function newMap() {
    saveNow();
    clearBanners();
    openMap(blankMap());
    window.scrollTo(0, 0);
  }

  /* ===== Enlaces ===== */
  function clearBanners() { $('banners').innerHTML = ''; bannerLock = false; }
  function banner(msg, alert, buttons) {
    var b = $('banners');
    b.innerHTML = '<div class="banner"' + (alert ? ' role="alert"' : '') + '><p>' + msg + '</p>' + (buttons.length ? '<div class="row">' + buttons.map(function (x, i) {
      return '<button class="btn' + (i === 0 ? ' primary' : '') + '" type="button" data-b="' + i + '">' + x[0] + '</button>';
    }).join('') + '</div>' : '') + '</div>';
    b.querySelectorAll('button[data-b]').forEach(function (btn) { btn.addEventListener('click', function () { buttons[+btn.dataset.b][1](); }); });
    bannerLock = buttons.length > 0;
  }
  function parseHash(h) {
    var m = /^#v2-([qde])-(.+)$/.exec(h); if (!m) return null;
    var mode = m[1], body = m[2], i = 0, vals = [], sc = [];
    while (i < body.length && vals.length < 4) {
      var c = body[i]; if (!/[123r\-]/.test(c)) return null;
      vals.push(c); i++;
      if (body[i] === '~') { if (mode !== 'e' || c === '-') return null; sc.push(vals.length - 1); i++; }
    }
    if (vals.length !== 4 || i !== body.length) return null;
    var map = blankMap();
    vals.forEach(function (c, j) { map.lenses[K[j]].q = c === '-' ? null : c === 'r' ? 'r' : Number(c); });
    sc.forEach(function (j) { map.sc[K[j]] = true; });
    map.linkConfirmed = mode === 'd';
    return { map: map, mode: mode };
  }
  function readLocation() {
    var h = '';
    try { h = decodeURIComponent(location.hash || ''); } catch (e) { h = location.hash || ''; }
    if (!h || h === '#') return false;
    var l = L(), p = parseHash(h);
    if (p) { openMap(p.map, p.mode === 'd' ? 'linkD' : 'link'); banner(p.mode === 'd' ? l.fromLinkD : l.fromLink, false, []); return true; }
    if (/^#[123]{4}$/.test(h)) { openMap(blankMap()); banner(l.v1Banner, false, [[l.rescore, function () { clearBanners(); render(); }], [l.example, loadExample]]); return true; }
    openMap(blankMap()); banner(l.badCode, true, [[l.startEmpty, function () { clearBanners(); render(); }], [l.example, loadExample]]);
    return true;
  }
  function loadExample() { clearBanners(); var p = parseHash('#v2-q-3122'); openMap(p.map, 'link'); }

  /* ===== Eventos ===== */
  var lensesEl = $('lenses');
  function findEl(target) {
    var box = target.closest('.el'); if (!box) return null;
    var id = box.dataset.eid;
    return { box: box, e: cur.elements.filter(function (x) { return x.id === id; })[0] };
  }
  function updateElUI(box, e) {
    var st = elStatus(e); box.dataset.st = st;
    var s = box.querySelector('[data-stl]'); s.className = 'st ' + st; s.textContent = stLabel(st);
    box.querySelector('[data-miss]').textContent = elMissing(e).length ? fill(L().missing, { list: words(elMissing(e)) }) : '';
  }
  function onField(ev) {
    var t = ev.target, sec = t.closest('.lens'); if (!sec) return;
    var k = sec.dataset.k;
    if (t.type === 'radio' && t.name === 'r-' + k) {
      cur.lenses[k].q = t.value === 'r' ? 'r' : Number(t.value);
      if (cur.sc[k]) delete cur.sc[k];
      cur.linkConfirmed = false;
      touch(); render(); return;
    }
    if (t.dataset.lf) {
      var f = t.dataset.lf;
      if (f === 'reviewed') { cur.lenses[k].reviewed = t.checked; sec.querySelector('[data-why]').hidden = !t.checked; }
      else cur.lenses[k][f] = t.value;
      touch(); render(); return;
    }
    if (t.dataset.f) {
      var r = findEl(t); if (!r || !r.e) return;
      var fld = t.dataset.f;
      if (t.type === 'checkbox') r.e[fld] = t.checked; else r.e[fld] = t.value;
      if (fld === 'cascade') r.box.querySelector('[data-casc]').hidden = !t.checked;
      updateElUI(r.box, r.e);
      touch(); render();
    }
  }
  lensesEl.addEventListener('change', onField);
  lensesEl.addEventListener('input', function (ev) { if (ev.target.type === 'text') onField(ev); });
  lensesEl.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-act]'); if (!b) return;
    var k = b.closest('.lens').dataset.k;
    if (b.dataset.act === 'add') {
      if (cur.elements.length >= MAX_ELEMS) return;
      var e = { id: uid(), lens: k, text: '', critical: false, decision: '', owner: '', ifFails: '', action: '', cascade: false, cascadeWhat: '' };
      cur.elements.push(e);
      cur.lenses[k].reviewed = false;
      rebuildLens(k); touch(); render();
      var inp = document.getElementById('t-' + e.id); if (inp) inp.focus();
    } else if (b.dataset.act === 'del') {
      var r = findEl(b); if (!r) return;
      cur.elements = cur.elements.filter(function (x) { return x.id !== r.box.dataset.eid; });
      rebuildLens(k); touch(); render();
      var add = $('lens-' + k).querySelector('button[data-act="add"]'); if (add) add.focus();
    }
  });
  function setMode(m) {
    if (cur.mode === m) return;
    cur.mode = m; cur.linkConfirmed = false; cur.sc = {};
    syncSetup(); buildLenses(); touch(); render();
  }
  $('modeQ').addEventListener('click', function () { setMode('q'); });
  $('modeD').addEventListener('click', function () { setMode('d'); });
  $('title').addEventListener('input', function (e) { cur.title = e.target.value.slice(0, 140); touch(); });
  ['fogBefore', 'fogAfter'].forEach(function (id) {
    $(id).addEventListener('change', function (e) { cur[id] = e.target.value ? Number(e.target.value) : null; touch(); if ($('modal').classList.contains('open')) renderFicha(); });
  });
  $('langBtn').addEventListener('click', function () {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('gzm-lang', lang); } catch (e) {}
    var keepBanner = $('banners').innerHTML !== '';
    fullRender();
    if (keepBanner && transient) banner(transient === 'linkD' ? L().fromLinkD : L().fromLink, false, []);
  });
  $('themeBtn').addEventListener('click', function () {
    var r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
  });
  $('newMapBtn').addEventListener('click', newMap);
  $('newMapBtn2').addEventListener('click', newMap);
  $('versionBtn').addEventListener('click', function () { saveVersion(false); });
  $('bbGo').addEventListener('click', function () { $('result').scrollIntoView({ behavior: 'smooth' }); });
  $('mapsBox').addEventListener('toggle', function () { if ($('mapsBox').open) refreshMaps(); });
  $('mapList').addEventListener('click', function (ev) {
    var o = ev.target.closest('[data-open]'), d = ev.target.closest('[data-del]');
    if (o) {
      saveNow().then(function () { return GZDB.get('maps', o.dataset.open); }).then(function (m) {
        if (m) { clearBanners(); openMap(m); GZDB.put('meta', { key: 'current', id: m.id }).catch(function () {}); }
      });
    } else if (d) {
      if (!window.confirm(L().delConfirm)) return;
      var id = d.dataset.del;
      GZDB.deleteMap(id).then(function () { if (id === cur.id) { openMap(blankMap()); } else refreshMaps(); });
    }
  });
  $('histList').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-restore]'); if (!b) return;
    if (!window.confirm(L().restoreConfirm)) return;
    GZDB.versionsOf(cur.id).then(function (vs) {
      var v = vs.filter(function (x) { return x.id === b.dataset.restore; })[0]; if (!v) return;
      var id = cur.id; var m = normMap(v.data); m.id = id; m.updated = Date.now();
      openMap(m); touch();
    });
  });
  $('wipeBtn').addEventListener('click', function () {
    if (!window.confirm(L().wipeConfirm)) return;
    clearTimeout(saveT);
    GZDB.clearAll().then(function () { clearBanners(); openMap(blankMap()); });
  });
  $('exportBtn').addEventListener('click', function () {
    saveNow().then(function () { return Promise.all([GZDB.all('maps'), GZDB.all('versions')]); }).then(function (r) {
      var data = { format: 'gz-mapa', version: 2, exported: new Date().toISOString(), maps: r[0], versions: r[1] };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'gray-zones-mapas-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }).catch(function () {});
  });
  $('importFile').addEventListener('change', function (ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast(L().importBad); ev.target.value = ''; return; }
    var rd = new FileReader();
    rd.onload = function () {
      var data;
      try { data = JSON.parse(rd.result); } catch (e) { toast(L().importBad); return; }
      if (!data || data.format !== 'gz-mapa' || !Array.isArray(data.maps)) { toast(L().importBad); return; }
      var maps = data.maps.slice(0, 500).map(normMap);
      var ids = maps.map(function (m) { return m.id; });
      var vers = (Array.isArray(data.versions) ? data.versions : []).slice(0, 5000).filter(function (v) {
        return v && typeof v.id === 'string' && ids.indexOf(v.mapId) >= 0 && typeof v.at === 'number';
      }).map(function (v) { return { id: v.id.slice(0, 80), mapId: v.mapId, at: v.at, code: str(v.code, 40), data: normMap(v.data) }; });
      GZDB.putMany('maps', maps).then(function () { return vers.length ? GZDB.putMany('versions', vers) : null; })
        .then(function () { toast(fill(L().importOk, { n: maps.length })); refreshMaps(); }, function () { toast(L().importBad); });
    };
    rd.readAsText(f);
    ev.target.value = '';
  });
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; clearTimeout(toastT); toastT = setTimeout(function () { t.textContent = ''; }, 3000); }
  $('copyBtn').addEventListener('click', function () {
    var hs = hashStr(); var url = location.origin + location.pathname + (hs ? '#' + hs : '');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(L().copied); }, function () { toast(L().copyFail); });
    else toast(L().copyFail);
  });
  var modal = $('modal');
  $('fichaBtn').addEventListener('click', function () { renderFicha(); modal.classList.add('open'); $('printBtn').focus(); });
  $('closeBtn').addEventListener('click', function () { modal.classList.remove('open'); $('fichaBtn').focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) { modal.classList.remove('open'); $('fichaBtn').focus(); } });
  $('printBtn').addEventListener('click', function () { renderFicha(); saveVersion(true); window.print(); });
  window.addEventListener('beforeprint', renderFicha);
  window.addEventListener('hashchange', function () {
    var h = location.hash;
    if (h && ('#' + hashStr()) !== h) { saveNow(); clearBanners(); readLocation(); }
  });
  window.addEventListener('pagehide', function () { saveNow(); });

  $('fbForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, st = $('fbStatus');
    $('fbCode').value = hashStr(); $('fbMode').value = cur.mode; $('fbLang').value = lang;
    $('fbFogB').value = cur.fogBefore || ''; $('fbFogA').value = cur.fogAfter || '';
    var body = new URLSearchParams(new FormData(f)).toString();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) { if (!r.ok) throw new Error(r.status); st.textContent = L().fbOk; f.reset(); })
      .catch(function () { st.textContent = L().fbErr; });
  });

  /* ===== Inicio ===== */
  try { if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) document.documentElement.dataset.theme = 'light'; } catch (e) {}
  fullRender();
  GZDB.available().then(function (ok) {
    storeOK = ok;
    staticTexts(); syncSetup();
    var loadSaved = ok ? GZDB.get('meta', 'current').then(function (m) { return m ? GZDB.get('maps', m.id) : null; }) : Promise.resolve(null);
    return loadSaved.then(function (map) {
      booting = false;
      // Al recargar, la URL trae el código del mapa abierto: si coincide, se abre el guardado (con su diario).
      if (map) {
        var saved = cur; cur = normMap(map); var same = location.hash === '#' + hashStr(); cur = saved;
        if (!location.hash || location.hash === '#' || same) { openMap(map); return; }
      }
      if (readLocation()) { refreshMaps(); return; }
      refreshMaps(); render();
    });
  }).catch(function () { storeOK = false; booting = false; staticTexts(); readLocation(); });
})();
