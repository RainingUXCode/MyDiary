export interface Rect { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
export const LOGICAL_WIDTH = 1397
export const LOGICAL_HEIGHT = 742

const mock = (x0: number, y0: number, x1: number, y1: number): Rect => {
  const ax = 12.8, bx = 0.8611, ay = 43.1, by = 0.8661
  return { x: ax + bx * x0, y: ay + by * y0, width: bx * (x1 - x0), height: by * (y1 - y0) }
}

export const Layout = {
  logo: mock(126, 58, 338, 245), navList: mock(137.75, 264.45, 326.25, 338.55),
  navAlerts: mock(132.7, 361.55, 331.3, 434.45), navRecord: mock(126, 456, 338, 533),
  textField: mock(358, 68, 1190, 133), add: mock(1222, 65, 1462, 133),
  mainPanel: mock(351, 170, 966, 655), mainRibbon: mock(395, 155, 617, 217), mainRibbonWide: mock(380, 155, 650, 217),
  clear: mock(815, 180, 945, 229), mainBadge: mock(813, 140, 911, 216),
  taskPagePrevious: mock(775, 160, 809, 196), taskPageNext: mock(915, 160, 949, 196),
  summaryPanel: mock(991, 167, 1474, 650), summaryRibbon: mock(1027, 153, 1228, 212),
  summaryHeart: mock(1037, 232, 1208, 352), summaryText: mock(1236, 255, 1385, 325),
  progressBar: mock(1037, 364, 1430, 401), notesArea: mock(1030, 414, 1225, 558),
  notesLabel: mock(1018, 558, 1245, 630), achievementTile: mock(1290, 428, 1390, 560),
  achievementLabel: mock(1245, 564, 1440, 630), playerPill: mock(144, 680, 320, 734),
  footerMessage: mock(351, 680, 1212, 734),
  playerPrevious: mock(151, 684, 197, 730), playerPause: mock(209, 684, 255, 730), playerNext: mock(267, 684, 313, 730),
  addMusic: mock(823, 184, 938, 224),
  footerHeart: mock(1437, 690, 1475, 724), newBadge: mock(1222.55, 674.49, 1414.15, 738.01),
  row(index: number): Rect {
    const top = [231, 298, 366, 433, 505, 572][index]
    const bottom = [290, 354, 424, 490, 560, 628][index]
    if (top === undefined || bottom === undefined) throw new RangeError('índice de linha inválido')
    return mock(381, top, 938, bottom)
  },
  /** MainScene.emptyNoteRect: o convite “Deixe um bilhete”. */
  emptyNoteRect(): Rect {
    const a = this.notesArea, width = a.width - 23
    return { x: a.x + a.width / 2 - width / 2, y: a.y + 8, width, height: 48 }
  },
  /** MainScene.noteRect. */
  noteRect(index: number): Rect {
    const a = this.notesArea, width = a.width - 23
    return { x: a.x + a.width / 2 - width / 2, y: a.y + 6 + index * 38, width, height: 34 }
  },
  /** MainScene.noteAddRect: botão “+” abaixo do último bilhete (count = bilhetes existentes). */
  noteAddRect(count: number): Rect {
    const a = this.notesArea, last = count ? this.noteRect(count - 1) : null
    const cy = last ? Math.min(a.y + a.height - 16, last.y + last.height + 24) : a.y + 88
    return { x: a.x + a.width / 2 - 14, y: cy - 14, width: 28, height: 28 }
  },
  card(index: number): Rect {
    const first = mock(381, 0, 938, 0)
    return { x: first.x, y: 248 + (334 - (3 * 74 + 2 * 34)) / 2 + index * 108, width: first.width, height: 74 }
  },
}

export function fitViewport(width: number, height: number, dpr: number) {
  const scale = Math.min(width / LOGICAL_WIDTH, height / LOGICAL_HEIGHT)
  const logicalWidth = Math.round(LOGICAL_WIDTH * scale)
  const logicalHeight = Math.round(LOGICAL_HEIGHT * scale)
  return {
    scale, offsetX: Math.trunc((width - logicalWidth) / 2), offsetY: Math.trunc((height - logicalHeight) / 2),
    cssWidth: width, cssHeight: height,
    backingWidth: Math.round(width * dpr), backingHeight: Math.round(height * dpr),
  }
}
