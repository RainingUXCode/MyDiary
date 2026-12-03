/** Limite compartilhado pelos títulos de tarefa e bilhetes (TextInput.MAX_LENGTH do Java). */
export const MAX_LENGTH = 60

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value))
/** Character.isISOControl: U+0000–U+001F e U+007F–U+009F. */
// oxlint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/g

/**
 * Estado de um campo de uma linha. Na web quem edita é um <input> real (teclado, acentos, seleção);
 * aqui ficam o texto, o cursor, a seleção e os limites do TextInput do Java, que o canvas pinta.
 */
export class TextInput {
  text = ''
  caret = 0
  selectionStart = 0
  selectionEnd = 0
  focused = false

  isEmpty(): boolean { return this.text === '' }

  /** Copia o conteúdo do <input>, sem caracteres de controle e dentro do limite. */
  sync(value: string, start: number, end: number, backward = false): void {
    this.text = value.replace(CONTROL, '').slice(0, MAX_LENGTH)
    this.selectionStart = clamp(start, this.text.length)
    this.selectionEnd = clamp(end, this.text.length)
    this.caret = backward ? this.selectionStart : this.selectionEnd
  }

  /** Cola sobre a seleção: quebras de linha e tabulações viram espaço, respeitando o limite. */
  paste(value: string): boolean {
    const clean = value.replace(/[\n\r\t]/g, ' ').replace(CONTROL, '')
    const room = MAX_LENGTH - (this.text.length - (this.selectionEnd - this.selectionStart))
    const inserted = clean.slice(0, Math.max(0, room))
    if (!inserted) return false
    const next = this.text.slice(0, this.selectionStart) + inserted + this.text.slice(this.selectionEnd)
    const caret = this.selectionStart + inserted.length
    this.sync(next, caret, caret)
    return true
  }

  clear(): void { this.sync('', 0, 0) }

  /** Substitui o conteúdo, com o cursor no fim. */
  setText(value: string): void {
    if (value.length > MAX_LENGTH) throw new RangeError('texto inválido para o campo')
    this.sync(value, value.length, value.length)
  }
}
