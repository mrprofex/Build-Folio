import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password || password.length < 10) {
  console.error('Usage: node scripts/hash-password.mjs "<strong-password-min-10-chars>"');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log(hash);
