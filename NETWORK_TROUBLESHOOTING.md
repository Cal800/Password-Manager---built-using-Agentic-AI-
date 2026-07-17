# 🚨 Network Troubleshooting Guide

## 🔍 Common Network Issues & Solutions

### Issue 1: Port Already in Use
**Error**: `EADDRINUSE: address already in use :::5000` or `:::3000`
**Solution**:
```bash
# Find processes using ports
netstat -ano | findstr ":5000"
netstat -ano | findstr ":3000"

# Kill processes
taskkill /PID [PROCESS_ID] /F
# OR
Stop-Process -Id [PROCESS_ID] -Force
```

### Issue 2: Firewall Blocking
**Error**: Connection refused or timeout
**Solution**:
```bash
# Windows Firewall
# Allow Node.js through firewall
# Allow ports 3000 and 5000

# Check Windows Defender
# Add exceptions for Node.js and npm
```

### Issue 3: Network Interface Issues
**Error**: Cannot bind to network interface
**Solution**:
```bash
# Check available interfaces
ipconfig /all

# Force localhost binding
# In backend server.js, change:
app.listen(PORT, '127.0.0.1', () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
```

### Issue 4: DNS Resolution
**Error**: Cannot resolve localhost
**Solution**:
```bash
# Test DNS resolution
ping localhost
ping 127.0.0.1

# Flush DNS
ipconfig /flushdns

# Check hosts file
notepad C:\Windows\System32\drivers\etc\hosts
# Ensure: 127.0.0.1 localhost
```

### Issue 5: Node.js/NPM Issues
**Error**: Module not found or permission denied
**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules
npm install

# Run as administrator
# Right-click PowerShell -> Run as Administrator
```

---

## 🛠️ Step-by-Step Fix Process

### Step 1: Clean Environment
```bash
# Kill all Node processes
taskkill /IM node.exe /F

# Clear port conflicts
netstat -ano | findstr ":3000\|:5000"

# Navigate to project
cd C:\Users\calfl\Documents\vault-app
```

### Step 2: Backend Setup
```bash
cd backend
npm install
npm start
```

### Step 3: Frontend Setup (New Terminal)
```bash
cd frontend
npm install
npm run dev
```

---

## 🔧 Alternative Configurations

### Option 1: Use Different Ports
If ports 3000/5000 are blocked:

**Backend (server.js)**:
```javascript
const PORT = process.env.PORT || 5001; // Change to 5001
```

**Frontend (vite.config.js)**:
```javascript
export default {
  server: {
    port: 3001 // Change to 3001
  }
}
```

### Option 2: Network Binding
**Force specific interface**:
```javascript
// Backend
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

// Frontend access
// Use: http://0.0.0.0:3000 or http://[YOUR_IP]:3000
```

---

## 🌐 Network Diagnostics

### Check Network Status
```bash
# Test connectivity
ping 8.8.8.8
ping 1.1.1.1

# Check DNS
nslookup google.com
nslookup api.twilio.com

# Check ports
telnet localhost 5000
telnet localhost 3000
```

### Windows Network Commands
```bash
# Network interfaces
ipconfig /all

# Active connections
netstat -an

# Routing table
route print

# ARP table
arp -a
```

---

## 🔍 Specific Error Solutions

### ECONNREFUSED Error
**Cause**: Port blocked or service not running
**Solution**:
1. Check if backend is running: `tasklist | findstr node`
2. Verify port binding: `netstat -an | findstr :5000`
3. Check firewall settings
4. Try different port

### ENOTFOUND Error
**Cause**: DNS resolution failure
**Solution**:
1. Check internet connection
2. Flush DNS: `ipconfig /flushdns`
3. Try IP address instead of localhost
4. Check hosts file

### ETIMEDOUT Error
**Cause**: Network timeout or firewall
**Solution**:
1. Check firewall settings
2. Disable VPN temporarily
3. Try different network
4. Increase timeout settings

---

## 🚀 Quick Start Script

### Automated Startup
Create `start.bat` in vault-app directory:
```batch
@echo off
echo Starting SecureVault Application...
echo.

echo Starting Backend Server...
start "Backend" cmd /k "cd /d C:\Users\calfl\Documents\vault-app\backend && npm start"

timeout /t 3

echo Starting Frontend Server...
start "Frontend" cmd /k "cd /d C:\Users\calfl\Documents\vault-app\frontend && npm run dev"

echo.
echo Both servers should be starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
pause
```

---

## 📱 Twilio-Specific Issues

### API Connection Failed
**Error**: Cannot connect to Twilio API
**Solution**:
```bash
# Test API connectivity
curl https://api.twilio.com:8443

# Check credentials
node -e "console.log(process.env.TWILIO_ACCOUNT_SID)"

# Verify network
ping api.twilio.com
```

### SMS Not Delivered
**Error**: SMS sent but not received
**Solution**:
1. Verify recipient phone number format
2. Check Twilio account balance
3. Verify sender number is verified
4. Check country-specific regulations

---

## 🎯 Final Troubleshooting Checklist

### Before Starting:
- [ ] Close all Node.js processes
- [ ] Clear port conflicts
- [ ] Check firewall settings
- [ ] Verify internet connection
- [ ] Run PowerShell as Administrator

### If Backend Fails:
- [ ] Check port 5000 availability
- [ ] Verify npm dependencies
- [ ] Check database permissions
- [ ] Try different port

### If Frontend Fails:
- [ ] Check port 3000 availability
- [ ] Clear npm cache
- [ ] Reinstall node_modules
- [ ] Check Vite configuration

### If SMS Fails:
- [ ] Verify Twilio credentials
- [ ] Check internet connectivity
- [ ] Test API endpoints
- [ ] Check phone number format

---

## 🆘 Emergency Commands

### Force Reset
```bash
# Kill everything
taskkill /IM node.exe /F
taskkill /IM npm.exe /F

# Clear everything
npm cache clean --force
rm -rf node_modules
npm install

# Restart clean
npm start
npm run dev
```

### Alternative Access
If localhost doesn't work:
```bash
# Use IP address
ipconfig | findstr "IPv4"
# Then access: http://[YOUR_IP]:3000
```

---

## 📞 Support Commands

### Generate Debug Report
```bash
# System info
systeminfo | findstr "OS\|System\|Processor"

# Network info
ipconfig /all

# Process info
tasklist | findstr node

# Port info
netstat -an | findstr ":3000\|:5000"
```

---

**🚨 If you're still experiencing network errors, run through this checklist step by step. The most common issues are port conflicts and firewall blocking.**
