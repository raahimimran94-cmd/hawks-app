export default {
  agentRules: false,
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  async redirects() {
    return [{ source: '/chat', destination: '/build', permanent: true }];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: '/christmas', destination: '/media/christmas.html' }],
    };
  },
};
