module.exports = {
  apps: [
    {
      name: "typemaster",
      script: "node_modules/.bin/next",
      args: "start -p 3000",
      cwd: "/var/www/typemaster",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      error_file: "/var/log/typemaster/error.log",
      out_file: "/var/log/typemaster/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      max_memory_restart: "500M",
      restart_delay: 3000,
    },
  ],
};
