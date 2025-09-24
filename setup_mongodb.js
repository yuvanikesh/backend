#!/usr/bin/env node
/**
 * MongoDB Setup Helper
 * Sets up local MongoDB or helps configure MongoDB Atlas
 */

const { exec } = require('child_process');
const fs = require('fs');
const util = require('util');
const execAsync = util.promisify(exec);

const COLORS = {
    GREEN: '\x1b[32m',
    RED: '\x1b[31m',
    YELLOW: '\x1b[33m',
    BLUE: '\x1b[34m',
    RESET: '\x1b[0m',
    BOLD: '\x1b[1m'
};

const log = {
    success: (msg) => console.log(`${COLORS.GREEN}✅ ${msg}${COLORS.RESET}`),
    error: (msg) => console.log(`${COLORS.RED}❌ ${msg}${COLORS.RESET}`),
    warning: (msg) => console.log(`${COLORS.YELLOW}⚠️  ${msg}${COLORS.RESET}`),
    info: (msg) => console.log(`${COLORS.BLUE}ℹ️  ${msg}${COLORS.RESET}`),
    header: (msg) => console.log(`${COLORS.BOLD}${COLORS.BLUE}\n=== ${msg} ===${COLORS.RESET}`)
};

async function checkLocalMongoDB() {
    try {
        const { stdout } = await execAsync('which mongod');
        if (stdout.trim()) {
            log.success('MongoDB is installed locally');
            return true;
        }
    } catch (error) {
        // MongoDB not installed locally
    }
    return false;
}

async function installLocalMongoDB() {
    log.header('Installing MongoDB Locally');
    
    try {
        // Check if Homebrew is installed
        await execAsync('which brew');
        log.info('Homebrew found, installing MongoDB...');
        
        // Install MongoDB using Homebrew
        log.info('Adding MongoDB tap...');
        await execAsync('brew tap mongodb/brew');
        
        log.info('Installing MongoDB Community Edition...');
        await execAsync('brew install mongodb-community');
        
        log.success('MongoDB installed successfully!');
        return true;
        
    } catch (error) {
        log.error('Failed to install MongoDB via Homebrew');
        log.info('Please install Homebrew first or install MongoDB manually');
        return false;
    }
}

async function startLocalMongoDB() {
    try {
        log.info('Starting MongoDB service...');
        await execAsync('brew services start mongodb/brew/mongodb-community');
        log.success('MongoDB service started');
        
        // Wait a moment for MongoDB to start
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Test connection
        const { MongoClient } = require('mongodb');
        const client = new MongoClient('mongodb://localhost:27017');
        
        await client.connect();
        log.success('Local MongoDB connection verified');
        await client.close();
        
        return true;
    } catch (error) {
        log.error(`Failed to start MongoDB: ${error.message}`);
        return false;
    }
}

function updateEnvironmentFile(connectionString) {
    try {
        const envPath = '.env';
        let envContent = fs.readFileSync(envPath, 'utf8');
        
        // Replace or add MongoDB URI
        if (envContent.includes('MONGODB_URI=')) {
            envContent = envContent.replace(/MONGODB_URI=.*/, `MONGODB_URI=${connectionString}`);
        } else {
            envContent += `\nMONGODB_URI=${connectionString}\n`;
        }
        
        fs.writeFileSync(envPath, envContent);
        log.success('Environment file updated');
        return true;
    } catch (error) {
        log.error(`Failed to update environment file: ${error.message}`);
        return false;
    }
}

