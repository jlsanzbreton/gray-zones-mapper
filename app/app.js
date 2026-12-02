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
      badge: 'v2 · versión de prueba',
      titlePh: 'Escribe aquí la decisión que vas a mapear', titleTip: 'Opcional. Se guarda solo en tu dispositivo y sale en la ficha; nunca va en el enlace. Usa roles, no nombres de personas.',
      legend: '<b>1</b> decidido · <b>2</b> pendientes · <b>3</b> crítico sin decidir', fbOpen: '¿Te ha servido? Danos tu opinión',
      prev: '← Anterior', next: 'Siguiente →', lensOf: 'Lente {i} de 4', themeL: 'Tema claro', themeD: 'Tema oscuro', themeS: 'Como el sistema',
      openMark: 'abierto', mMode: 'Modo', mFile: 'Archivo', mView: 'Ver', mHelp: 'Ayuda', explain: 'Explicación del resultado',
      modeQd: 'Eliges la cifra con los criterios · 2 min', modeDd: 'Apuntas cada cosa; la cifra sale sola', prevL: 'Lente anterior', balHeadS: 'Pesa más la estructura que el conocimiento.', balHeadK: 'Pesa más el conocimiento que la estructura.', balHeadE: 'Estructura y conocimiento pesan lo mismo.',
      alignOne: 'Trata de alinear {a} con {b}: {a} está en {x} y {b} en {y}. Una lente descolgada suele esconder algo sin mirar.', alignBoth: 'Trata de alinear Ownership con Constraints ({a} y {b}) y Over-reliance con Uncertainty ({c} y {d}). Una lente descolgada suele esconder algo sin mirar.', alignNone: 'Cada grupo está alineado por dentro: ninguna lente va descolgada.',
      balTip: 'Conocimiento = Over-reliance + Uncertainty: lo que damos por sentado y lo que no sabemos. Estructura = Ownership + Constraints: quién se encarga y qué límites hay. Es una hipótesis del método, aún por contrastar con casos reales.',
      lvlTxtMin: 'En el mínimo: todo decidido.', lvlTxtMax: 'En el máximo: todo crítico sin decidir.', lvlTxtLow: 'Cerca de «todo decidido».', lvlTxtMid: 'A medio camino entre «todo decidido» y «todo sin decidir».', lvlTxtHigh: 'Cerca de «todo sin decidir».', lvlCrit: 'Aun así, en {l} hay algo crítico sin decidir, y eso pesa más que la suma.', hLevel2: 'I · Nivel de gris', hBal2: 'II · Balance', hFoco2: 'III · Foco', resWait: 'Empieza por una lente y el resultado se irá construyendo aquí.', lvlMissing: 'Faltan: {l}.', lvlOf: '{s} de 12', lvlLow: 'decidido', lvlHigh: 'sin decidir', lvlNear4: 'Más cerca del 4: casi todo está decidido.', lvlMid: 'A medio camino entre el 4 y el 12.', lvlNear12: 'Más cerca del 12: mucho sin decidir.', lvlNote: 'La banda la decide la peor lente.', balWait: 'Aparece cuando las cuatro lentes tengan cifra.', knowW: 'Conocimiento', structW: 'Estructura', abbr: { OR: 'Over-rel.', OW: 'Owner.', UN: 'Uncert.', CO: 'Constr.' }, ghostTitle: 'Versión anterior de este mapa · {d} · {c}', ghostKey: 'versión anterior', needTitle: 'Sin título no se guarda en tu dispositivo.', needTitleToast: 'Ponle un título al mapa para guardarlo.', vAuto: 'antes de los cambios', vManual: 'guardada a mano', vRestore: 'antes de restaurar', vNow: 'ahora', saveErr: 'Este navegador no ha guardado el mapa ({e}). Exporta una copia desde Archivo → Mis mapas.', savedOk: 'Guardado en este dispositivo · {t}', storeState: 'Estado del guardado', nextLens: 'Siguiente lente →', toExplain: 'Ver el resultado →', noteNudge: '¿Qué has visto y qué has decidido? Una línea basta (Enter para seguir).', nextL: 'Lente siguiente', of4: '{i} de 4',
      sPri: 'Prioridad: {l} ({n})', sFirst: 'Primero: mira {l}', sTC: 'Primero: revisa lente a lente', sNone: 'Sin prioridad', mapsEmptyTitle: 'Aquí aparecerán tus mapas.', theme: 'Claro / oscuro', legal: 'Aviso legal y privacidad',
      intro: 'Piensa en <strong>una decisión concreta</strong>. En cada lente, la pregunta te ayuda a <strong>encontrar</strong> cosas; la cifra dice cuánto queda <strong>sin decidir</strong>. No cuenta cuántas cosas encuentras, sino si están decididas. <strong>Crítico</strong> = si falla, tumba la decisión.',
      titleLabel: 'Decisión que vas a mapear (opcional)', titleHint: 'Solo en tu dispositivo y en la ficha. Nunca va en el enlace. Usa roles, no nombres de personas.',
      modeLabel: 'Modo', modeQ: 'Rápido', modeD: 'Con diario',
      helpQ: 'Rápido: eliges la cifra de cada lente leyendo los criterios. Unos 2 minutos.',
      helpD: 'Con diario: apuntas cada cosa que encuentras, con su decisión y su dueño, y la cifra de la lente sale sola.',
      myMaps: 'Mis mapas', newMap: 'Nuevo mapa', open: 'Abrir', delMap: 'Borrar',
      exportAll: 'Exportar (JSON)', importF: 'Importar (JSON)', wipe: 'Borrar todo', history: 'Historial de este mapa',
      restore: 'Restaurar', noMaps: 'Todavía no hay mapas guardados.', noHist: 'Sin versiones guardadas. Se guarda una al imprimir la ficha o con «Guardar versión».',
      storeNote: 'Se guarda solo en este navegador y este dispositivo; nadie más lo ve. Exporta si quieres una copia o pasarlo a otro dispositivo.',
      noStore: 'Este navegador no permite guardar (¿modo privado?). Puedes usar la herramienta, pero no se guardará nada.',
      wipeConfirm: '¿Borrar todos los mapas e historiales de este dispositivo? No se puede deshacer.',
      delConfirm: '¿Borrar este mapa y su historial? No se puede deshacer.', restoreConfirm: '¿Sustituir el mapa abierto por esta versión?',
      importOk: 'Importados: {n} mapas.', importBad: 'El archivo no es una exportación válida de Gray Zones Mapper.',
      versionSaved: 'Versión guardada.', exportMenu: 'Exportar mis mapas (JSON)', importMenu: 'Importar mapas (JSON)', exportNone: 'No hay mapas guardados que exportar. Ponle título al mapa para guardarlo.', exportErr: 'No se pudo preparar la exportación.', syncedTab: 'Este mapa se ha actualizado desde otra pestaña.', conflictTab: 'Este mapa también se había cambiado en otra pestaña. Se queda lo que tienes aquí; lo de la otra pestaña está en el historial.', vTab: 'otra pestaña', untitled: '(sin título)', curMark: 'abierto',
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
      f0: '<b>Nada pendiente:</b> todo lo que has visto tiene decisión y dueño.', f0star: 'Vuelve a mirar las lentes marcadas sin elementos: {list}.',
      f1: '<b>Empieza por {list}:</b> hay pendientes, ninguno crítico. Decide qué haces con ellos para proteger tu margen de maniobra.',
      f3: '<b>Empieza por {list}:</b> hay algo crítico sin decidir. Decide qué haces y quién se encarga antes de seguir.',
      fCritList: 'Críticos sin decidir:', fPendList: 'Pendientes por cerrar:', owner: 'dueño', ifFails: 'si falla', cascade: 'efecto cascada', noOwner: 'sin dueño',
      secS: '<b>Además</b> <span class="tag">(hipótesis)</span>: la estructura está desalineada.', secK: '<b>Además</b> <span class="tag">(hipótesis)</span>: el conocimiento está desalineado.', secB: '<b>Además</b> <span class="tag">(hipótesis)</span>: hay desajuste en los dos grupos.',
      secL: ' Mira por qué {l} ({a}) no va a la par de {p} ({b}).',
      recta: { horizontal: 'Recta horizontal', vertical: 'Recta vertical', inclined: 'Recta inclinada', point: 'Un solo punto' },
      v1Banner: 'Este código usa la escala anterior («cuantas más cosas encuentres»). Con la escala v2 las cifras significan otra cosa, así que no lo abrimos como si fuera nuevo.',
      rescore: 'Puntuar de nuevo con la escala v2', example: 'Ver un ejemplo', badCode: 'No reconocemos el código del enlace.', startEmpty: 'Empezar vacía',
      fromLink: 'Mapa abierto desde un enlace. No se guarda hasta que cambies algo.', fromLinkD: 'Mapa abierto desde un enlace con diario. El diario de quien lo envió no viaja en el enlace: aquí ves solo las cifras. No se guarda hasta que cambies algo.',
      fbTitle: '¿Te ha servido? (opcional, 30 segundos)',
      fbIntro: 'Se envían solo tu código, el modo y tus respuestas. No pedimos email ni nombre, y no usamos cookies. Por favor, no escribas nombres de personas ni datos confidenciales en el comentario.',
      fq1: '1. ¿El mapa te ha hecho ver algo que no veías?', fq2: '2. ¿Has decidido algo que antes estaba sin decidir?', fq3: '3. ¿La recta y el Balance te han dicho algo útil?', fq4: '4. Comentario (opcional)',
      yes: 'Sí', no: 'No', abit: 'Un poco', notUnderstood: 'No lo he entendido', send: 'Enviar',
      fbCode: 'Se enviará el código: {c}', fbNoCode: 'Aún no hay código: se enviará vacío.', fbOk: 'Gracias. Recibido.', fbErr: 'No se ha podido enviar. Inténtalo más tarde.',
      howTitle: 'Cómo se lee',
      howBody: '<p>Piensa en una decisión concreta. En cada lente, la pregunta te ayuda a encontrar cosas; la cifra dice cuánto queda sin decidir. No cuenta cuántas cosas encuentras, sino si están decididas. Crítico = si falla, tumba la decisión.</p><p><b>Modos:</b> en Rápido eliges la cifra leyendo los criterios (unos 2 minutos). Con diario apuntas cada cosa que encuentras, con su decisión y su dueño, y la cifra sale sola.</p><p><b>Criterio común:</b> 1 = todo lo encontrado está decidido · 2 = hay pendientes · 3 = hay algo crítico sin decidir. Decidir es reducir (con una acción), mitigar (plan B) o aceptar conscientemente, y necesita un dueño (un rol).</p><p><b>Con diario,</b> un elemento está decidido si tiene decisión y dueño (y, si es crítico, qué pasa si falla). La cifra de la lente sale sola: algún crítico sin decidir = 3; algún pendiente = 2; todo decidido = 1.</p><p><b>El mapa:</b> el punto 1 cruza Ownership (horizontal) con Over-reliance (vertical); el punto 2 cruza Constraints con Uncertainty. «ok» abajo a la izquierda; «No» arriba a la derecha. La diagonal punteada es el camino de mitigación.</p><p><b>Bandas:</b> manda la peor lente. Ningún 3 y algún 2 = Gris claro; un 3 = Gris oscuro; dos o más 3 = Niebla. Un 1111 puntuado a ojo queda «Por confirmar» hasta revisar cada lente con una línea.</p><p><b>Balance y recta</b> son hipótesis de trabajo: conocimiento (Over-reliance, Uncertainty) frente a estructura (Ownership, Constraints). Están por comprobar con casos reales.</p><p>1* = revisado sin elementos.</p>',
      foot1: 'Heurística para ordenar la conversación, no una medida: mide si hay decisión, no si es buena. No evalúa a personas.',
      foot2: 'Sin inteligencia artificial. Tus mapas se guardan solo en este navegador. Si envías el feedback, se guardan el código y tus respuestas, sin datos personales.',
      mapAria: 'Mapa. {p1} {p2}', p1: 'Punto 1: Ownership {x}, Over-reliance {y}.', p2: 'Punto 2: Constraints {x}, Uncertainty {y}.', noPts: 'Sin puntos todavía.', mit: 'mitigación',
      fichaT: 'GRAY ZONES MAPPER · Ficha de decisión', fichaScale: 'escala v2', fichaDec: 'Decisión', fichaMode: 'Modo', fichaModeQ: 'rápido', fichaModeD: 'con diario',
      fichaLines: 'Lo anotado por lente', fichaLens: 'Lente', fichaVal: 'Cifra', fichaNote: 'Línea', fichaCount: 'Elementos por lente: {list}.',
      grpCrit: 'Críticos sin decidir', grpPend: 'Pendientes', grpDec: 'Decididos', fichaAccepted: 'aceptado por',
      flagProv: 'PROVISIONAL · no es un veredicto definitivo', flagTC: 'POR CONFIRMAR · 1111 puntuado a ojo: revisar lente a lente',
      fichaLegend: '1* = revisado sin elementos · ● = crítico sin decidir · ~ = sin consenso · rayado cruzado = Niebla · anillo doble = provisional · contorno doble = Por confirmar.',
      fichaFoot: 'Interna / Confidencial según el contenido.', and: 'y'
    },
    en: {
      badge: 'v2 · test version',
      titlePh: 'Write the decision you are mapping here', titleTip: 'Optional. Saved only on your device and shown on the sheet; never in the link. Use roles, not people\'s names.',
      legend: '<b>1</b> decided · <b>2</b> open items · <b>3</b> critical, undecided', fbOpen: 'Was it useful? Give us your feedback',
      prev: '← Previous', next: 'Next →', lensOf: 'Lens {i} of 4', themeL: 'Light theme', themeD: 'Dark theme', themeS: 'Same as system',
      openMark: 'open', mMode: 'Mode', mFile: 'File', mView: 'View', mHelp: 'Help', explain: 'Explanation of the result',
      modeQd: 'You pick the score from the criteria · 2 min', modeDd: 'You note each thing; the score works itself out', prevL: 'Previous lens', balHeadS: 'Structure weighs more than knowledge.', balHeadK: 'Knowledge weighs more than structure.', balHeadE: 'Structure and knowledge weigh the same.',
      alignOne: 'Try to bring {a} into line with {b}: {a} is at {x} and {b} at {y}. A lens out on its own often hides something nobody has looked at.', alignBoth: 'Try to bring Ownership into line with Constraints ({a} and {b}) and Over-reliance with Uncertainty ({c} and {d}). A lens out on its own often hides something nobody has looked at.', alignNone: 'Each group is in line within itself: no lens is out on its own.',
      balTip: 'Knowledge = Over-reliance + Uncertainty: what we take for granted and what we do not know. Structure = Ownership + Constraints: who takes things on and what limits there are. It is a working hypothesis of the method, still to be tested on real cases.',
      lvlTxtMin: 'At the minimum: everything decided.', lvlTxtMax: 'At the maximum: everything critical and undecided.', lvlTxtLow: 'Close to "all decided".', lvlTxtMid: 'Halfway between "all decided" and "all undecided".', lvlTxtHigh: 'Close to "all undecided".', lvlCrit: 'Even so, {l} has something critical undecided, and that outweighs the sum.', hLevel2: 'I · Grey level', hBal2: 'II · Balance', hFoco2: 'III · Focus', resWait: 'Start with any lens and the result will build up here.', lvlMissing: 'Missing: {l}.', lvlOf: '{s} out of 12', lvlLow: 'decided', lvlHigh: 'undecided', lvlNear4: 'Closer to 4: almost everything is decided.', lvlMid: 'Halfway between 4 and 12.', lvlNear12: 'Closer to 12: a lot is undecided.', lvlNote: 'The worst lens sets the band.', balWait: 'Shown once all four lenses have a score.', knowW: 'Knowledge', structW: 'Structure', abbr: { OR: 'Over-rel.', OW: 'Owner.', UN: 'Uncert.', CO: 'Constr.' }, ghostTitle: 'Previous version of this map · {d} · {c}', ghostKey: 'previous version', needTitle: 'Untitled maps are not saved on your device.', needTitleToast: 'Give the map a title to save it.', vAuto: 'before the changes', vManual: 'saved by hand', vRestore: 'before restoring', vNow: 'now', saveErr: 'This browser did not save the map ({e}). Export a copy from File → My maps.', savedOk: 'Saved on this device · {t}', storeState: 'Saving status', nextLens: 'Next lens →', toExplain: 'See the result →', noteNudge: 'What did you see and what did you decide? One line is enough (Enter to continue).', nextL: 'Next lens', of4: '{i} of 4',
      sPri: 'Priority: {l} ({n})', sFirst: 'First: look at {l}', sTC: 'First: check lens by lens', sNone: 'No priority', mapsEmptyTitle: 'Your maps will appear here.', theme: 'Light / dark', legal: 'Legal notice and privacy',
      intro: 'Think of <strong>one specific decision</strong>. In each lens, the question helps you <strong>find</strong> things; the score says how much is still <strong>undecided</strong>. It does not count how many things you find, only whether they are decided. <strong>Critical</strong> = if it fails, it brings the decision down.',
      titleLabel: 'Decision you are mapping (optional)', titleHint: 'Only on your device and on the sheet. Never in the link. Use roles, not people\'s names.',
      modeLabel: 'Mode', modeQ: 'Quick', modeD: 'With diary',
      helpQ: 'Quick: you choose each lens\'s score by reading the criteria. About 2 minutes.',
      helpD: 'With diary: you note each thing you find, with its decision and owner, and the lens score works itself out.',
      myMaps: 'My maps', newMap: 'New map', open: 'Open', delMap: 'Delete',
      exportAll: 'Export (JSON)', importF: 'Import (JSON)', wipe: 'Delete everything', history: 'History of this map',
      restore: 'Restore', noMaps: 'No saved maps yet.', noHist: 'No saved versions. One is saved when you print the sheet or press "Save version".',
      storeNote: 'Saved only in this browser on this device; nobody else sees it. Export if you want a copy or to move it to another device.',
      noStore: 'This browser does not allow saving (private mode?). You can use the tool, but nothing will be saved.',
      wipeConfirm: 'Delete all maps and histories on this device? This cannot be undone.',
      delConfirm: 'Delete this map and its history? This cannot be undone.', restoreConfirm: 'Replace the open map with this version?',
      importOk: 'Imported: {n} maps.', importBad: 'The file is not a valid Gray Zones Mapper export.',
      versionSaved: 'Version saved.', exportMenu: 'Export my maps (JSON)', importMenu: 'Import maps (JSON)', exportNone: 'There are no saved maps to export. Give the map a title to save it.', exportErr: 'Could not prepare the export.', syncedTab: 'This map was updated from another tab.', conflictTab: 'This map had also changed in another tab. What you have here stays; the other tab\'s version is in the history.', vTab: 'other tab', untitled: '(untitled)', curMark: 'open',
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
      f0: '<b>Nothing open:</b> everything you have seen has a decision and an owner.', f0star: 'Take another look at the lenses marked with nothing relevant: {list}.',
      f1: '<b>Start with {list}:</b> there are open items, none critical. Decide what to do with them to protect your room for manoeuvre.',
      f3: '<b>Start with {list}:</b> something critical is undecided. Decide what to do and who takes it on before moving on.',
      fCritList: 'Critical, undecided:', fPendList: 'Open items to close:', owner: 'owner', ifFails: 'if it fails', cascade: 'cascade effect', noOwner: 'no owner',
      secS: '<b>Also</b> <span class="tag">(hypothesis)</span>: structure is out of line.', secK: '<b>Also</b> <span class="tag">(hypothesis)</span>: knowledge is out of line.', secB: '<b>Also</b> <span class="tag">(hypothesis)</span>: both groups are out of line.',
      secL: ' Look at why {l} ({a}) is not level with {p} ({b}).',
      recta: { horizontal: 'Horizontal line', vertical: 'Vertical line', inclined: 'Sloping line', point: 'A single point' },
      v1Banner: 'This code uses the previous scale ("the more things you find"). On the v2 scale the numbers mean something else, so we do not open it as if it were new.',
      rescore: 'Score again on the v2 scale', example: 'See an example', badCode: 'We don\'t recognise the code in this link.', startEmpty: 'Start empty',
      fromLink: 'Map opened from a link. It is not saved until you change something.', fromLinkD: 'Map opened from a link with a diary. The sender\'s diary is never included in links: you only see the scores. It is not saved until you change something.',
      fbTitle: 'Was it useful? (optional, 30 seconds)',
      fbIntro: 'Only your code, the mode and your answers are sent. We don\'t ask for email or name, and we don\'t use cookies. Please don\'t write people\'s names or confidential details in the comment.',
      fq1: '1. Did the map make you see something you hadn\'t seen?', fq2: '2. Did you decide something that was undecided before?', fq3: '3. Did the line and the Balance tell you anything useful?', fq4: '4. Comment (optional)',
      yes: 'Yes', no: 'No', abit: 'A little', notUnderstood: 'I didn\'t understand it', send: 'Send',
      fbCode: 'Code to be sent: {c}', fbNoCode: 'No code yet: it will be sent empty.', fbOk: 'Thank you. Received.', fbErr: 'It could not be sent. Please try again later.',
      howTitle: 'How to read it',
      howBody: '<p>Think of one specific decision. In each lens, the question helps you find things; the score says how much is still undecided. It does not count how many things you find, only whether they are decided. Critical = if it fails, it brings the decision down.</p><p><b>Modes:</b> in Quick you choose the score by reading the criteria (about 2 minutes). With diary you note each thing you find, with its decision and owner, and the score works itself out.</p><p><b>Common criterion:</b> 1 = everything found is decided · 2 = there are open items · 3 = something critical is undecided. Deciding means reducing (with an action), mitigating (plan B) or consciously accepting, and it needs an owner (a role).</p><p><b>With the diary,</b> an element is decided if it has a decision and an owner (and, if it is critical, what happens if it fails). The lens score works itself out: any critical undecided = 3; any open item = 2; all decided = 1.</p><p><b>The map:</b> point 1 crosses Ownership (horizontal) with Over-reliance (vertical); point 2 crosses Constraints with Uncertainty. "ok" is bottom left; "No" is top right. The dotted diagonal is the mitigation path.</p><p><b>Bands:</b> the worst lens decides. No 3 and some 2 = Light grey; one 3 = Dark grey; two or more 3 = Fog. A 1111 scored at a glance stays "To confirm" until each lens is checked with one line.</p><p><b>Balance and line</b> are working hypotheses: knowledge (Over-reliance, Uncertainty) versus structure (Ownership, Constraints). They are still to be tested on real cases.</p><p>1* = checked, nothing relevant.</p>',
      foot1: 'A heuristic to structure the conversation, not a measurement: it shows whether there is a decision, not whether it is a good one. It does not assess people.',
      foot2: 'No artificial intelligence. Your maps are saved only in this browser. If you send feedback, the code and your answers are stored, with no personal data.',
      mapAria: 'Map. {p1} {p2}', p1: 'Point 1: Ownership {x}, Over-reliance {y}.', p2: 'Point 2: Constraints {x}, Uncertainty {y}.', noPts: 'No points yet.', mit: 'mitigation',
      fichaT: 'GRAY ZONES MAPPER · Decision sheet', fichaScale: 'v2 scale', fichaDec: 'Decision', fichaMode: 'Mode', fichaModeQ: 'quick', fichaModeD: 'with diary',
      fichaLines: 'Notes by lens', fichaLens: 'Lens', fichaVal: 'Score', fichaNote: 'Line', fichaCount: 'Elements per lens: {list}.',
      grpCrit: 'Critical, undecided', grpPend: 'Open items', grpDec: 'Decided', fichaAccepted: 'accepted by',
      flagProv: 'PROVISIONAL · not a final verdict', flagTC: 'TO CONFIRM · 1111 scored at a glance: check lens by lens',
      fichaLegend: '1* = checked, nothing relevant · ● = critical, undecided · ~ = no consensus · cross-hatch = Fog · double ring = provisional · double outline = To confirm.',
      fichaFoot: 'Internal / Confidential depending on content.', and: 'and'
    }
  };

  var lang = (function () {
    try { var p = new URLSearchParams(location.search).get('lang'); if (p === 'es' || p === 'en') { localStorage.setItem('gzm-lang', p); return p; } } catch (e) {}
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
    return { id: uid(), format: 'gz-mapa', v: 2, title: '', mode: 'q', lenses: lenses, elements: [],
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

  /* ===== Mapa SVG (lámina 6, alternativa A) =====
     Capas: 1 márgenes (escala de los ejes y nombres), celdas, «ok»/«No», rejilla y marco · 2 diagonal ·
     3 flecha de mitigación · 4 recta · 5 puntos. Ejes: flecha gris que engrosa de 1 a 3, punta en chevron abierto. */
  var mapSeq = 0;
  function mapSVG(an, opts) {
    var id = 'gzm' + (++mapSeq), l = L();
    var X0 = 86, Y0 = 78, C = 100, X3 = X0 + 3 * C, Y3 = Y0 + 3 * C, W = X3 + 86, H = Y3 + 80;
    var gx = function (g) { return X0 + g * C; }, gy = function (g) { return Y3 - g * C; };
    var n = function (k) { return an.V && an.V[k] !== null && an.V[k] !== undefined ? num(an.V[k]) : null; };
    var W0 = 1.2, W1 = 2.8, TK = [1, 1.5, 2], FS = [12, 13, 14.5], FW = [400, 500, 700];
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ariaMap(an)) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><marker id="' + id + 'h" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="m-mit-head"/></marker></defs>';
    function hArrow(y, xs, xe, numY) {
      var o = '<polygon class="m-arr" points="' + xs + ',' + (y - W0 / 2) + ' ' + xe + ',' + (y - W1 / 2) + ' ' + xe + ',' + (y + W1 / 2) + ' ' + xs + ',' + (y + W0 / 2) + '"/>';
      o += '<polyline class="m-chev" points="' + (xe - 6) + ',' + (y - 5) + ' ' + (xe + 2) + ',' + y + ' ' + (xe - 6) + ',' + (y + 5) + '"/>';
      for (var v = 1; v <= 3; v++) {
        var x = gx(v - 0.5);
        o += '<line class="m-tk" x1="' + x + '" y1="' + (y - 4) + '" x2="' + x + '" y2="' + (y + 4) + '" stroke-width="' + TK[v - 1] + '"/>';
        o += '<text class="m-num" x="' + x + '" y="' + numY + '" text-anchor="middle" font-size="' + FS[v - 1] + '" font-weight="' + FW[v - 1] + '">' + v + '</text>';
      }
      return o;
    }
    function vArrow(x, ys, ye, numX, anchor) {
      var o = '<polygon class="m-arr" points="' + (x - W0 / 2) + ',' + ys + ' ' + (x - W1 / 2) + ',' + ye + ' ' + (x + W1 / 2) + ',' + ye + ' ' + (x + W0 / 2) + ',' + ys + '"/>';
      o += '<polyline class="m-chev" points="' + (x - 5) + ',' + (ye + 6) + ' ' + x + ',' + (ye - 2) + ' ' + (x + 5) + ',' + (ye + 6) + '"/>';
      for (var v = 1; v <= 3; v++) {
        var y = gy(v - 0.5);
        o += '<line class="m-tk" x1="' + (x - 4) + '" y1="' + y + '" x2="' + (x + 4) + '" y2="' + y + '" stroke-width="' + TK[v - 1] + '"/>';
        o += '<text class="m-num" x="' + numX + '" y="' + (y + 4.5) + '" text-anchor="' + anchor + '" font-size="' + FS[v - 1] + '" font-weight="' + FW[v - 1] + '">' + v + '</text>';
      }
      return o;
    }
    // capa 1: escala de los ejes y nombres
    s += hArrow(Y0 - 14, X0 - 4, X3 + 7, Y0 - 24);
    s += hArrow(Y3 + 14, X0 - 4, X3 + 7, Y3 + 34);
    s += vArrow(X0 - 14, Y3 + 4, Y0 - 7, X0 - 24, 'end');
    s += vArrow(X3 + 14, Y3 + 4, Y0 - 7, X3 + 24, 'start');
    s += '<text x="' + gx(1.5) + '" y="' + (Y0 - 46) + '" text-anchor="middle" class="m-ax">Ownership · <tspan class="m-g-struct">' + l.structS + '</tspan></text>';
    s += '<text x="' + gx(1.5) + '" y="' + (Y3 + 60) + '" text-anchor="middle" class="m-ax">Constraints · <tspan class="m-g-struct">' + l.structS + '</tspan></text>';
    s += '<text transform="translate(' + (X0 - 52) + ',' + gy(1.5) + ') rotate(-90)" text-anchor="middle" class="m-ax">Uncertainty · <tspan class="m-g-know">' + l.knowS + '</tspan></text>';
    s += '<text transform="translate(' + (X3 + 61) + ',' + gy(1.5) + ') rotate(-90)" text-anchor="middle" class="m-ax">Over-reliance · <tspan class="m-g-know">' + l.knowS + '</tspan></text>';
    s += '<text x="' + gx(0.5) + '" y="' + gy(0.18) + '" text-anchor="middle" class="m-ok">ok</text>';
    s += '<text x="' + gx(2.5) + '" y="' + gy(2.74) + '" text-anchor="middle" class="m-no">No</text>';
    for (var i = 1; i < 3; i++) {
      s += '<line x1="' + gx(i) + '" y1="' + gy(0) + '" x2="' + gx(i) + '" y2="' + gy(3) + '" class="m-grid"/>';
      s += '<line x1="' + gx(0) + '" y1="' + gy(i) + '" x2="' + gx(3) + '" y2="' + gy(i) + '" class="m-grid"/>';
    }
    s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + 3 * C + '" height="' + 3 * C + '" class="m-frame"/>';
    // capa 2: diagonal punteada
    s += '<line x1="' + gx(0) + '" y1="' + gy(0) + '" x2="' + gx(3) + '" y2="' + gy(3) + '" class="m-diag"/>';
    // capa 3: flecha de mitigación
    s += '<line x1="' + gx(2.05) + '" y1="' + gy(2.05) + '" x2="' + gx(0.68) + '" y2="' + gy(0.68) + '" class="m-mit" marker-end="url(#' + id + 'h)"/>';
    s += '<text transform="translate(' + (gx(1.2) - 15) + ',' + (gy(1.2) - 15) + ') rotate(-45)" text-anchor="middle" class="m-mit-t">' + l.mit + '</text>';
    // capa 3 bis: versión anterior del mapa (tenue; trazo continuo: el punteado es solo de la diagonal)
    if (opts && opts.ghost) {
      var gv = opts.ghost.V, gn = function (k) { return gv[k] == null ? null : num(gv[k]); };
      var q1 = (gn('OW') !== null && gn('OR') !== null) ? [gx(gn('OW') - 0.5), gy(gn('OR') - 0.5)] : null;
      var q2 = (gn('CO') !== null && gn('UN') !== null) ? [gx(gn('CO') - 0.5), gy(gn('UN') - 0.5)] : null;
      if (q1 || q2) {
        s += '<g class="m-ghost"><title>' + esc(opts.ghost.title) + '</title>';
        if (q1 && q2 && (q1[0] !== q2[0] || q1[1] !== q2[1])) s += '<line x1="' + q1[0] + '" y1="' + q1[1] + '" x2="' + q2[0] + '" y2="' + q2[1] + '" class="m-gline"/>';
        [[q2, '2'], [q1, '1']].forEach(function (q) { if (q[0]) s += '<circle cx="' + q[0][0] + '" cy="' + q[0][1] + '" r="12" class="m-gpt"/><text x="' + q[0][0] + '" y="' + (q[0][1] + 4) + '" text-anchor="middle" class="m-gpt-t">' + q[1] + '</text>'; });
        s += '</g>';
      }
    }
    // capas 4 y 5: recta y puntos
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
      var on = (an.st === 'band' && i === an.minBand) || (an.st === 'toconfirm' && i === 0) || (an.st === 'incomplete' && an.minBand > 0 && i === an.minBand);
      var near = an.st === 'incomplete' && an.minBand > 0 && i > an.minBand;
      h += '<div class="' + wc + (on ? ' on' : near ? ' near' : '') + '"><div class="' + bc + '">' + inner + '</div></div>';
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
    if (an.st === 'toconfirm') return '<span class="bn">' + l.toConfirm + '.</span> ' + l.vTC;
    var b = an.minBand, head = '<span class="bn">' + l.bands[b] + '.</span> ';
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
    if (false && an.sec.length) {
      var t = an.pattern === 'horizontal' ? l.secS : an.pattern === 'vertical' ? l.secK : l.secB;
      var show = an.sec.filter(function (k) { return !(an.primary.length === 1 && an.primary[0] === k); });
      show.forEach(function (k) { t += fill(l.secL, { l: nm(k), a: n(k), p: nm(PAIR[k]), b: n(PAIR[k]) }); });
      if (show.length) h += '<p>' + t + '</p>';
    }
    return h;
  }
  // Resultado que se construye lente a lente: I nivel (código, suma y escala 4–12), II balance y III foco.
  function resultHTML(an, hs) {
    var l = L();
    if (an.st === 'empty') return '<p class="res-wait">' + l.resWait + '</p>';
    var cell = function (k) {
      var x = an.V[k], v = x === null ? '–' : x === 'r' ? '1*' : String(x) + (cur.sc[k] ? '~' : '');
      return '<span class="cd' + (x === null ? ' miss' : '') + '" title="' + nm(k) + '"><b>' + v + '</b><small>' + l.abbr[k] + '</small></span>';
    };
    var lvl = '<div class="rcode">' + cell('OR') + '<i>·</i>' + cell('OW') + '<span class="bar">|</span>' + cell('UN') + '<i>·</i>' + cell('CO') + '</div>';
    if (an.complete) {
      var pos = (an.sum - 4) / 8 * 100;
      lvl += '<div class="scale" role="img" aria-label="' + esc(fill(l.lvlOf, { s: an.sum })) + '"><span class="mk" style="left:' + pos + '%"><em>' + an.sum + '</em></span></div>' +
        '<div class="scale-l"><span>4 · ' + l.lvlLow + '</span><span>12 · ' + l.lvlHigh + '</span></div>' +
        '<p>' + (an.sum === 4 ? l.lvlTxtMin : an.sum === 12 ? l.lvlTxtMax : an.sum < 8 ? l.lvlTxtLow : an.sum === 8 ? l.lvlTxtMid : l.lvlTxtHigh) + (an.threes.length && an.sum <= 8 ? ' ' + fill(l.lvlCrit, { l: list(an.threes) }) : '') + '</p>';
    } else lvl += '<p class="tag">' + fill(l.lvlMissing, { l: list(an.miss) }) + '</p>';
    var bal;
    if (an.complete) {
      var o = { k: an.kn, s: an.stS }, bp = (an.d + 2) / 4 * 100;
      bal = '<div class="bal" role="img" aria-label="' + esc(l.structW + ' ' + an.stS + ', ' + l.knowW + ' ' + an.kn) + '"><span class="mid"></span><span class="mk" style="left:' + bp + '%"></span></div>' +
        '<div class="scale-l"><span class="st-c">' + l.structW + ' ' + an.stS + '</span><span class="kn-c">' + l.knowW + ' ' + an.kn + '</span></div>' +
        '<p><b>' + (an.d > 0 ? l.balHeadK : an.d < 0 ? l.balHeadS : l.balHeadE) + '</b></p><p>' + alignText(an) + '</p>';
    } else bal = '<p class="tag">' + l.balWait + '</p>';
    return '<section class="rc"><h3>' + l.hLevel2 + '</h3>' + lvl + '</section>' +
      '<section class="rc"><h3>' + l.hBal2 + ' <button type="button" class="qm tip-l" aria-label="' + esc(l.balTip) + '" data-tip="' + esc(l.balTip) + '">?</button></h3>' + bal + '</section>' +
      '<section class="rc"><h3>' + l.hFoco2 + '</h3>' + focoHTML(an) + '</section>';
  }
  function alignText(an) {
    var l = L(), d = function (k) { return an.V[k] === 'r' ? '1*' : String(an.V[k]); };
    if (an.pattern === 'horizontal') return fill(l.alignOne, { a: 'Ownership', b: 'Constraints', x: d('OW'), y: d('CO') });
    if (an.pattern === 'vertical') return fill(l.alignOne, { a: 'Over-reliance', b: 'Uncertainty', x: d('OR'), y: d('UN') });
    if (an.pattern === 'inclined') return fill(l.alignBoth, { a: d('OW'), b: d('CO'), c: d('OR'), d: d('UN') });
    return l.alignNone;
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

  /* ===== Lentes: pestañas y una lente a la vez ===== */
  var active = 'OR';
  function decOptions(sel) {
    var l = L();
    return [['', l.decNone], ['reduce', l.decReduce], ['mitigate', l.decMitigate], ['accept', l.decAccept]].map(function (o) {
      return '<option value="' + o[0] + '"' + (sel === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
  }
  function stLabel(st) { var l = L(); return st === 'dec' ? '✓ ' + l.stDec : st === 'crit' ? l.stCrit : l.stPend; }
  function missText(e) { var m = elMissing(e); return m.length ? fill(L().missing, { list: words(m) }) : ''; }
  function elHTML(e) {
    var l = L(), st = elStatus(e), ix = e.id;
    return '<div class="el" data-eid="' + ix + '" data-st="' + st + '">' +
      '<label class="sr" for="t-' + ix + '">' + l.elText + '</label><input class="t" type="text" id="t-' + ix + '" data-f="text" maxlength="' + MAX_TXT + '" placeholder="' + esc(l.elTextPh) + '" value="' + esc(e.text) + '">' +
      '<div class="g">' +
      '<label class="cb full"><input type="checkbox" data-f="critical"' + (e.critical ? ' checked' : '') + '>' + l.elCrit + '</label>' +
      '<div><label class="fl" for="d-' + ix + '">' + l.elDec + '</label><select id="d-' + ix + '" data-f="decision">' + decOptions(e.decision) + '</select></div>' +
      '<div><label class="fl" for="o-' + ix + '">' + l.elOwner + '</label><input type="text" id="o-' + ix + '" data-f="owner" maxlength="120" placeholder="' + esc(l.elOwnerPh) + '" value="' + esc(e.owner) + '"></div>' +
      '<div><label class="fl" for="f-' + ix + '">' + l.elFail + '</label><input type="text" id="f-' + ix + '" data-f="ifFails" maxlength="' + MAX_TXT + '" value="' + esc(e.ifFails) + '"></div>' +
      '<div><label class="fl" for="a-' + ix + '">' + l.elAction + '</label><input type="text" id="a-' + ix + '" data-f="action" maxlength="' + MAX_TXT + '" value="' + esc(e.action) + '"></div>' +
      '<label class="cb full"><input type="checkbox" data-f="cascade"' + (e.cascade ? ' checked' : '') + '>' + l.elCascade + '</label>' +
      '<div class="full" data-casc' + (e.cascade ? '' : ' hidden') + '><label class="fl" for="w-' + ix + '">' + l.elCascadeWhat + '</label><input type="text" id="w-' + ix + '" data-f="cascadeWhat" maxlength="' + MAX_TXT + '" value="' + esc(e.cascadeWhat) + '"></div>' +
      '</div><div class="foot"><span><span class="st ' + st + '" data-stl>' + stLabel(st) + '</span> <span class="miss" data-miss>' + esc(missText(e)) + '</span></span>' +
      '<button type="button" class="btn ghost xs" data-act="del">' + l.del + '</button></div></div>';
  }
  function lensBodyHTML(k) {
    var l = L(), h = '', ln = cur.lenses[k];
    if (cur.mode === 'q') {
      h += '<fieldset aria-describedby="q-' + k + '"><legend class="sr">' + nm(k) + '</legend>';
      [1, 2, 3].forEach(function (v) {
        h += '<label class="opt" data-v="' + v + '"><input type="radio" name="r-' + k + '" value="' + v + '"><span class="n">' + v + '</span><span>' + l.c[k][v - 1] + '</span></label>';
      });
      h += '<label class="opt star" data-v="r"><input type="radio" name="r-' + k + '" value="r"><span class="n">1*</span><span>' + l.star + '</span></label></fieldset>';
      h += '<div class="note note-row"><label class="sr" for="n-' + k + '">' + l.noteLabel + '</label><input type="text" id="n-' + k + '" data-lf="note" maxlength="200" autocomplete="off" enterkeyhint="next" placeholder="' + esc(ln.q !== null ? l.noteNudge : l.noteLabel) + '" value="' + esc(ln.note) + '">' +
        '<button type="button" class="btn next-btn" data-act="next" data-next' + (ln.q !== null ? '' : ' hidden') + '></button></div>';
    } else {
      h += '<ul class="crit-ref" aria-label="' + esc(l.critRef) + '">';
      [1, 2, 3].forEach(function (v) { h += '<li data-v="' + v + '"><span class="n">' + v + '</span><span>' + l.c[k][v - 1] + '</span></li>'; });
      h += '</ul><div class="computed" data-computed></div><div data-els>';
      var els = elemsOf(k);
      if (!els.length) h += '<p class="hintline" data-noels>' + l.noElems + ' ' + esc(l.ex[k]) + '</p>';
      els.forEach(function (e) { h += elHTML(e); });
      h += '</div><div class="row spread"><button type="button" class="btn" data-act="add">' + l.addEl + '</button><button type="button" class="btn next-btn" data-act="next" data-next></button></div>';
      h += '<div class="reviewed" data-rev' + (els.length ? ' hidden' : '') + '><label><input class="cbx" type="checkbox" data-lf="reviewed"' + (ln.reviewed ? ' checked' : '') + '>' + l.reviewed + '</label>' +
        '<div class="note" data-why' + (ln.reviewed ? '' : ' hidden') + '><label class="sr" for="y-' + k + '">' + l.reviewedWhy + '</label><input type="text" id="y-' + k + '" data-lf="reason" maxlength="200" placeholder="' + esc(l.reviewedWhy) + '" value="' + esc(ln.reason) + '"></div></div>';
    }
    return h;
  }
  function buildTabs() {
    var l = L();
    $('tabs').innerHTML = K.map(function (k) {
      var g = GROUP[k];
      return '<button type="button" class="tab" role="tab" id="tab-' + k + '" data-k="' + k + '" aria-controls="lensPanel" aria-selected="' + (k === active) + '" tabindex="' + (k === active ? 0 : -1) + '">' +
        '<span class="tg ' + g + '">' + l[g + 'S'] + '</span><span class="tn">' + nm(k) + '</span><span class="tv" data-tv></span></button>';
    }).join('');
  }
  function buildPanel() {
    var l = L(), k = active, i = K.indexOf(k);
    $('lensPanel').setAttribute('aria-labelledby', 'tab-' + k);
    $('lensPanel').innerHTML = '<section class="lens" data-k="' + k + '">' +
      '<div class="lens-top"><span class="lens-name"><span class="ln">' + nm(k) + '</span>' + (l.gl[k] ? ' · ' + l.gl[k] : '') + '</span>' +
      '<span class="row"><span class="lens-nav"><button type="button" data-nav="-1" aria-label="' + l.prevL + '"' + (i === 0 ? ' disabled' : '') + '>‹</button><span class="small muted">' + fill(l.of4, { i: i + 1 }) + '</span><button type="button" data-nav="1" aria-label="' + l.nextL + '"' + (i === 3 ? ' disabled' : '') + '>›</button></span>' +
      '<button type="button" class="qm tip-l" aria-label="' + esc(l.axis[k]) + '" data-tip="' + esc(cap(l.axis[k]) + ' · ' + l[GROUP[k]]) + '">?</button></span></div>' +
      '<p class="q" id="q-' + k + '">' + l.q[k] + '</p><div data-body>' + lensBodyHTML(k) + '</div>' +
      '<div class="look" data-look hidden>' + l.look + '</div><div class="scbadge" data-sc hidden>' + l.sc + '</div></section>';
  }
  function setActive(k, focusTab) {
    active = k;
    K.forEach(function (x) { var t = $('tab-' + x); if (t) { t.setAttribute('aria-selected', x === k); t.tabIndex = x === k ? 0 : -1; } });
    buildPanel(); render();
    var sec = $('lensPanel').querySelector('.lens'); if (sec) sec.classList.add('enter');
    if (focusTab) $('tab-' + k).focus();
  }
  function rebuildLens(k) { if (k === active) { var b = $('lensPanel').querySelector('[data-body]'); if (b) b.innerHTML = lensBodyHTML(k); } }
  function syncLensUI(an) {
    var l = L();
    K.forEach(function (k) {
      var tv = document.querySelector('#tab-' + k + ' [data-tv]'); if (!tv) return;
      var V = an.V[k];
      tv.textContent = V === null ? (an.st === 'incomplete' ? '?' : '–') : V === 'r' ? '1*' : String(V) + (cur.sc[k] ? '~' : '');
      tv.className = 'tv' + (V !== null ? ' set' : an.st === 'incomplete' ? ' miss' : '');
    });
    var sec = $('lensPanel').querySelector('.lens'); if (!sec) return;
    var k = active, V = an.V[k];
    if (cur.mode === 'q') {
      sec.querySelectorAll('input[type=radio]').forEach(function (r) { r.checked = String(cur.lenses[k].q) === r.value; });
      sec.querySelectorAll('.opt').forEach(function (o) { o.classList.toggle('sel', String(cur.lenses[k].q) === o.dataset.v); });
      var nr = sec.querySelector('[data-next]');
      if (nr) nr.hidden = cur.lenses[k].q === null;
    } else {
      sec.querySelectorAll('.crit-ref li').forEach(function (li) { li.classList.toggle('on', String(num(V)) === li.dataset.v); });
      var c = sec.querySelector('[data-computed]');
      if (c) { c.textContent = V === null ? l.computedNone : fill(l.computed, { v: V === 'r' ? '1*' : V }); c.classList.toggle('none', V === null); }
      var has = elemsOf(k).length > 0;
      var rev = sec.querySelector('[data-rev]'); if (rev) rev.hidden = has;
      var ne = sec.querySelector('[data-noels]'); if (ne) ne.hidden = has;
    }
    var nb = sec.querySelector('[data-next]'); if (nb) nb.textContent = nextLens(k) ? l.nextLens : l.toExplain;
    sec.querySelector('[data-look]').hidden = !(an.st === 'incomplete' && V === null);
    sec.querySelector('[data-sc]').hidden = !cur.sc[k];
  }

  /* ===== Render del resultado ===== */
  var bannerLock = false;
  var booting = true; // no tocar la URL hasta haber leído el enlace de entrada
  // Solo toca el DOM si el contenido cambia: escribir en una línea no debe repintar el mapa ni el resultado.
  function setHTML(id, html) { var el = $(id); if (el._h !== html) { el.innerHTML = html; el._h = html; return true; } return false; }
  function render() {
    var an = analyze(), l = L(), hs = hashStr(an);
    syncLensUI(an);
    var gh = pickGhost(an);
    setHTML('map', mapSVG(an, { ghost: gh }).replace(/gzm\d+h/g, 'gzmh'));
    $('ghostKey').hidden = !gh;
    if (gh) { $('ghostKey').title = gh.title; $('ghostKey').querySelector('span').textContent = L().ghostKey; }
    setHTML('bands', bandsHTML(an));
    $('bands').classList.toggle('has-on', an.st === 'band' || an.st === 'toconfirm' || (an.st === 'incomplete' && an.minBand > 0));
    setHTML('verdict', verdictHTML(an));
    var wasEmpty = $('result').classList.contains('empty') || !$('result')._h;
    if (setHTML('result', resultHTML(an, hs)) && wasEmpty && an.st !== 'empty') { var r = $('result'); r.classList.remove('appear'); void r.offsetWidth; r.classList.add('appear'); }
    $('result').classList.toggle('empty', an.st === 'empty');
    $('bbCode').textContent = codeStr(an);
    $('bbBand').textContent = an.st === 'empty' ? '' : an.st === 'toconfirm' ? l.toConfirm : an.st === 'incomplete' ? (an.minBand ? l.bands[an.minBand] + ' · ' + l.provisional : '—') : l.bands[an.minBand];
    $('fbCodeShow').textContent = hs ? fill(l.fbCode, { c: '#' + hs }) : l.fbNoCode;
    if (!bannerLock && !booting) { try { history.replaceState(null, '', location.pathname + location.search + (hs ? '#' + hs : '')); } catch (e) {} if (!transient && canSave(cur)) rememberTab(); }
    if ($('fichaModal').classList.contains('open')) renderFicha();
  }
  function staticTexts() {
    var l = L();
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = l[e.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-html]').forEach(function (e) { e.innerHTML = l[e.dataset.i18nHtml]; });
    $('langEs').setAttribute('aria-pressed', lang === 'es'); $('langEn').setAttribute('aria-pressed', lang === 'en');
    $('legalLink').href = lang === 'es' ? '/legal/' : '/en/legal/';
    $('storeNote').textContent = storeOK ? l.storeNote : l.noStore;
    renderSaveState();
    $('title').placeholder = l.titlePh;
    $('titleHint').textContent = l.needTitle;
    $('titleTip').setAttribute('data-tip', l.titleTip); $('titleTip').setAttribute('aria-label', l.titleTip);
    $('howBtn2').setAttribute('data-tip', l.howTitle); $('howBtn2').setAttribute('aria-label', l.howTitle);
    $('legendTxt').innerHTML = l.legend;
    [['thL', l.themeL], ['thD', l.themeD], ['thS', l.themeS]].forEach(function (p) { $(p[0]).setAttribute('aria-label', p[1]); $(p[0]).title = p[1]; });
    $('themeGroup').setAttribute('aria-label', l.theme);
  }
  function syncSetup() {
    $('title').value = cur.title;
    $('modeQ').setAttribute('aria-checked', cur.mode === 'q' ? 'true' : 'false');
    $('modeD').setAttribute('aria-checked', cur.mode === 'd' ? 'true' : 'false');
    $('modeLabel').textContent = cur.mode === 'q' ? L().modeQ : L().modeD;
  }
  function focusShort(an) {
    var l = L();
    if (an.st === 'empty') return '';
    if (an.st === 'incomplete') return fill(l.sFirst, { l: list(an.miss) });
    if (an.st === 'toconfirm') return l.sTC;
    if (an.minBand === 0) return l.sNone;
    return fill(l.sPri, { l: list(an.primary), n: an.max });
  }
  function fullRender() { staticTexts(); syncSetup(); buildTabs(); buildPanel(); render(); refreshMaps(); }

  /* ===== Tema: claro, oscuro o como el sistema ===== */
  var themePref = (function () { try { var t = localStorage.getItem('gzm-theme'); if (t === 'light' || t === 'dark' || t === 'system') return t; } catch (e) {} return 'system'; })();
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  function applyTheme() {
    var t = themePref === 'system' ? (mq && mq.matches ? 'light' : 'dark') : themePref;
    document.documentElement.dataset.theme = t;
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = t === 'light' ? '#F3F2EE' : '#101214';
    document.querySelectorAll('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.themeSet === themePref); });
  }
  if (mq) { try { mq.addEventListener('change', function () { if (themePref === 'system') applyTheme(); }); } catch (e) {} }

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
          var extra = (st === 'dec' ? (l['dec' + cap(e.decision)] || '') + (e.decision === 'accept' && e.owner.trim() ? ' · ' + l.fichaAccepted + ' ' + esc(e.owner) : '') : '');
          return '<tr><td>' + (dot ? '<span class="crit-dot">●</span> ' : '') + elLine(e) + (extra ? '<br><span class="tag">' + extra + '</span>' : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
      };
      var counts = K.map(function (k) { return nm(k) + ' ' + filled(k).length + (an.V[k] === 'r' ? ' (1*: ' + esc(cur.lenses[k].reason) + ')' : ''); });
      body = '<p class="tag">' + fill(l.fichaCount, { list: counts.join(' · ') }) + '</p>' + grp(l.grpCrit, 'crit', true) + grp(l.grpPend, 'pend', false) + grp(l.grpDec, 'dec', false);
    }
    $('ficha').innerHTML =
      '<div class="f-head"><span class="t" id="fTitle">' + l.fichaT + '</span><span>' + l.fichaScale + ' · ' + date + '</span></div>' +
      '<div>' + l.fichaDec + ': ' + esc(cur.title.trim() || l.untitled) + ' · <span class="tag">' + l.fichaMode + ': ' + (cur.mode === 'q' ? l.fichaModeQ : l.fichaModeD) + '</span></div>' +
      (flag ? '<div class="f-flag">' + flag + '</div>' : '') +
      '<div class="bands' + (an.st === 'band' || an.st === 'toconfirm' || (an.st === 'incomplete' && an.minBand > 0) ? ' has-on' : '') + '">' + bandsHTML(an) + '</div><div class="verdict">' + verdictHTML(an) + '</div>' +
      '<div class="f-grid"><div>' + mapSVG(an) + '<div class="legend">' + l.legend + '</div></div>' +
      '<div class="res">' + resultHTML(an, hs) + '</div></div>' +
      body +
      '<div class="f-foot"><p>' + l.fichaLegend + '</p><p>' + l.foot1 + '</p><p>' + l.fichaFoot + ' · grayzonesmapper.com · ' + l.badge + ' · © José Luis Sanz Bretón</p></div>';
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

  /* ===== Guardado local ===== */
  var saveT = null;
  function hasContent(m) {
    return !!(m.elements.length || K.some(function (k) { var x = m.lenses[k]; return x.q !== null || x.note.trim() || x.reviewed; }));
  }
  // Solo se guarda un mapa con título (así no se acumulan mapas sin nombre).
  function canSave(m) { return !!m.title.trim(); }
  // Versiones automáticas: al reabrir un mapa guardado y cambiar su código, se guarda antes cómo estaba (una vez por sesión).
  // Un mapa nuevo no crea versiones mientras se rellena por primera vez.
  var base = null; // { data, code, saved, snapped }
  var verCache = []; // versiones del mapa abierto: { at, code, V }
  function loadVerCache() {
    if (!storeOK) { verCache = []; return Promise.resolve(); }
    var id = cur.id;
    return GZDB.versionsOf(id).then(function (vs) {
      if (id !== cur.id) return;
      verCache = vs.map(function (v) { var r = analyzeMap(v.data); return { at: v.at, code: r.code, V: r.an.V, geo: geoSig(r.an.V) }; });
      render();
    }, function () {});
  }
  // La versión anterior que se dibuja: la más reciente con un código distinto del actual.
  function geoSig(V) { return K.map(function (k) { return V[k] == null ? '-' : String(num(V[k])); }).join(''); }
  function pickGhost(an) {
    if (!verCache.length || an.st === 'empty') return null;
    // Se compara la posición (1* cuenta como 1), no el texto del código: si no, una versión idéntica en el dibujo taparía la anterior.
    var g = geoSig(an.V);
    var v = verCache.filter(function (x) { return x.geo !== g && /[123]/.test(x.geo); })[0];
    if (!v) return null;
    var d = new Date(v.at).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return { V: v.V, code: v.code, date: d, title: fill(L().ghostTitle, { d: d, c: v.code }) };
  }
  function setBase(saved) { var an = analyze(); base = { data: JSON.parse(JSON.stringify(cur)), code: codeStr(an), geo: geoSig(an.V), saved: !!saved, snapped: false }; }
  function maybeAutoVersion() {
    if (!storeOK || !base || !base.saved || base.snapped || !canSave(cur)) return;
    // Solo cuenta un cambio de posición en la matriz (1* y 1 ocupan el mismo sitio): así no se acumulan versiones iguales.
    if (geoSig(analyze().V) === base.geo) return;
    base.snapped = true;
    if (verCache.length && verCache[0].geo === base.geo) return; // la última versión ya guarda esa posición
    GZDB.put('versions', { id: uid(), mapId: cur.id, at: base.data.updated || Date.now(), code: base.code, kind: 'auto', data: base.data }).then(refreshMaps, function () {});
  }
  function syncTitleHint() {
    var h = $('titleHint'); if (!h) return;
    h.hidden = !(storeOK && hasContent(cur) && !canSave(cur));
  }
  function touch() {
    cur.updated = Date.now(); dirty = true;
    if (transient) { transient = null; clearBanners(); }
    maybeAutoVersion();
    syncTitleHint();
    clearTimeout(saveT);
    saveT = setTimeout(saveNow, 300);
  }
  var persistAsked = false, lastSave = null, saveErrShown = false;
  // diskUpdated: la marca «updated» del mapa tal como esta pestaña lo leyó o lo guardó por última vez.
  // Si en disco hay otra, es que otra pestaña lo ha cambiado: no se pisa.
  var diskUpdated = null, dirty = false, saveQ = Promise.resolve();
  var bc = null; try { bc = 'BroadcastChannel' in window ? new BroadcastChannel('gzm') : null; } catch (e) { bc = null; }
  function saveNow() {
    clearTimeout(saveT); saveT = null;
    if (!storeOK || !canSave(cur)) return Promise.resolve();
    // La foto del mapa se toma ahora, no cuando le toque guardar: si entre medias se abre otro mapa, se guarda el que había.
    var snap = JSON.parse(JSON.stringify(cur)), known = cur.id === snap.id ? diskUpdated : null;
    var run = function () { return doSave(snap, known); };
    saveQ = saveQ.then(run, run);
    return saveQ;
  }
  function doSave(snap, known) {
    if (!persistAsked && navigator.storage && navigator.storage.persist) { persistAsked = true; navigator.storage.persist().catch(function () {}); }
    if (cur.id === snap.id && diskUpdated !== null) known = diskUpdated; // un guardado anterior de esta pestaña ya lo actualizó
    return GZDB.get('maps', snap.id).then(function (stored) {
      var other = stored && known !== null && stored.updated !== known && stored.updated !== snap.updated ? stored : null;
      return (other ? keepOther(other) : Promise.resolve()).then(function () { return GZDB.put('maps', snap); }).then(function () {
        if (cur.id === snap.id) { diskUpdated = snap.updated; if (cur.updated === snap.updated) dirty = false; }
        if (bc) { try { bc.postMessage({ t: 'saved', id: snap.id, updated: snap.updated }); } catch (e) {} }
        return GZDB.put('meta', { key: 'current', id: snap.id });
      }).then(function () { lastSave = { ok: true, at: Date.now() }; saveErrShown = false; if (other) toast(L().conflictTab, 9000); rememberTab(); refreshMaps(); });
    }).catch(function (err) {
      var e = (err && (err.name || err.message)) || 'error';
      lastSave = { ok: false, at: Date.now(), e: e };
      if (!saveErrShown) { saveErrShown = true; toast(fill(L().saveErr, { e: e }), 9000); }
      refreshMaps();
    });
  }
  // Otra pestaña guardó este mapa mientras aquí se editaba: manda lo que se está editando aquí,
  // y lo que había guardado la otra pestaña queda en el historial.
  function keepOther(stored) {
    var an = analyzeMap(stored);
    return GZDB.put('versions', { id: uid(), mapId: stored.id, at: stored.updated, code: an.code, kind: 'tab', data: stored }).then(function () { if (stored.id === cur.id) loadVerCache(); }, function () {});
  }
  // Si otra pestaña guarda el mapa que está abierto aquí y aquí no hay cambios pendientes, se recarga.
  function syncFromDisk(quiet) {
    if (!storeOK || !canSave(cur) || dirty || diskUpdated === null) return;
    var id = cur.id;
    GZDB.get('maps', id).then(function (stored) {
      if (!stored || id !== cur.id || dirty || stored.updated === diskUpdated) return;
      openMap(stored, null, true);
      if (!quiet) toast(L().syncedTab);
    }).catch(function () {});
  }
  if (bc) bc.onmessage = function (ev) {
    var d = ev.data || {};
    if (d.t !== 'saved') return;
    if (d.id === cur.id) syncFromDisk(); else refreshMaps();
  };
  // Cada pestaña recuerda qué mapa tenía abierto y con qué enlace, para que al recargar abra ese y no otro.
  function rememberTab() {
    try { sessionStorage.setItem('gzm-tab', JSON.stringify({ id: cur.id, hash: location.hash })); } catch (e) {}
  }
  function analyzeMap(m) { var saved = cur; cur = normMap(m); var an = analyze(), code = codeStr(an); cur = saved; return { an: an, code: code }; }
  function bandName(an) {
    var l = L();
    if (an.st === 'empty') return '—';
    if (an.st === 'toconfirm') return l.toConfirm;
    if (an.st === 'incomplete') return an.minBand ? l.bands[an.minBand] + ' · ' + l.provisional : (lang === 'es' ? 'Incompleto' : 'Incomplete');
    return l.bands[an.minBand];
  }
  function renderSaveState() {
    var l = L(), el = $('saveState'); if (!el) return;
    if (!lastSave) { el.textContent = ''; return; }
    el.textContent = lastSave.ok ? fill(l.savedOk, { t: new Date(lastSave.at).toLocaleTimeString(lang === 'es' ? 'es-ES' : 'en-GB') }) : fill(l.saveErr, { e: lastSave.e });
    el.className = 'small ' + (lastSave.ok ? 'ok' : 'err');
  }
  var exportCache = { maps: null, versions: null };
  function refreshMaps() {
    renderSaveState();
    var l = L(), loc = lang === 'es' ? 'es-ES' : 'en-GB';
    if (!storeOK) { $('mapList').innerHTML = ''; $('histList').innerHTML = ''; $('mapsCount').textContent = ''; return; }
    GZDB.all('versions').then(function (vs) { exportCache.versions = vs; }, function () {});
    GZDB.all('maps').then(function (maps) {
      exportCache.maps = maps.slice();
      maps.sort(function (a, b) { return b.updated - a.updated; });
      $('mapsCount').textContent = maps.length ? String(maps.length) : '';
      if (!maps.length) { $('mapList').innerHTML = '<p class="empty-note">' + l.mapsEmptyTitle + ' ' + l.noMaps + '</p>'; return; }
      $('mapList').innerHTML = maps.map(function (m) {
        var r = analyzeMap(m), isCur = m.id === cur.id;
        return '<div class="card' + (isCur ? ' cur' : ' pick') + '"' + (isCur ? '' : ' role="button" tabindex="0" data-open="' + esc(m.id) + '" aria-label="' + esc(l.open + ': ' + (m.title.trim() || l.untitled)) + '"') + '><span class="ct">' + esc(m.title.trim() || l.untitled) + '</span><span class="cc">' + esc(r.code) + '</span>' +
          '<span class="cm">' + esc(bandName(r.an)) + ' · ' + (m.mode === 'd' ? l.fichaModeD : l.fichaModeQ) + ' · ' + new Date(m.updated).toLocaleDateString(loc) + (isCur ? ' <span class="pill">' + l.openMark + '</span>' : '') + '</span>' +
          '<span class="ca">' +
          '<button type="button" class="btn ghost xs danger" data-del="' + esc(m.id) + '">' + l.delMap + '</button></span></div>';
      }).join('');
    }).catch(function () {});
    loadVerCache();
    GZDB.versionsOf(cur.id).then(function (vs) {
      if (!vs.length) { $('histList').innerHTML = '<p class="empty-note">' + l.noHist + '</p>'; return; }
      var now = '<div class="card cur"><span class="ct small">' + l.vNow + '</span><span class="cc">' + esc(codeStr(analyze())) + '</span><span class="cm">' + esc(bandName(analyze())) + '</span><span class="ca"></span></div>';
      $('histList').innerHTML = now + vs.map(function (v) {
        var r = analyzeMap(v.data), kind = v.kind === 'auto' ? l.vAuto : v.kind === 'restore' ? l.vRestore : v.kind === 'tab' ? l.vTab : l.vManual;
        return '<div class="card"><span class="ct small">' + new Date(v.at).toLocaleString(loc) + '</span><span class="cc">' + esc(v.code || r.code) + '</span>' +
          '<span class="cm">' + esc(bandName(r.an)) + ' · ' + kind + '</span><span class="ca"><button type="button" class="btn xs" data-restore="' + esc(v.id) + '">' + l.restore + '</button></span></div>';
      }).join('');
    }).catch(function () {});
  }
  function saveVersion(silent) {
    if (!storeOK || !hasContent(cur)) return;
    if (!canSave(cur)) { if (!silent) { toast(L().needTitleToast); $('title').focus(); } return; }
    if (transient) { transient = null; clearBanners(); }
    saveNow().then(function () {
      if (base) base.snapped = true; // ya hay una versión de este estado
      return GZDB.put('versions', { id: uid(), mapId: cur.id, at: Date.now(), code: codeStr(analyze()), kind: 'manual', data: JSON.parse(JSON.stringify(cur)) });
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
    b.sc = {}; if (m.sc && typeof m.sc === 'object') K.forEach(function (k) { if (m.sc[k] === true) b.sc[k] = true; });
    b.linkConfirmed = m.linkConfirmed === true;
    b.created = typeof m.created === 'number' ? m.created : Date.now();
    b.updated = typeof m.updated === 'number' ? m.updated : Date.now();
    return b;
  }
  function openMap(m, why, keepActive) {
    clearTimeout(saveT); saveT = null;
    cur = normMap(m); transient = why || null; dirty = false;
    diskUpdated = !why && canSave(cur) ? cur.updated : null;
    setBase(!why && canSave(cur));
    var firstMissing = K.filter(function (k) { return val(k) === null; })[0];
    if (!keepActive || K.indexOf(active) < 0) active = firstMissing || 'OR';
    verCache = [];
    fullRender();
    syncTitleHint();
    loadVerCache();
  }
  function newMap() {
    saveNow();
    clearBanners();
    openMap(blankMap());
    closeDrawer();
    window.scrollTo(0, 0);
    $('title').focus();
  }

  /* ===== Enlaces ===== */
  function clearBanners() { $('banners').innerHTML = ''; bannerLock = false; }
  function banner(msg, alert, buttons) {
    var b = $('banners');
    b.innerHTML = '<div class="banner"' + (alert ? ' role="alert"' : '') + '><p>' + msg + '</p>' + (buttons.length ? '<div class="row">' + buttons.map(function (x, i) {
      return '<button class="btn xs' + (i === 0 ? ' primary' : '') + '" type="button" data-b="' + i + '">' + x[0] + '</button>';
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

  /* ===== Diálogos y panel ===== */
  var lastFocus = null;
  function openModal(id) { lastFocus = document.activeElement; $(id).classList.add('open'); var f = $(id).querySelector('button,input,textarea'); if (f) f.focus(); }
  function closeModal(el) { el.classList.remove('open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function openDrawer() { lastFocus = document.activeElement; refreshMaps(); $('drawer').classList.add('open'); $('scrim').classList.add('open'); $('mapsBtn').setAttribute('aria-pressed', 'true'); $('drawerClose').focus(); }
  function closeDrawer() { if (!$('drawer').classList.contains('open')) return; $('drawer').classList.remove('open'); $('scrim').classList.remove('open'); $('mapsBtn').setAttribute('aria-pressed', 'false'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  /* ===== Eventos ===== */
  var panel = $('lensPanel');
  function findEl(target) {
    var box = target.closest('.el'); if (!box) return null;
    var id = box.dataset.eid;
    return { box: box, e: cur.elements.filter(function (x) { return x.id === id; })[0] };
  }
  function updateElUI(box, e) {
    var st = elStatus(e); box.dataset.st = st;
    var s = box.querySelector('[data-stl]'); s.className = 'st ' + st; s.textContent = stLabel(st);
    box.querySelector('[data-miss]').textContent = missText(e);
  }
  // Siguiente lente sin cifra (o la siguiente en orden); null si ya están todas.
  function nextLens(k) {
    var rest = K.slice(K.indexOf(k) + 1).concat(K.slice(0, K.indexOf(k)));
    var empty = rest.filter(function (x) { return val(x) === null; })[0];
    if (empty) return empty;
    return K.indexOf(k) < 3 ? K[K.indexOf(k) + 1] : null;
  }
  function goNext() {
    var n = nextLens(active);
    if (n) setActive(n);
    else { var r = $('result'); r.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash'); }
  }
  function onField(ev) {
    var t = ev.target, sec = t.closest('.lens'); if (!sec) return;
    var k = sec.dataset.k;
    if (t.type === 'radio' && t.name === 'r-' + k) {
      cur.lenses[k].q = t.value === 'r' ? 'r' : Number(t.value);
      if (cur.sc[k]) delete cur.sc[k];
      cur.linkConfirmed = false;
      touch(); render();
      // No salta sola: invita a escribir la línea y deja a mano «Siguiente lente».
      var note = $('n-' + k);
      if (note) { note.placeholder = L().noteNudge; if (!note.value) setTimeout(function () { note.focus({ preventScroll: true }); }, 180); }
      return;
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
  panel.addEventListener('change', onField);
  panel.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.lf === 'note') { ev.preventDefault(); goNext(); } });
  panel.addEventListener('input', function (ev) { if (ev.target.type === 'text') onField(ev); });
  panel.addEventListener('click', function (ev) {
    var nv = ev.target.closest('button[data-nav]');
    if (nv) { var i = K.indexOf(active) + Number(nv.dataset.nav); if (i >= 0 && i < 4) setActive(K[i]); return; }
    var b = ev.target.closest('button[data-act]'); if (!b) return;
    var k = active;
    if (b.dataset.act === 'next') { goNext(); return; }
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
      var add = panel.querySelector('button[data-act="add"]'); if (add) add.focus();
    }
  });
  $('tabs').addEventListener('click', function (ev) { var t = ev.target.closest('.tab'); if (t) setActive(t.dataset.k); });
  $('tabs').addEventListener('keydown', function (ev) {
    var i = K.indexOf(active);
    if (ev.key === 'ArrowRight') { ev.preventDefault(); setActive(K[(i + 1) % 4], true); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); setActive(K[(i + 3) % 4], true); }
  });
  function setMode(m) {
    if (cur.mode === m) return;
    cur.mode = m; cur.linkConfirmed = false; cur.sc = {};
    syncSetup(); buildPanel(); touch(); render();
  }
  $('modeQ').addEventListener('click', function () { setMode('q'); });
  $('modeD').addEventListener('click', function () { setMode('d'); });
  $('mapsBtn').addEventListener('click', function () { closeMenus(); openDrawer(); });
  $('printMenuBtn').addEventListener('click', function () { closeMenus(); renderFicha(); saveVersion(true); window.print(); });
  /* Menús desplegables de la cabecera */
  function closeMenus(except) {
    document.querySelectorAll('.dd.open').forEach(function (d) { if (d !== except) { d.classList.remove('open'); d.querySelector('.ddb').setAttribute('aria-expanded', 'false'); } });
  }
  document.querySelectorAll('.dd').forEach(function (dd) {
    var b = dd.querySelector('.ddb'), items = function () { return Array.prototype.slice.call(dd.querySelectorAll('.ddm [role^="menuitem"]')); };
    b.addEventListener('click', function () {
      var open = !dd.classList.contains('open'); closeMenus(dd);
      dd.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
      if (open) { var it = items()[0]; if (it) it.focus(); }
    });
    b.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); if (!dd.classList.contains('open')) b.click(); else items()[0].focus(); } });
    dd.querySelector('.ddm').addEventListener('keydown', function (e) {
      var its = items(), i = its.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); its[(i + 1) % its.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
      else if (e.key === 'Escape') { e.stopPropagation(); closeMenus(); b.focus(); }
      else if (e.key === 'Tab') closeMenus();
    });
    dd.querySelector('.ddm').addEventListener('click', function (e) { if (e.target.closest('[role^="menuitem"]')) closeMenus(); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeMenus(); });
  $('drawerClose').addEventListener('click', closeDrawer);
  $('scrim').addEventListener('click', closeDrawer);
  $('title').addEventListener('input', function (e) { cur.title = e.target.value.slice(0, 140); touch(); });
  function setLang(x) {
    if (lang === x) return;
    lang = x; try { localStorage.setItem('gzm-lang', lang); } catch (e) {}
    var keep = transient;
    fullRender();
    if (keep) banner(keep === 'linkD' ? L().fromLinkD : L().fromLink, false, []);
  }
  $('langEs').addEventListener('click', function () { setLang('es'); });
  $('langEn').addEventListener('click', function () { setLang('en'); });
  document.querySelectorAll('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () { themePref = b.dataset.themeSet; try { localStorage.setItem('gzm-theme', themePref); } catch (e) {} applyTheme(); });
  });
  $('newMapBtn').addEventListener('click', newMap);
  $('newMapBtn2').addEventListener('click', newMap);
  $('versionBtn').addEventListener('click', function () { saveVersion(false); });
  $('bbGo').addEventListener('click', function () { $('stage').scrollIntoView({ behavior: 'smooth' }); });
  $('howBtn').addEventListener('click', function () { openModal('helpModal'); });
  $('howBtn2').addEventListener('click', function () { openModal('helpModal'); });
  $('fbOpen').addEventListener('click', function () { openModal('fbModal'); });
  document.querySelectorAll('.modal [data-close]').forEach(function (b) { b.addEventListener('click', function () { closeModal(b.closest('.modal')); }); });
  document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('click', function (ev) { if (ev.target === m) closeModal(m); }); });
  $('mapList').addEventListener('click', function (ev) {
    var d = ev.target.closest('[data-del]'), o = d ? null : ev.target.closest('[data-open]');
    if (o) {
      saveNow().then(function () { return GZDB.get('maps', o.dataset.open); }).then(function (m) {
        if (m) { clearBanners(); openMap(m); closeDrawer(); GZDB.put('meta', { key: 'current', id: m.id }).catch(function () {}); }
      });
    } else if (d) {
      if (!window.confirm(L().delConfirm)) return;
      var id = d.dataset.del;
      GZDB.deleteMap(id).then(function () { if (id === cur.id) openMap(blankMap()); else refreshMaps(); });
    }
  });
  $('mapList').addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('pick')) { ev.preventDefault(); ev.target.click(); }
  });
  $('histList').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-restore]'); if (!b) return;
    if (!window.confirm(L().restoreConfirm)) return;
    GZDB.versionsOf(cur.id).then(function (vs) {
      var v = vs.filter(function (x) { return x.id === b.dataset.restore; })[0]; if (!v) return;
      var before = JSON.parse(JSON.stringify(cur));
      GZDB.put('versions', { id: uid(), mapId: cur.id, at: Date.now(), code: codeStr(analyze()), kind: 'restore', data: before }).catch(function () {});
      var m = normMap(v.data); m.id = cur.id; m.title = m.title || before.title; m.updated = Date.now();
      var du = diskUpdated; openMap(m); diskUpdated = du; base.snapped = true; touch(); closeDrawer();
    });
  });
  $('wipeBtn').addEventListener('click', function () {
    if (!window.confirm(L().wipeConfirm)) return;
    clearTimeout(saveT);
    GZDB.clearAll().then(function () { clearBanners(); openMap(blankMap()); });
  });
  // La descarga se arma dentro del mismo clic, sin esperar a la base de datos: Safari bloquea las descargas que empiezan después.
  function exportMaps() {
    if (!storeOK) { toast(L().exportErr); return; }
    if (!exportCache.maps) {
      // Aún no se ha leído la lista (muy al principio): se lee y se avisa para repetir el clic.
      refreshMaps(); toast(L().exportErr); return;
    }
    try {
      var maps = exportCache.maps.filter(function (m) { return m.id !== cur.id; });
      if (canSave(cur)) maps.push(JSON.parse(JSON.stringify(cur)));
      else { var old = exportCache.maps.filter(function (m) { return m.id === cur.id; })[0]; if (old) maps.push(old); }
      if (!maps.length) { toast(L().exportNone, 6000); return; }
      var ids = maps.map(function (m) { return m.id; });
      var vers = (exportCache.versions || []).filter(function (v) { return ids.indexOf(v.mapId) >= 0; });
      var data = { format: 'gz-mapa', version: 2, exported: new Date().toISOString(), maps: maps, versions: vers };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'gray-zones-mapas-' + new Date().toISOString().slice(0, 10) + '.json';
      a.rel = 'noopener'; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
    } catch (e) { toast(L().exportErr); }
    saveNow();
  }
  $('exportBtn').addEventListener('click', exportMaps);
  $('exportMenuBtn').addEventListener('click', function () { closeMenus(); exportMaps(); });
  $('importMenuBtn').addEventListener('click', function () { closeMenus(); $('importFile').click(); });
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
      }).map(function (v) { return { id: v.id.slice(0, 80), mapId: v.mapId, at: v.at, code: str(v.code, 40), kind: ['auto', 'manual', 'restore', 'tab'].indexOf(v.kind) >= 0 ? v.kind : 'manual', data: normMap(v.data) }; });
      GZDB.putMany('maps', maps).then(function () { return vers.length ? GZDB.putMany('versions', vers) : null; })
        .then(function () { toast(fill(L().importOk, { n: maps.length })); var same = maps.filter(function (m) { return m.id === cur.id; })[0]; if (same) openMap(same, null, true); else if (!hasContent(cur) && !cur.title.trim()) { var top = maps.slice().sort(function (x, y) { return y.updated - x.updated; })[0]; if (top) { clearBanners(); openMap(top); saveNow(); } } refreshMaps(); }, function () { toast(L().importBad); });
    };
    rd.readAsText(f);
    ev.target.value = '';
  });
  var toastT;
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; clearTimeout(toastT); toastT = setTimeout(function () { t.textContent = ''; }, ms || 3000); }
  $('copyBtn').addEventListener('click', function () {
    var hs = hashStr(); var url = location.origin + location.pathname + (hs ? '#' + hs : '');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(L().copied); }, function () { toast(L().copyFail); });
    else toast(L().copyFail);
  });
  $('fichaBtn').addEventListener('click', function () { renderFicha(); openModal('fichaModal'); });
  $('closeBtn').addEventListener('click', function () { closeModal($('fichaModal')); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.modal.open');
    if (open) closeModal(open); else closeDrawer();
  });
  $('printBtn').addEventListener('click', function () { renderFicha(); saveVersion(true); window.print(); });
  window.addEventListener('beforeprint', renderFicha);
  window.addEventListener('hashchange', function () {
    var h = location.hash;
    if (h && ('#' + hashStr()) !== h) { saveNow(); clearBanners(); readLocation(); }
  });
  // Guarda en cuanto la página se oculta o se cierra (Safari puede cortar el guardado diferido).
  window.addEventListener('pagehide', function () { saveNow(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') saveNow(); else syncFromDisk(); });
  window.addEventListener('focus', function () { syncFromDisk(); });
  // Al volver con «atrás», si la página viene de la caché del navegador, recarga el mapa guardado.
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted || !storeOK) return;
    GZDB.get('meta', 'current').then(function (m) { return m ? GZDB.get('maps', m.id) : null; }).then(function (map) { if (map && map.updated >= cur.updated) openMap(map); });
  });
  $('fbForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, st = $('fbStatus');
    $('fbCode').value = hashStr(); $('fbMode').value = cur.mode; $('fbLang').value = lang; $('fbVer').value = T[lang].badge;
    var body = new URLSearchParams(new FormData(f)).toString();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) { if (!r.ok) throw new Error(r.status); st.textContent = L().fbOk; f.reset(); })
      .catch(function () { st.textContent = L().fbErr; });
  });

  /* ===== Inicio ===== */
  applyTheme();
  fullRender();
  GZDB.available().then(function (ok) {
    storeOK = ok;
    staticTexts();
    if (!ok) toast(fill(L().saveErr, { e: 'IndexedDB' }), 9000);
    var tab = null; try { tab = JSON.parse(sessionStorage.getItem('gzm-tab') || 'null'); } catch (e) { tab = null; }
    // Al recargar una pestaña, si la URL es la que esta misma pestaña escribió, se abre su mapa (aunque otra pestaña lo haya cambiado).
    var mine = tab && tab.id && location.hash && tab.hash === location.hash;
    var loadSaved = ok ? (mine ? GZDB.get('maps', tab.id) : Promise.resolve(null)).then(function (m) { return m ? { id: m.id, own: m } : GZDB.get('meta', 'current'); })
      .then(function (m) { return m && m.own ? m.own : m ? GZDB.get('maps', m.id) : null; })
      .then(function (map) {
        if (map) return map;
        // Sin marca de mapa abierto: abre el más reciente.
        return GZDB.all('maps').then(function (all) { all.sort(function (a, b) { return b.updated - a.updated; }); return all[0] || null; });
      }) : Promise.resolve(null);
    return loadSaved.then(function (map) {
      booting = false;
      // Al recargar, la URL trae el código del mapa abierto: si coincide, se abre el guardado (con su diario).
      if (map) {
        var same = location.hash === '#' + (function () { var saved = cur; cur = normMap(map); var h = hashStr(); cur = saved; return h; })();
        if (!location.hash || location.hash === '#' || same || (mine && map.id === tab.id)) { openMap(map); return; }
      }
      if (readLocation()) { refreshMaps(); return; }
      refreshMaps(); render();
    });
  }).catch(function () { storeOK = false; booting = false; staticTexts(); readLocation(); });
})();
