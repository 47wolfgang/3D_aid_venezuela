// Netlify Build Script - Makers Colombia
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, 'config.js');

if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
  const content = `// Generated automatically during Netlify Build
const SUPABASE_URL = '${process.env.SUPABASE_URL.trim()}';
const SUPABASE_ANON_KEY = '${process.env.SUPABASE_ANON_KEY.trim()}';
`;
  fs.writeFileSync(configPath, content, 'utf8');
  console.log('Successfully generated config.js from Netlify environment variables.');
} else {
  if (fs.existsSync(configPath)) {
    console.log('Using existing config.js file.');
  } else {
    console.warn('Warning: config.js not found and Netlify environment variables (SUPABASE_URL/SUPABASE_ANON_KEY) are not set!');
  }
}
