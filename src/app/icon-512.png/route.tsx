import { ImageResponse } from 'next/og'

const SIZE = 512

/** App icon: the stepped-blocks mark on the cream ground (palette A). */
export async function GET() {
  const u = SIZE / 120
  const block = (x: number, y: number, w: number, color: string) => (
    <div
      style={{
        position: 'absolute',
        left: x * u,
        top: y * u,
        width: w * u,
        height: 26 * u,
        background: color,
      }}
    />
  )
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#F7F5F0' }}>
        {block(22, 78, 76, '#1B1816')}
        {block(36, 52, 48, '#3A352F')}
        {block(50, 26, 20, '#2F5BFF')}
      </div>
    ),
    { width: SIZE, height: SIZE }
  )
}
