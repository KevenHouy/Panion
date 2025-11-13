// Quick script to check if environment variables are set
require('dotenv').config();

console.log('Checking environment variables...\n');

const requiredVars = [
  'JWT_SECRET',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD'
];

const optionalVars = [
  'JWT_EXPIRES_IN',
  'PORT',
  'NODE_ENV',
  'FRONTEND_URL'
];

let hasErrors = false;

console.log('Required Variables:');
requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (!value) {
    console.error(`  ❌ ${varName}: NOT SET`);
    hasErrors = true;
  } else {
    // Hide sensitive values
    const displayValue = varName.includes('SECRET') || varName.includes('PASSWORD') 
      ? '*'.repeat(Math.min(value.length, 20)) 
      : value;
    console.log(`  ✓ ${varName}: ${displayValue}`);
  }
});

console.log('\nOptional Variables:');
optionalVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    console.log(`  ✓ ${varName}: ${value}`);
  } else {
    console.log(`  ○ ${varName}: not set (using default)`);
  }
});

if (hasErrors) {
  console.log('\n❌ ERROR: Some required environment variables are missing!');
  console.log('Please create a .env file in the backend directory with the required variables.');
  console.log('See .env.example for reference.');
  process.exit(1);
} else {
  console.log('\n✓ All required environment variables are set!');
  process.exit(0);
}

