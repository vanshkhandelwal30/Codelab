#!/bin/bash
set -e

echo "=== Installing PostgreSQL 16 + pgvector in WSL Ubuntu ==="

# Add PostgreSQL APT repo
echo "Adding PostgreSQL APT repository..."
apt-get update -qq
apt-get install -y -qq wget gnupg2 lsb-release

CODENAME=$(lsb_release -cs)
echo "Ubuntu codename: $CODENAME"

sh -c "echo 'deb http://apt.postgresql.org/pub/repos/apt ${CODENAME}-pgdg main' > /etc/apt/sources.list.d/pgdg.list"
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | apt-key add -

# Install PostgreSQL 16 + pgvector
echo "Installing PostgreSQL 16 + pgvector..."
apt-get update -qq
apt-get install -y -qq postgresql-16 postgresql-16-pgvector

# Start PostgreSQL service
echo "Starting PostgreSQL..."
service postgresql start

# Configure: create database and user, enable pgvector
echo "Configuring database..."
su - postgres -c "psql -c \"ALTER USER postgres PASSWORD 'postgres';\""
su - postgres -c "psql -c \"CREATE DATABASE ai_support;\"" 2>/dev/null || echo "Database ai_support already exists"
su - postgres -c "psql -d ai_support -c \"CREATE EXTENSION IF NOT EXISTS vector;\""

# Allow password auth for local connections
PG_HBA=$(su - postgres -c "psql -t -c \"SHOW hba_file;\"" | tr -d ' ')
echo "Updating pg_hba.conf at: $PG_HBA"
sed -i 's/local\s\+all\s\+all\s\+peer/local   all             all                                     md5/' "$PG_HBA"
sed -i 's|host\s\+all\s\+all\s\+127.0.0.1/32\s\+scram-sha-256|host    all             all             127.0.0.1/32            md5|' "$PG_HBA"

# Also ensure PostgreSQL listens on localhost
PG_CONF=$(su - postgres -c "psql -t -c \"SHOW config_file;\"" | tr -d ' ')
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/" "$PG_CONF"

# Restart to apply config
service postgresql restart

# Verify
echo "=== Verification ==="
su - postgres -c "psql -d ai_support -c \"SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';\""
echo "PostgreSQL is ready on port 5432!"
echo "Connection: postgresql://postgres:postgres@localhost:5432/ai_support"
