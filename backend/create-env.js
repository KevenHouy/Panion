// Script to create .env file if it doesn't exist
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const envContent = `# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=panion_db
DB_USER=postgres
DB_PASSWORD=postgres

# JWT Configuration (REQUIRED - Change this to a random secret key)
JWT_SECRET=panion_jwt_secret_key_2024_make_this_long_and_random_at_least_32_characters_long
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3001
`;

if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, envContent, 'utf8');
  console.log('✓ .env file created successfully!');
  console.log('\n⚠️  IMPORTANT: Update DB_PASSWORD and JWT_SECRET in backend/.env');
  console.log('   - DB_PASSWORD: Set to your PostgreSQL password');
  console.log('   - JWT_SECRET: Change to a random secret key (at least 32 characters)');
} else {
  console.log('✓ .env file already exists');
  console.log('   If you need to update it, edit backend/.env manually');
}

