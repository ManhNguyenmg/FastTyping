#!/bin/bash
# TypeMaster VPS Deployment Script
# Run on a fresh Ubuntu 22.04+ VPS

set -e

echo "=== TypeMaster VPS Setup ==="

# 1. Update system
echo "[1/8] Updating system..."
apt update && apt upgrade -y

# 2. Install Node.js 20
echo "[2/8] Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 3. Install PostgreSQL
echo "[3/8] Installing PostgreSQL..."
apt install -y postgresql postgresql-contrib
sudo -u postgres psql -c "CREATE USER typemaster WITH PASSWORD 'CHANGE_THIS_PASSWORD';"
sudo -u postgres psql -c "CREATE DATABASE typemaster OWNER typemaster;"

# 4. Install Nginx
echo "[4/8] Installing Nginx..."
apt install -y nginx

# 5. Install PM2
echo "[5/8] Installing PM2..."
npm install -g pm2

# 6. Setup app directory
echo "[6/8] Setting up application..."
mkdir -p /var/www/typemaster
mkdir -p /var/log/typemaster
# Upload your built app to /var/www/typemaster (use scp or git)

# 7. Setup Nginx
echo "[7/8] Configuring Nginx..."
cp /var/www/typemaster/deploy/nginx.conf /etc/nginx/sites-available/typemaster
ln -sf /etc/nginx/sites-available/typemaster /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx

# 8. SSL with Certbot
echo "[8/8] Setting up SSL..."
apt install -y certbot python3-certbot-nginx
certbot --nginx -d typemaster.com -d www.typemaster.com

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Next steps:"
echo "1. Upload your app: scp -r .next/ node_modules/ package.json /var/www/typemaster/"
echo "2. Create .env file: nano /var/www/typemaster/.env"
echo "3. Run migrations: cd /var/www/typemaster && npx prisma migrate deploy"
echo "4. Start app: pm2 start deploy/ecosystem.config.js"
echo "5. Save PM2: pm2 save && pm2 startup"
echo ""
echo "DATABASE_URL=postgresql://typemaster:CHANGE_THIS_PASSWORD@localhost:5432/typemaster"
