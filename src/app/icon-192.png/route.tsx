import { ImageResponse } from 'next/og'

const SIZE = 192

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b0f1a',
        }}
      >
        <div style={{ fontSize: SIZE * 0.58, fontWeight: 800, color: '#7fe3ff' }}>C</div>
      </div>
    ),
    { width: SIZE, height: SIZE }
  )
}
