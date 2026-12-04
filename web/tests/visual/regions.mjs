/**
 * Catálogo de regiões da medição visual, com a geometria copiada de MainScene/Layout do Java
 * (commit 64b34c1). A lista vem em ordem de prioridade: cada pixel pertence somente à primeira
 * região que o contém, então botão, ícone e rótulo nunca compartilham pixels.
 * Nada aqui é limite de aprovação: são apenas recortes onde as métricas são calculadas.
 */
const mock = (x0, y0, x1, y1) => ({ x: 12.8 + 0.8611 * x0, y: 43.1 + 0.8661 * y0, width: 0.8611 * (x1 - x0), height: 0.8661 * (y1 - y0) })
const f32 = Math.fround
const body = (n) => f32(n * f32(0.92))
const secondary = (n) => f32(n * f32(0.9))
const cx = (r) => r.x + r.width / 2
const cy = (r) => r.y + r.height / 2
const scaled = (r, k) => ({ x: cx(r) - r.width * k / 2, y: cy(r) - r.height * k / 2, width: r.width * k, height: r.height * k })
const moved = (r, dx, dy) => ({ ...r, x: r.x + dx, y: r.y + dy })
const grow = (r, dx, dy = dx) => ({ x: r.x - dx, y: r.y - dy, width: r.width + 2 * dx, height: r.height + 2 * dy })
const fitInside = ([w, h], box) => { const k = Math.min(box.width / w, box.height / h); return { x: cx(box) - w * k / 2, y: cy(box) - h * k / 2, width: w * k, height: h * k } }
const metrics = (size) => ({ ascent: Math.trunc(0.95 + 0.92 * size), descent: Math.trunc(0.95 + 0.41 * size) })
/** Faixa da linha de texto: [baseline − ascent, baseline + descent] com a baseline de TextPainter.centerBaseline. */
const lineBox = (x, width, centerY, size, outline = 0) => {
  const m = metrics(size), height = m.ascent + m.descent
  return { x: x - outline / 2, y: centerY - height / 2 - outline / 2, width: width + outline, height: height + outline }
}
const centeredLine = (box, size, outline = 0) => lineBox(box.x, box.width, cy(box), size, outline)

export const Layout = {
  logo: mock(126, 58, 338, 245), navList: mock(137.75, 264.45, 326.25, 338.55), navAlerts: mock(132.7, 361.55, 331.3, 434.45),
  navRecord: mock(126, 456, 338, 533), textField: mock(358, 68, 1190, 133), add: mock(1222, 65, 1462, 133),
  mainPanel: mock(351, 170, 966, 655), mainRibbon: mock(395, 155, 617, 217), mainRibbonWide: mock(380, 155, 650, 217),
  clear: mock(815, 180, 945, 229), mainBadge: mock(813, 140, 911, 216), summaryPanel: mock(991, 167, 1474, 650),
  summaryRibbon: mock(1027, 153, 1228, 212), summaryHeart: mock(1037, 232, 1208, 352), summaryText: mock(1236, 255, 1385, 325),
  progressBar: mock(1037, 364, 1430, 401), notesArea: mock(1030, 414, 1225, 558), notesLabel: mock(1018, 558, 1245, 630),
  achievementTile: mock(1290, 428, 1390, 560), achievementLabel: mock(1245, 564, 1440, 630), playerPill: mock(144, 680, 320, 734),
  playerPrevious: mock(151, 684, 197, 730), playerPause: mock(209, 684, 255, 730), playerNext: mock(267, 684, 313, 730),
  footerMessage: mock(351, 680, 1212, 734), newBadge: mock(1222.55, 674.49, 1414.15, 738.01), footerHeart: mock(1437, 690, 1475, 724),
  row: (i) => mock(381, [231, 298, 366, 433, 505, 572][i], 938, [290, 354, 424, 490, 560, 628][i]),
}
const cardRect = (i) => { const first = Layout.row(0); return { x: first.x, y: 248 + (334 - (3 * 74 + 2 * 34)) / 2 + i * 108, width: first.width, height: 74 } }
const checkRect = (r) => { const h = r.height, size = h * 0.55; return { x: r.x + h * 0.67 - size / 2, y: cy(r) - size / 2, width: size, height: size } }
const closeRect = (r) => { const cs = r.height * 0.5; return { x: r.x + r.width - r.height * 0.45 - cs, y: cy(r) - cs / 2, width: cs, height: cs } }
const toggleRect = (r) => { const h = r.height, tw = h * 0.95; return { x: r.x + r.width - h * 1.05 - tw / 2, y: cy(r) - tw * 62 / 240, width: tw, height: tw * 62 / 120 } }
const iconAsset = (icon) => icon === 'ICON_COUNTER' ? 'iconCounter' : icon === 'ICON_HISTORY' ? 'iconHistory' : 'iconAchievements'
const medalAsset = { NONE: 'achNone', STARS: 'achStars', BRONZE: 'achBronze', SILVER: 'achSilver', GOLD: 'achGold', MAX: 'achMax' }

