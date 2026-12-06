import type { NextConfig } from 'next';

const config: NextConfig = {
    poweredByHeader: false,
    allowedDevOrigins: ['127.0.0.1'],
    serverExternalPackages: ['@electric-sql/pglite', 'postgres'],
    // Postgres tertanam hanya untuk development, jangan ikut ke server Vercel.
    outputFileTracingExcludes: { '/**': ['node_modules/@electric-sql/**', '.data/**'] },
    outputFileTracingIncludes: { '/owner/reports/**': ['public/images/branding/logo-report.jpg'] },
    // Batas badan permintaan di Vercel 4,5 MB.
    experimental: { serverActions: { bodySizeLimit: '4mb' } },
    async headers() {
        return [{
            source: '/:path*',
            headers: [
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            ],
        }];
    },
};

export default config;
