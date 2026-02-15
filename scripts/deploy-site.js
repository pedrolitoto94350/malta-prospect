#!/usr/bin/env node

/**
 * Script pour déployer automatiquement un site sur Vercel
 * Usage: node scripts/deploy-site.js --client="Client Name" --project="Project Name"
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const { program } = require('commander')

// Configuration
program
  .option('-c, --client <client>', 'Nom du client')
  .option('-p, --project <project>', 'Nom du projet')
  .option('-t, --template <template>', 'Template à utiliser (basic, premium)', 'basic')
  .option('-o, --output <output>', 'Répertoire de sortie', './deployments')
  .parse(process.argv)

const options = program.opts()

if (!options.client || !options.project) {
  console.error('Erreur: Les options --client et --project sont requises')
  process.exit(1)
}

async function deploySite() {
  try {
    console.log('🚀 Déploiement du site...')
    console.log(`Client: ${options.client}`)
    console.log(`Projet: ${options.project}`)
    console.log(`Template: ${options.template}`)
    
    // 1. Créer le répertoire de déploiement
    const deploymentDir = path.join(options.output, `${options.client}-${Date.now()}`)
    fs.mkdirSync(deploymentDir, { recursive: true })
    
    console.log(`📁 Répertoire créé: ${deploymentDir}`)
    
    // 2. Cloner le template
    const templateRepo = getTemplateRepo(options.template)
    console.log(`📦 Clonage du template: ${templateRepo}`)
    
    execSync(`git clone ${templateRepo} ${deploymentDir}`, { stdio: 'inherit' })
    
    // 3. Personnaliser le template
    console.log('🎨 Personnalisation du template...')
    customizeTemplate(deploymentDir, options.client, options.project)
    
    // 4. Initialiser Git
    console.log('🔧 Initialisation Git...')
    execSync(`cd ${deploymentDir} && rm -rf .git && git init`, { stdio: 'inherit' })
    execSync(`cd ${deploymentDir} && git add . && git commit -m "Initial commit for ${options.client}"`, { 
      stdio: 'inherit' 
    })
    
    // 5. Déployer sur Vercel
    console.log('☁️  Déploiement sur Vercel...')
    
    // Vérifier si Vercel CLI est installé
    try {
      execSync('vercel --version', { stdio: 'pipe' })
    } catch {
      console.error('❌ Vercel CLI n\'est pas installé. Installation...')
      execSync('npm install -g vercel', { stdio: 'inherit' })
    }
    
    // Déployer
    const vercelToken = process.env.VERCEL_TOKEN
    if (!vercelToken) {
      throw new Error('Token Vercel non configuré (VERCEL_TOKEN)')
    }
    
    const projectName = `${options.client.toLowerCase().replace(/\s+/g, '-')}-${options.project.toLowerCase().replace(/\s+/g, '-')}`
    
    const deployCommand = `
      cd ${deploymentDir} && \
      vercel --token ${vercelToken} \
             --name ${projectName} \
             --prod --yes
    `
    
    console.log(`📡 Déploiement du projet: ${projectName}`)
    const output = execSync(deployCommand, { encoding: 'utf8' })
    
    // Extraire l'URL du déploiement
    const urlMatch = output.match(/Production: (https:\/\/[^\s]+)/)
    const deployedUrl = urlMatch ? urlMatch[1] : null
    
    if (deployedUrl) {
      console.log(`✅ Site déployé avec succès: ${deployedUrl}`)
      
      // Sauvegarder les métadonnées
      const metadata = {
        client: options.client,
        project: options.project,
        template: options.template,
        deployedUrl,
        deploymentDir,
        timestamp: new Date().toISOString()
      }
      
      const metadataPath = path.join(deploymentDir, 'deployment-metadata.json')
      fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2))
      
      console.log(`📄 Métadonnées sauvegardées: ${metadataPath}`)
      console.log('🎉 Déploiement terminé avec succès!')
      
      return {
        success: true,
        url: deployedUrl,
        metadata
      }
    } else {
      throw new Error('Impossible de récupérer l\'URL de déploiement')
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du déploiement:', error.message)
    return {
      success: false,
      error: error.message
    }
  }
}

function getTemplateRepo(template) {
  const templates = {
    basic: 'https://github.com/vercel/next.js/tree/canary/examples/hello-world',
    premium: 'https://github.com/vercel/next.js/tree/canary/examples/with-tailwindcss',
    custom: process.env.GITHUB_TEMPLATE_REPO || 'https://github.com/vercel/next.js/tree/canary/examples/hello-world'
  }
  
  return templates[template] || templates.basic
}

function customizeTemplate(dir, client, project) {
  // Exemple: remplacer les placeholders dans les fichiers
  const filesToProcess = [
    'package.json',
    'README.md',
    'public/index.html'
  ]
  
  filesToProcess.forEach(file => {
    const filePath = path.join(dir, file)
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8')
      
      // Remplacer les placeholders
      content = content
        .replace(/{{CLIENT_NAME}}/g, client)
        .replace(/{{PROJECT_NAME}}/g, project)
        .replace(/{{CURRENT_YEAR}}/g, new Date().getFullYear())
      
      fs.writeFileSync(filePath, content)
    }
  })
  
  // Créer un fichier de configuration personnalisé
  const config = {
    client,
    project,
    deployedAt: new Date().toISOString(),
    version: '1.0.0'
  }
  
  const configPath = path.join(dir, 'config.json')
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
}

// Exécuter le déploiement
deploySite().then(result => {
  if (result.success) {
    console.log('\n📋 Résumé du déploiement:')
    console.log(`   Client: ${options.client}`)
    console.log(`   Projet: ${options.project}`)
    console.log(`   URL: ${result.url}`)
    console.log(`   Template: ${options.template}`)
    process.exit(0)
  } else {
    console.error(`\n❌ Échec du déploiement: ${result.error}`)
    process.exit(1)
  }
})