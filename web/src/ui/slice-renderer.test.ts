import { describe, expect, it } from 'vitest'
import { SliceRenderer } from './slice-renderer'
import { ImageScaler } from './image-scaler'
import { SliceSpecs } from './slice-spec'

describe('SliceRenderer portado do Java', () => {
  const renderer = new SliceRenderer(new ImageScaler())

  it('calcula pontas e miolo stretch na proporção de saída', () => {
    expect(renderer.geometry(300, 100, SliceSpecs.pill, 500, 100)).toEqual({ left: 88, right: 88, middle: 324 })
  })

  it('calcula o miolo tiled mantendo as pontas e a largura configurada', () => {
    expect(SliceSpecs.field).toEqual({ capLeft: 150, capRight: 70, tileWidth: 47 })
    expect(renderer.geometry(300, 100, SliceSpecs.field, 420, 100)).toEqual({ left: 150, right: 70, middle: 200 })
  })

  it('reduz proporcionalmente as pontas quando o alvo é mais estreito', () => {
    expect(renderer.geometry(300, 100, SliceSpecs.pill, 40, 100)).toEqual({ left: 20, right: 20, middle: 0 })
  })
})
