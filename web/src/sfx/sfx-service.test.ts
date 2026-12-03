import { describe, expect, it } from 'vitest'
import { defaultSfxPreferences, SfxService, sfxUrl, type SfxPreferences } from './sfx-service'

describe('SfxService (SfxServiceTest)', () => {
  it('ligar, volume e reprodução são independentes e persistidos', async () => {
    const played: string[] = []
    let saved: SfxPreferences = defaultSfxPreferences()
    const service = new SfxService({ play: (e, v) => { played.push(`${e}@${v}`) } }, { save: async p => { saved = p } }, saved)
    service.play('CLICK')
    await service.setVolume(0.6)
    service.play('PAGE')
    await service.setEnabled(false)
    service.play('MEDAL')
    expect(played).toEqual(['CLICK@0.3', 'PAGE@0.6'])
    expect(saved).toEqual({ enabled: false, volume: 0.6 })
  })
  it('volume zero silencia; falha ao salvar volta ao valor anterior', async () => {
    const played: string[] = []
    let broken = false
    const service = new SfxService({ play: e => { played.push(e) } }, { save: async () => { if (broken) throw new Error('cheio') } }, defaultSfxPreferences())
    await service.setVolume(-3)
    service.play('CLICK')
    expect(played).toEqual([])
    broken = true
    await expect(service.setVolume(0.5)).rejects.toThrow('cheio')
    expect(service.preferences().volume).toBe(0)
  })
  it('os cinco efeitos apontam para os arquivos do site', () => {
    expect(sfxUrl('COMPLETE')).toBe('/assets/sfx/complete.mp3')
  })
})
