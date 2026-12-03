import { sameAction, type ButtonId, type UiAction } from './ui-action'

/** Estado visual de interação: o que está sob o ponteiro e o que está pressionado. */
export class InteractionState {
  hover: ButtonId | undefined
  pressed: ButtonId | undefined
  hoverItem: UiAction | undefined
  pressedItem: UiAction | undefined

  /** Devolve true se algo mudou. */
  setHover(id: ButtonId | undefined): boolean {
    if (id === this.hover) return false
    this.hover = id
    return true
  }

  press(id: ButtonId): boolean {
    if (id === this.pressed) return false
    this.pressed = id
    return true
  }

  /** Solta o botão; devolve o que estava pressionado. */
  release(): ButtonId | undefined {
    const was = this.pressed
    this.pressed = undefined
    return was
  }

  /** Pressionado só conta enquanto o ponteiro continua sobre o mesmo botão. */
  isPressed(id: ButtonId): boolean { return this.pressed === id && this.hover === id }
  isHover(id: ButtonId): boolean { return this.hover === id && this.pressed === undefined }

  setHoverItem(item: UiAction | undefined): boolean {
    if (sameAction(item, this.hoverItem)) return false
    this.hoverItem = item
    return true
  }

  pressItem(item: UiAction): boolean {
    if (sameAction(item, this.pressedItem)) return false
    this.pressedItem = item
    return true
  }

  releaseItem(): UiAction | undefined {
    const was = this.pressedItem
    this.pressedItem = undefined
    return was
  }

  isHoverItem(item: UiAction): boolean { return sameAction(item, this.hoverItem) && this.pressedItem === undefined }
  isPressedItem(item: UiAction): boolean { return sameAction(item, this.pressedItem) && sameAction(item, this.hoverItem) }
}