async function setupNewAtlasCluster() {
    log.header('Setting up New MongoDB Atlas Cluster');
    
    console.log(`
${COLORS.YELLOW}To set up a new MongoDB Atlas cluster:${COLORS.RESET}

${COLORS.BLUE}1. Go to https://cloud.mongodb.com${COLORS.RESET}
${COLORS.BLUE}2. Sign up or log in to your account${COLORS.RESET}
${COLORS.BLUE}3. Click "Build a Database"${COLORS.RESET}
${COLORS.BLUE}4. Choose "M0 Sandbox" (Free tier)${COLORS.RESET}
${COLORS.BLUE}5. Select a cloud provider and region${COLORS.RESET}
${COLORS.BLUE}6. Name your cluster (e.g., "Cluster0")${COLORS.RESET}
${COLORS.BLUE}7. Create a database user with username/password${COLORS.RESET}
${COLORS.BLUE}8. Add your IP address: ${await getPublicIP()}${COLORS.RESET}
${COLORS.BLUE}9. Get the connection string and update your .env file${COLORS.RESET}

${COLORS.YELLOW}Sample connection string format:${COLORS.RESET}
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority

${COLORS.YELLOW}After creating the cluster, run this script again with option 3.${COLORS.RESET}
    `);
}

async function getPublicIP() {
    try {
        const https = require('https');
        return new Promise((resolve) => {
            https.get('https://api.ipify.org?format=json', (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(data);
                        resolve(result.ip);
                    } catch (e) {
                        resolve('Unable to determine');
                    }
                });
            }).on('error', () => resolve('Unable to determine'));
        });
    } catch (error) {
        return 'Unable to determine';
    }
}

async function testConnection(uri) {
    try {
        const { MongoClient } = require('mongodb');
        const client = new MongoClient(uri, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000,
        });
        
        await client.connect();
        log.success('Database connection successful!');
        
        // Test basic operations
        const db = client.db('civic_platform');
        const collection = db.collection('complaints');
        
        const testDoc = {
            test_id: 'setup_test',
            message: 'Database setup successful',
            timestamp: new Date()
        };
        
        await collection.insertOne(testDoc);
        await collection.deleteOne({ test_id: 'setup_test' });
        
        await client.close();
        log.success('Database operations verified!');
        return true;
        
    } catch (error) {
        log.error(`Connection test failed: ${error.message}`);
        return false;
    }
}

async function main() {
    log.header('MONGODB SETUP HELPER');
    
    console.log(`
${COLORS.BLUE}Choose a MongoDB setup option:${COLORS.RESET}

1. Set up local MongoDB (recommended for development)
2. Help set up new MongoDB Atlas cluster (cloud)
3. Test existing MongoDB connection
4. Update connection string
5. Exit

Your current IP address: ${await getPublicIP()}
    `);
    
    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    rl.question('Enter your choice (1-5): ', async (choice) => {
        rl.close();
        
        switch (choice) {
            case '1':
                log.header('Setting up Local MongoDB');
                
                const hasLocal = await checkLocalMongoDB();
                if (!hasLocal) {
                    log.info('Installing MongoDB locally...');
                    const installed = await installLocalMongoDB();
                    if (!installed) {
                        log.error('Local MongoDB installation failed');
                        break;
                    }
                }
                
                const started = await startLocalMongoDB();
                if (started) {
                    updateEnvironmentFile('mongodb://localhost:27017/civic_platform');
                    log.success('Local MongoDB setup complete!');
                    log.info('Restart your backend service to use the local database');
                }
                break;
                
            case '2':
                await setupNewAtlasCluster();
                break;
                
            case '3':
                log.header('Testing Existing Connection');
                require('dotenv').config();
                if (process.env.MONGODB_URI) {
                    log.info(`Testing: ${process.env.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);
                    await testConnection(process.env.MONGODB_URI);
                } else {
                    log.error('No MONGODB_URI found in environment');
                }
                break;
                
            case '4':
                rl.question('Enter new MongoDB connection string: ', (newUri) => {
                    if (newUri.trim()) {
                        updateEnvironmentFile(newUri.trim());
                        log.success('Connection string updated');
                        testConnection(newUri.trim());
                    } else {
                        log.error('Invalid connection string');
                    }
                    rl.close();
                });
                return; // Don't close rl here
                
            case '5':
                log.info('Goodbye!');
                break;
                
            default:
                log.error('Invalid choice');
        }
    });
}

if (require.main === module) {
    main().catch(error => {
        log.error(`Setup failed: ${error.message}`);
        process.exit(1);
    });
}

module.exports = { main };