/**
 * @param model ScreenModel Java (fixture)
 * @param dims dimensões naturais dos PNGs por AssetId
 * @param javaText (text, size) → { width, visual } medidos pela sonda Java em S=1
 */
export function buildRegions(model, dims, javaText) {
  const text = [], sprite = []
  const T = (name, rect) => text.push([name, 'com texto', rect])
  const P = (name, rect) => sprite.push([name, 'sem texto', rect])

  // Logo
  const logo = Layout.logo
  const line1 = { x: logo.x + logo.width * 0.0407, y: logo.y + logo.height * 0.2745, width: logo.width * 0.9, height: logo.height * 0.25 }
  const line2 = { x: logo.x + logo.width * 0.0407, y: logo.y + logo.height * 0.4937, width: logo.width * 0.9, height: logo.height * 0.25 }
  T('logo-line-notes', centeredLine(line2, 27.6, 6)); T('logo-line-observer', centeredLine(line1, 27.6, 6))

  // Navegação: MainScene.navButton
  for (const [key, r, icon, label, size] of [['list', Layout.navList, 'tinyHeart', 'LIST', f32(27.9)], ['alerts', Layout.navAlerts, 'tinyStar', 'ALERTS', 26], ['record', Layout.navRecord, 'tinyBook', 'RECORD', 24]]) {
    const h = r.height, share = label === 'LIST' ? 0.235 : label === 'ALERTS' ? 0.192 : 0.28, hs = label === 'RECORD' ? 0.523 : 0.513
    const fitted = fitInside(dims[icon], { x: r.x, y: cy(r) - h * hs / 2, width: r.width * share, height: h * hs })
    const ivw = fitted.width * (label === 'ALERTS' ? 47 / 48 : 1), ivh = fitted.height * (label === 'LIST' ? 45 / 46 : label === 'RECORD' ? 48 / 49 : 1)
    const visual = javaText(label, size).visual
    const groupX = cx(r) - (ivw + 10 + visual.width + 5) / 2
    const textLeft = groupX + ivw + 10
    T(`nav-${key}-label`, { x: textLeft, y: cy(r) - visual.height / 2 - 2.5, width: visual.width + 5, height: visual.height + 5 })
    P(`nav-${key}-icon`, { x: groupX, y: cy(r) - ivh / 2, width: fitted.width, height: fitted.height })
  }

  // Campo e + ADD
  const field = Layout.textField, fh = field.height, hintX = field.x + fh * 1.25
  T('input-placeholder', lineBox(hintX, field.x + field.width - fh * 0.7 - hintX, cy(field), secondary(25)))
  P('input-pencil', { x: field.x + fh * 0.36, y: cy(field) - fh * 0.36, width: fh * 0.72, height: fh * 0.72 })
  const addVisual = fitInside(dims.buttonAdd, Layout.add)
  T('add-label', centeredLine(moved(scaled(addVisual, 0.86), 0, 3), 32, 5))

  // Painel central
  // Desvio do Java (docs/desvios-java.md): a web usa a faixa normal com "Alertas" na página ALERTS.
  const ribbon = Layout.mainRibbon
  const title = model.mode === 'TASKS' ? 'Tarefas' : model.mode === 'OBSERVERS' ? 'Alertas' : 'Histórico'
  const accented = title === 'Histórico', titleSize = title.length > 10 ? 29 : accented ? 28 : 31
  T('main-ribbon-title', centeredLine({ x: ribbon.x + ribbon.width * 0.16, y: ribbon.y + ribbon.height * (accented ? 0.30 : 0.27), width: ribbon.width * 0.68, height: ribbon.height * 0.55 }, titleSize, 5))
  if (model.mode === 'TASKS') {
    T('task-page-label', centeredLine(moved(scaled(Layout.mainBadge, 0.88), 0, 3), 28))
    for (let i = 0; i < 6; i++) {
      const r = Layout.row(i), h = r.height, x = r.x + h * 1.25, task = model.tasks[i]
      if (task) {
        const titleMax = r.x + r.width - h * 1.1 - x
        T(`task-${i + 1}-title`, { x, y: r.y + 3, width: titleMax, height: h - 6 })
        P(`task-${i + 1}-checkbox`, fitInside(dims[task.done ? 'checkMark' : 'check'], checkRect(r)))
        P(`task-${i + 1}-delete`, closeRect(r))
      } else {
        T(`task-${i + 1}-empty-label`, lineBox(x, r.x + r.width - h * 0.6 - x, cy(r), secondary(24)))
        P(`task-${i + 1}-empty-heart`, fitInside(dims.heartOutlineSmall, scaled(checkRect(r), 0.8)))
      }
      P(`row-${i + 1}`, task?.done ? { x: r.x - 2, y: r.y + 1, width: r.width + 1, height: r.height - 2 } : r)
    }
    for (const [name, r] of [['previous', mock(775, 160, 809, 196)], ['next', mock(915, 160, 949, 196)]]) P(`task-page-${name}`, { x: cx(r) - 12.5, y: cy(r) - 12.5, width: 25, height: 25 })
    P('task-page-badge', Layout.mainBadge)
  }
  if (model.mode === 'OBSERVERS') {
    for (let i = 0; i < Math.min(6, model.observers.length); i++) {
      const r = cardRect(i), h = r.height, card = model.observers[i], x = r.x + h * 1.28, max = r.x + r.width - x - h * 2
      T(`observer-${i + 1}-title`, lineBox(x, max, r.y + h * 0.4, 22))
      T(`observer-${i + 1}-description`, lineBox(x, max, r.y + h * 0.66, body(18)))
      P(`observer-${i + 1}-icon`, fitInside(dims[iconAsset(card.icon)], { x: r.x + h * 0.28, y: r.y + h * 0.18, width: h * 0.64, height: h * 0.64 }))
      P(`observer-${i + 1}-divider`, { x: r.x + h * 1.08 - 1.2, y: r.y + h * 0.22 - 1.2, width: 2.4, height: h * 0.56 + 2.4 })
      P(`observer-${i + 1}-toggle`, toggleRect(r))
      P(`observer-card-${i + 1}`, r)
    }
  }
  if (model.mode === 'HISTORY') {
    T('history-clear-label', centeredLine(scaled(Layout.clear, 0.86), 24, 4))
    P('history-clear-button', Layout.clear)
    for (let i = 0; i < 6 && model.historyOffset + i < model.history.length; i++) {
      const r = Layout.row(i), rh = r.height
      const pill = { x: r.x + rh * 0.35, y: cy(r) - rh * 0.26, width: rh * 1.45, height: rh * 0.52 }
      const x = pill.x + pill.width + rh * 0.35
      T(`history-${i + 1}-time`, centeredLine(pill, body(18)))
      P(`history-${i + 1}-pill`, grow(pill, 0.9))
      T(`history-${i + 1}-text`, lineBox(x, r.x + r.width - x - rh * 0.4, cy(r), body(22)))
      P(`row-${i + 1}`, r)
    }
  }

  // Resumo
  const sr = Layout.summaryRibbon
  T('summary-ribbon-title', centeredLine({ x: sr.x + sr.width * 0.16, y: sr.y + sr.height * 0.27, width: sr.width * 0.68, height: sr.height * 0.55 }, 31, 5))
  const hr = fitInside(dims.summaryHeart, Layout.summaryHeart)
  T('counter-text', centeredLine({ x: hr.x, y: hr.y + hr.height * 0.26, width: hr.width, height: hr.height * 0.5 }, 28, 6))
  const st = Layout.summaryText
  T('summary-label-tasks', lineBox(st.x, st.width, st.y + st.height * 0.28, body(26)))
  T('summary-label-completed', lineBox(st.x, st.width, st.y + st.height * 0.74, body(26)))
  const sparkleX = st.x + javaText('concluídas', body(26)).width + 26, sparkleY = cy(st) + 6
  P('summary-sparkle', { x: sparkleX - 13, y: sparkleY - 19, width: 32, height: 32 })
  const v = model.views, fraction = !v.counterOn || v.total === 0 ? 0 : v.done / v.total, bar = Layout.progressBar
  if (fraction > 0) {
    const sx = bar.x + Math.max(bar.height * 0.9, bar.width * fraction) - bar.height * 0.25
    P('progress-star', { x: sx - 20, y: cy(bar) - 20, width: 40, height: 38 })
  }
  const area = Layout.notesArea, angles = [2.2, -1.1, 0.8]
  model.littleNotes.items.forEach((_, i) => {
    const width = area.width - 23, card = { x: cx(area) - width / 2, y: area.y + 6 + i * 38, width, height: 34 }
    T(`note-${i + 1}-text`, { x: card.x + 9, y: card.y + 3, width: card.width - 18, height: card.height - 6 })
    const tilt = Math.abs(Math.sin(angles[i % 3] * Math.PI / 180)) * width / 2
    P(`note-${i + 1}-card`, grow(card, 1, tilt + 5))
  })
  const noteCount = model.littleNotes.items.length
  if (noteCount < 3) {
    const addY = noteCount ? Math.min(area.y + area.height - 16, area.y + 6 + (noteCount - 1) * 38 + 34 + 24) : area.y + 88
    P('note-add', { x: cx(area) - 16, y: addY - 16, width: 32, height: 32 })
  }
  if (!model.littleNotes.items.length) {
    const width = area.width - 23
    T('note-empty-label', { x: cx(area) - width / 2, y: area.y + 8, width, height: 48 })
  }
  const label = Layout.notesLabel, achievement = Layout.achievementLabel
  const titleCenter = achievement.y + achievement.height * 0.25, subtitleCenter = achievement.y + achievement.height * 0.75
  const littleWidth = javaText('Little Notes', body(25)).width, tx = cx(label) - (littleWidth + 2 + 14) / 2
  T('little-notes-title', lineBox(tx, littleWidth, titleCenter, body(25)))
  P('little-notes-heart', { x: tx + littleWidth + 2, y: titleCenter - 7, width: 14, height: 14 })
  T('little-notes-count', centeredLine({ x: label.x, y: subtitleCenter - 11, width: label.width, height: 22 }, secondary(20)))
  const top = { ...achievement, height: achievement.height * 0.5 }, bottom = { ...achievement, y: cy(achievement), height: achievement.height * 0.5 }
  T('achievement-title', centeredLine(scaled(top, 0.94), body(25)))
  T('achievement-state', centeredLine(scaled(bottom, 0.94), secondary(20)))
  const at = Layout.achievementTile, medal = dims[medalAsset[model.achievementTier]]
  const mw = (model.achievementTier === 'MAX' ? at.width * 1.2 : at.width * 1.6)
  P('achievement-medal', { x: cx(at) - mw / 2, y: cy(at) - mw * medal[1] / medal[0] / 2, width: mw, height: mw * medal[1] / medal[0] })

  // Rodapé
  const fm = Layout.footerMessage
  T('footer-message', { x: fm.x + fm.height * 0.55, y: fm.y + 3, width: fm.width - fm.height * 1.1, height: fm.height - 6 })
  if (model.newAchievement) { T('new-badge-label', centeredLine(scaled(Layout.newBadge, 0.9), 25)); P('new-badge', Layout.newBadge) }
  P('player-previous', fitInside(dims.playerPrevious, Layout.playerPrevious))
  P('player-pause', fitInside(dims.playerPause, Layout.playerPause))
  P('player-next', fitInside(dims.playerNext, Layout.playerNext))
  P('footer-heart', Layout.footerHeart)

  // Bases (menor prioridade)
  P('nav-list-button', Layout.navList); P('nav-alerts-button', Layout.navAlerts); P('nav-record-button', Layout.navRecord)
  P('add-button', addVisual); P('input-field-sprite', field)
  P('main-ribbon-sprite', ribbon); P('summary-ribbon-sprite', sr); P('counter-heart', hr); P('progress', bar)
  P('little-notes-area', area); P('player-pill', Layout.playerPill); P('footer-pill', fm); P('logo-sprite', logo)
  P('main-panel', Layout.mainPanel); P('summary-panel', Layout.summaryPanel)
  // Faixa superior só com a moldura (sprite sem escala em 1397×742, sem nada desenhado por cima).
  P('frame-top-strip', { x: 0, y: 0, width: 1397, height: 90 })
  return [...text, ...sprite]
}

