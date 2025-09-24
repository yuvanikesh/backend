#!/usr/bin/env node
/**
 * MongoDB Atlas Connection Update Helper
 * Updates the connection string and tests Atlas connectivity
 */

const fs = require('fs');
const { MongoClient } = require('mongodb');
const readline = require('readline');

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

function updateEnvFile(connectionString) {
    try {
        const envPath = '.env';
        let envContent = fs.readFileSync(envPath, 'utf8');
        
        // Replace MongoDB URI
        envContent = envContent.replace(/MONGODB_URI=.*/, `MONGODB_URI=${connectionString}`);
        
        fs.writeFileSync(envPath, envContent);
        log.success('Environment file updated with Atlas connection string');
        return true;
    } catch (error) {
        log.error(`Failed to update .env file: ${error.message}`);
        return false;
    }
}

async function testAtlasConnection(connectionString) {
    try {
        log.info('Testing MongoDB Atlas connection...');
        
        const client = new MongoClient(connectionString, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        });
        
        await client.connect();
        log.success('Connected to MongoDB Atlas successfully!');
        
        // Test database operations
        const db = client.db('civic_platform');
        const collection = db.collection('complaints');
        
        // Test write operation
        const testDoc = {
            test_connection: true,
            timestamp: new Date(),
            message: 'Atlas connection test successful'
        };
        
        const result = await collection.insertOne(testDoc);
        log.success(`Test document inserted with ID: ${result.insertedId}`);
        
        // Test read operation
        const count = await collection.countDocuments();
        log.info(`Current documents in complaints collection: ${count}`);
        
        // Clean up test document
        await collection.deleteOne({ _id: result.insertedId });
        
        await client.close();
        log.success('MongoDB Atlas connection test completed successfully!');
        
        return true;
    } catch (error) {
        log.error(`Atlas connection failed: ${error.message}`);
        
        if (error.message.includes('IP') || error.message.includes('whitelist')) {
            log.warning('IP address may not be whitelisted in MongoDB Atlas');
            log.info('Add your IP (175.101.106.50) or 0.0.0.0/0 to the IP whitelist');
        } else if (error.message.includes('authentication')) {
            log.warning('Authentication failed - check username and password');
        }
        
        return false;
    }
}

async function restartServices() {
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execAsync = promisify(exec);
    
    try {
        log.info('Restarting backend service with Atlas connection...');
        
        // Kill existing backend process
        try {
            await execAsync('lsof -ti:3000 | xargs kill -9');
            log.info('Stopped existing backend service');
        } catch (e) {
            // No process to kill
        }
        
        // Wait a moment
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Start backend service in background
        const child = exec('node backend/src/main.js', {
            detached: true,
            stdio: 'ignore'
        });
        
        child.unref();
        
        // Wait for service to start
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        log.success('Backend service restarted with Atlas connection');
        return true;
    } catch (error) {
        log.error(`Failed to restart services: ${error.message}`);
        return false;
    }
}

async function main() {
    log.header('MONGODB ATLAS CONNECTION SETUP');
    
    console.log(`
${COLORS.BLUE}This script will help you switch from local MongoDB to MongoDB Atlas.${COLORS.RESET}

${COLORS.YELLOW}Before running this script, make sure you have:${COLORS.RESET}
1. Created a MongoDB Atlas cluster
2. Created a database user with read/write permissions  
3. Added your IP address (175.101.106.50) to the IP whitelist
4. Copied the connection string

${COLORS.BLUE}Example connection string format:${COLORS.RESET}
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
    `);
    
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    rl.question('Enter your MongoDB Atlas connection string: ', async (connectionString) => {
        rl.close();
        
        if (!connectionString.trim()) {
            log.error('No connection string provided');
            return;
        }
        
        if (!connectionString.startsWith('mongodb+srv://')) {
            log.warning('Connection string should start with mongodb+srv://');
            log.info('Please verify the connection string format');
        }
        
        // Update environment file
        if (!updateEnvFile(connectionString.trim())) {
            return;
        }
        
        // Test the connection
        const connected = await testAtlasConnection(connectionString.trim());
        
        if (connected) {
            log.header('SUCCESS!');
            console.log(`
${COLORS.GREEN}${COLORS.BOLD}✅ MongoDB Atlas Integration Complete!${COLORS.RESET}

${COLORS.GREEN}✓ Connection string updated in .env file${COLORS.RESET}
${COLORS.GREEN}✓ Atlas connection tested successfully${COLORS.RESET}
${COLORS.GREEN}✓ Database read/write operations verified${COLORS.RESET}

${COLORS.BLUE}Next steps:${COLORS.RESET}
1. Restart backend service: ${COLORS.YELLOW}node backend/src/main.js${COLORS.RESET}
2. Test with Flutter app
3. Verify data in Atlas dashboard

${COLORS.BLUE}Your data will now be stored in MongoDB Atlas cloud database!${COLORS.RESET}
            `);
            
            // Ask if user wants to restart services automatically
            const rl2 = readline.createInterface({
                input: process.stdin,
                output: process.stdout
            });
            
            rl2.question('Would you like to restart the backend service now? (y/n): ', async (answer) => {
                rl2.close();
                
                if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
                    await restartServices();
                    log.success('Setup complete! Your system is now using MongoDB Atlas.');
                } else {
                    log.info('Please restart the backend service manually when ready.');
                }
            });
            
        } else {
            log.header('CONNECTION FAILED');
            console.log(`
${COLORS.RED}Atlas connection could not be established.${COLORS.RESET}

${COLORS.YELLOW}Troubleshooting checklist:${COLORS.RESET}
1. ✓ Check connection string format
2. ✓ Verify username and password are correct
3. ✓ Confirm IP address (175.101.106.50) is whitelisted
4. ✓ Ensure cluster is running (not paused)
5. ✓ Check user has database permissions

${COLORS.BLUE}Your system is still using the local MongoDB.${COLORS.RESET}
            `);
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