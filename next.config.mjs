/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Cloudinary resizes; see src/lib/image-loader.ts. Fewer sizes = fewer
    // transformations counted against the Cloudinary plan.
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [640, 828, 1200, 1600, 2000],
    imageSizes: [48, 96, 256, 384],
  },
  async headers() {
    return [
      {
        // Machine-readable "no AI training" on every response: the noai tags and
        // the TDMRep reservation (EU DSM Directive, Art. 4 text-and-data-mining opt-out).
        source: '/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noai, noimageai' },
          { key: 'tdm-reservation', value: '1' },
          { key: 'tdm-policy', value: 'https://plinthalley.com/terms#no-ai' },
        ],
      },
    ]
  },
}

export default nextConfig
