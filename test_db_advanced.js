#!/usr/bin/env node
/**
 * Advanced MongoDB Atlas Connection Test
 * Provides detailed diagnostics and connection troubleshooting
 */

const { MongoClient } = require('mongodb');
require('dotenv').config();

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

async function getPublicIP() {
    try {
        const https = require('https');
        return new Promise((resolve, reject) => {
            https.get('https://api.ipify.org?format=json', (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(data);
                        resolve(result.ip);
                    } catch (e) {
                        reject(e);
                    }
                });
            }).on('error', reject);
        });
    } catch (error) {
        return 'Unable to determine';
    }
}

async function testDNSResolution(hostname) {
    try {
        const dns = require('dns').promises;
        const addresses = await dns.lookup(hostname);
        log.success(`DNS Resolution: ${hostname} → ${addresses.address}`);
        return true;
    } catch (error) {
        log.error(`DNS Resolution failed: ${error.message}`);
        return false;
    }
}

async function testBasicConnection() {
    const uri = process.env.MONGODB_URI;
    
    if (!uri) {
        log.error('MONGODB_URI environment variable not found');
        return false;
    }

    log.info(`Connection string: ${uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);
    
    try {
        // Parse connection string to extract hostname
        const url = new URL(uri);
        const hostname = url.hostname;
        
        log.info(`Hostname: ${hostname}`);
        
        // Test DNS resolution first
        const dnsOk = await testDNSResolution(hostname);
        if (!dnsOk) {
            return false;
        }
        
        // Test connection with shorter timeout
        const client = new MongoClient(uri, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
            socketTimeoutMS: 10000,
            maxPoolSize: 1,
            minPoolSize: 1,
        });

        log.info('Attempting to connect to MongoDB Atlas...');
        
        await client.connect();
        log.success('Connected to MongoDB Atlas successfully!');
        
        // Test database operations
        const db = client.db('civic_platform');
        const collection = db.collection('complaints');
        
        // Test write operation
        const testDoc = {
            test_id: 'connection_test_' + Date.now(),
            message: 'Connection test successful',
            timestamp: new Date()
        };
        
        const insertResult = await collection.insertOne(testDoc);
        log.success(`Test document inserted with ID: ${insertResult.insertedId}`);
        
        // Test read operation
        const foundDoc = await collection.findOne({ _id: insertResult.insertedId });
        if (foundDoc) {
            log.success('Test document retrieved successfully');
        }
        
        // Clean up test document
        await collection.deleteOne({ _id: insertResult.insertedId });
        log.success('Test document cleaned up');
        
        await client.close();
        log.success('Database connection test completed successfully');
        
        return true;
        
    } catch (error) {
        log.error(`Connection failed: ${error.message}`);
        
        // Provide specific error guidance
        if (error.message.includes('IP') || error.message.includes('whitelist')) {
            log.warning('This appears to be an IP whitelist issue');
        } else if (error.message.includes('authentication')) {
            log.warning('This appears to be an authentication issue');
        } else if (error.message.includes('timeout')) {
            log.warning('This appears to be a network timeout issue');
        }
        
        return false;
    }
}

async function runAdvancedDatabaseTest() {
    log.header('ADVANCED MONGODB ATLAS CONNECTION TEST');
    
    // Get current IP
    log.header('1. Network Information');
    try {
        const publicIP = await getPublicIP();
        log.info(`Your current public IP: ${publicIP}`);
    } catch (error) {
        log.warning('Could not determine public IP');
    }
    
    // Test environment variables
    log.header('2. Environment Check');
    if (process.env.MONGODB_URI) {
        log.success('MONGODB_URI found in environment');
    } else {
        log.error('MONGODB_URI not found in environment');
        return false;
    }
    
    // Test basic connection
    log.header('3. Database Connection Test');
    const connectionOk = await testBasicConnection();
    
    // Provide recommendations
    log.header('4. Recommendations');
    
    if (connectionOk) {
        log.success('🎉 Database connection is working perfectly!');
        console.log(`
${COLORS.GREEN}${COLORS.BOLD}Database Integration Ready:${COLORS.RESET}
${COLORS.GREEN}✓ MongoDB Atlas connection successful${COLORS.RESET}
${COLORS.GREEN}✓ Read/Write operations working${COLORS.RESET}
${COLORS.GREEN}✓ Authentication verified${COLORS.RESET}
${COLORS.GREEN}✓ Network connectivity established${COLORS.RESET}

${COLORS.BLUE}Next Steps:${COLORS.RESET}
1. Restart your backend service to use the real database
2. Test the Flutter app with real data storage
3. Verify data persistence in MongoDB Atlas dashboard
        `);
    } else {
        log.error('Database connection failed');
        console.log(`
${COLORS.RED}Troubleshooting Steps:${COLORS.RESET}

${COLORS.YELLOW}1. Check IP Whitelist:${COLORS.RESET}
   - Go to https://cloud.mongodb.com
   - Navigate to Network Access
   - Add IP address: ${await getPublicIP()} 
   - Or add 0.0.0.0/0 for development

${COLORS.YELLOW}2. Verify Credentials:${COLORS.RESET}
   - Username: vijaymatta80_db_user
   - Check if password is correct
   - Verify user has read/write permissions

${COLORS.YELLOW}3. Check Network:${COLORS.RESET}
   - Ensure no firewall blocking MongoDB ports
   - Try connecting from different network
   - Check if corporate firewall blocks MongoDB traffic

${COLORS.YELLOW}4. Connection String:${COLORS.RESET}
   - Verify the cluster URL is correct
   - Check if database name exists
   - Ensure SSL/TLS settings are correct
        `);
    }
    
    return connectionOk;
}

// Run the test
if (require.main === module) {
    runAdvancedDatabaseTest().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        log.error(`Test failed: ${error.message}`);
        process.exit(1);
    });
}

module.exports = { runAdvancedDatabaseTest };