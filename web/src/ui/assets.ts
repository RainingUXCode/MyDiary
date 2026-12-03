export const assetPaths = {
  frame: 'ui/caderno-moldura.png', logo: 'ui/heart-stars.png', titlePink: 'ui/titulo-rosa.png', titlePurple: 'ui/titulo-roxo.png',
  badgeCloud: 'ui/cloud.png', buttonList: 'ui/base-botao-list.png', buttonAlerts: 'ui/base-botao-alerts.png', buttonRecord: 'ui/base-botao-record.png',
  buttonAdd: 'ui/base-botao-add.png', buttonClear: 'ui/base-botao-clear.png', buttonNew: 'ui/base-botao-nova.png', pending: 'ui/base-tarefa-pendente.png', done: 'ui/base-tarefa-concluida.png',
  field: 'ui/campo_texto_limpo.png',
  check: 'ui/check-area.png', checkMark: 'ui/check-mark.png', close: 'ui/close-button.png', observerCard: 'ui/card_observador_limpo.png',
  toggleOn: 'ui/on.png', toggleOff: 'ui/off.png', iconHistory: 'ui/bookicon.png', iconCounter: 'ui/heartbutterflyicon.png',
  iconAchievements: 'achievements/06_estrela_on.png', summaryHeart: 'ui/bigpinkheart.png', playerPrevious: 'ui/anterior.png', playerPause: 'ui/pausar.png', playerNext: 'ui/proximo.png',
  playerPlay: 'ui/tocar.png', buttonPlaylist: 'ui/botao-playlist.png', iconRepeat: 'ui/icon-repeat.png', iconSfx: 'ui/icon-sfx.png',
  tinyHeart: 'ui/tiny-heart.png', tinyStar: 'ui/tiny-star.png', tinyBook: 'ui/tiny-book.png', tinyStarBar: 'ui/tiny-star.png', heartDetail: 'ui/pink-detail-heart.png', heartOutlineSmall: 'ui/small-heart.png',
  achNone: 'achievements/05_roseta_vazia.png', achStars: 'achievements/06_estrela_on.png', achBronze: 'achievements/02_medalha_bronze.png',
  achSilver: 'achievements/03_medalha_prata.png', achGold: 'achievements/04_medalha_ouro.png', achMax: 'achievements/09_conquista_maxima.png',
  achSparkles: 'achievements/08_brilhos.png', achGlintLeft: 'achievements/10_brilho_esquerdo.png', achGlintRight: 'achievements/11_brilho_direito.png',
} as const
export type AssetId = keyof typeof assetPaths
