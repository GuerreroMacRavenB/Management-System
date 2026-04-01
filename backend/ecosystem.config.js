module.exports = {
  apps: [{
    name: 'tarlac-tourism-backend',
    script: 'server.js',
    instances: 'max', // Use all available CPU cores
    exec_mode: 'cluster', // Enable cluster mode for load balancing
    env: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    // Logging
    error_file: '/var/log/pm2/tarlac-tourism-error.log',
    out_file: '/var/log/pm2/tarlac-tourism-out.log',
    log_file: '/var/log/pm2/tarlac-tourism-combined.log',
    time: true, // Prefix logs with timestamp
    
    // Auto-restart configuration
    watch: false, // Don't watch files in production
    max_memory_restart: '1G', // Restart if memory exceeds 1GB
    restart_delay: 4000, // Wait 4 seconds before restart
    max_restarts: 10, // Max 10 restarts within 1 minute
    
    // Graceful shutdown
    kill_timeout: 5000, // Wait 5 seconds for graceful shutdown
    listen_timeout: 3000, // Wait 3 seconds for app to listen
    
    // Environment variables from .env file
    env_file: '.env'
  }],

  // Deployment configuration (optional)
  deploy: {
    production: {
      user: 'node',
      host: 'your-server.com',
      ref: 'origin/main',
      repo: 'git@github.com:your-username/tarlac-tourism.git',
      path: '/var/www/tarlac-tourism',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};
