import { describe, expect, it } from 'vitest'
import { SliceSpecs } from './slice-spec'

describe('SliceSpec copiado do Java', () => {
  it('preserva as pontas e largura de repetição definidas para a cena', () => {
    expect(SliceSpecs).toEqual({
      pill: { capLeft: 88, capRight: 88, tileWidth: 0 },
      row: { capLeft: 50, capRight: 50, tileWidth: 0 },
      field: { capLeft: 150, capRight: 70, tileWidth: 47 },
      card: { capLeft: 60, capRight: 60, tileWidth: 0 },
    })
  })
})
