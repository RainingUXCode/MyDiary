/** VolumeScaler.gain: ganho perceptual, o quadrado do controle (0,5 = 25% da amplitude). */
export function gain(volume: number): number {
  const value = Math.max(0, Math.min(1, volume))
  return value * value
}
