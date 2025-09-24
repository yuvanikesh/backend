# 🌐 MongoDB Atlas Setup Guide

## Step-by-Step Atlas Cluster Creation

### 1. Create MongoDB Atlas Account
1. Go to https://cloud.mongodb.com
2. Sign up with your email or sign in if you have an account
3. Choose "Build a Database"

### 2. Choose Deployment Option
- Select **"M0 Sandbox"** (Free tier)
- Cloud Provider: **AWS** (recommended)
- Region: Choose closest to your location
- Cluster Name: **Cluster0** (or any name you prefer)

### 3. Create Database User
- Username: `civic_platform_user`
- Password: Generate a strong password (save it securely)
- Database User Privileges: **Read and write to any database**

### 4. Add IP Address to Whitelist
- Click "Add IP Address"
- Choose "Add My Current IP Address"
- Or add `0.0.0.0/0` for development (allows all IPs)

### 5. Get Connection String
1. Click "Connect" button
2. Choose "Connect your application"
3. Driver: **Node.js**
4. Version: **4.1 or later**
5. Copy the connection string

Example connection string format:
```
mongodb+srv://civic_platform_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### 6. Update Your Project
Replace `<password>` in the connection string with your actual password and update your `.env` file.

## Quick Setup Commands

After getting your connection string, run:

```bash
# Test the new connection
node test_db_advanced.js

# Update environment and restart services
```

## Your Current IP Address
Add this IP to MongoDB Atlas whitelist: **175.101.106.50**

## Troubleshooting
- If connection fails, verify IP whitelist
- Check username/password are correct
- Ensure cluster is running (not paused)