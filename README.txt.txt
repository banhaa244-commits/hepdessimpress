=== HELP DESK SIMPRESS - VERCEL + SUPABASE ===

📋 INSTRUÇÕES DE DEPLOY:

1. SUPABASE SETUP:
   - Crie conta em supabase.com
   - Novo projeto > Database
   - Execute supabase_schema.sql no SQL Editor
   - Settings > API > Anon public key e URL

2. VERCEL SETUP:
   - Instale Vercel CLI: npm i -g vercel
   - Na pasta do projeto: vercel login
   - Configure environment variables:
     vercel env add SUPABASE_URL
     vercel env add SUPABASE_KEY
   - vercel --prod

3. COMANDOS RÁPIDOS:
   npm install
   vercel dev (local)
   vercel --prod (deploy)

4. ACESSO:
   - Login: admin / 123
   - Ou: user / 123

🚀 PRONTO! Seu sistema está no ar!