/** Região do sidecar Java → região do catálogo cujo retângulo delimita a busca da caixa de tinta. */
export function textRegionFor(id) {
  const direct = { 'logo-observer': 'logo-line-observer', 'logo-notes': 'logo-line-notes', 'nav-list': 'nav-list-label', 'nav-observers': 'nav-alerts-label',
    'nav-history': 'nav-record-label', 'add-button': 'add-label', 'main-ribbon': 'main-ribbon-title', 'summary-ribbon': 'summary-ribbon-title',
    counter: 'counter-text', 'summary-tasks': 'summary-label-tasks', 'summary-completed': 'summary-label-completed', 'notes-title': 'little-notes-title',
    'notes-count': 'little-notes-count', footer: 'footer-message', 'task-page': 'task-page-label', 'history-clear': 'history-clear-label' }
  if (direct[id]) return direct[id]
  let m
  if ((m = /^task-(\d+)$/.exec(id))) return `task-${m[1]}-title`
  if ((m = /^observer-title-(\d+)$/.exec(id))) return `observer-${m[1]}-title`
  if ((m = /^observer-description-(\d+)$/.exec(id))) return `observer-${m[1]}-description`
  if ((m = /^note-(\d+)$/.exec(id))) return `note-${m[1]}-text`
  if ((m = /^history-time-(\d+)$/.exec(id))) return `history-${m[1]}-time`
  if ((m = /^history-text-(\d+)$/.exec(id))) return `history-${m[1]}-text`
  return id
}

export function inkColorFor(id, model) {
  if (id === 'main-ribbon') return [0xb8, 0x20, 0x5f]
  if (id === 'summary-ribbon') return [0x5a, 0x2d, 0x8e]
  if (id === 'notes-count' || id === 'achievement-state' || id.startsWith('observer-description')) return [0x9a, 0x5f, 0x80]
  if (id === 'input-placeholder') return [0x8e, 0x5a, 0x78]
  if (id === 'logo-observer' || id === 'logo-notes' || id === 'nav-list') return [0xb0, 0x2a, 0x60]
  if (id === 'nav-observers') return [0x6b, 0x2c, 0x91]
  if (id === 'nav-history') return [0x8a, 0x3a, 0x10]
  if (id === 'add-button') return [0xa0, 0x20, 0x5a]
  if (id === 'history-clear') return [0xf0, 0x44, 0x7d]
  if (id.startsWith('history-time') || id === 'task-page') return [0x8a, 0x4a, 0x10]
  if (id === 'counter') return [0xd8, 0x38, 0x7a]
  const task = /^task-(\d+)$/.exec(id)
  if (task && model.tasks[Number(task[1]) - 1]?.done) return [0xc2, 0x7a, 0x9c]
  return [0x6b, 0x10, 0x40]
}
