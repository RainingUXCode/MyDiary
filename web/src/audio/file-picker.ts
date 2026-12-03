import type { AddedFile } from '../music/music-player'

/** Seletor de arquivos do navegador (várias músicas). Precisa ser chamado dentro de um clique ou tecla. */
export function pickMusicFiles(): Promise<readonly AddedFile[]> {
  return new Promise(resolve => {
    const input = Object.assign(document.createElement('input'), { type: 'file', multiple: true, accept: '.mp3,.wav,.wave,audio/mpeg,audio/wav', hidden: true })
    input.dataset.field = 'music'
    const done = (files: readonly AddedFile[]) => { input.remove(); resolve(files) }
    input.addEventListener('change', () => done([...input.files ?? []].map(file => ({ name: file.name, blob: file }))), { once: true })
    input.addEventListener('cancel', () => done([]), { once: true })
    document.body.append(input)
    input.click()
  })
}
