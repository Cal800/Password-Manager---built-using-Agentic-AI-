const os = require('os');
const { execSync } = require('child_process');

console.log('🔍 SECUREVAULT NETWORK DIAGNOSTIC');
console.log('=====================================');

// 1. Check Network Interfaces
console.log('\n📡 Network Interfaces:');
try {
  const interfaces = os.networkInterfaces();
  Object.keys(interfaces).forEach(name => {
    interfaces[name].forEach(iface => {
      if (iface.family === 'IPv4' && !iface.internal) {
        console.log(`  ✅ ${name}: ${iface.address}`);
      }
    });
  });
} catch (error) {
  console.log('  ❌ Error:', error.message);
}

// 2. Check Port Availability
console.log('\n🔌 Port Availability Check:');
try {
  console.log('  Checking port 5000...');
  const netstat5000 = execSync('netstat -an | findstr ":5000"', { encoding: 'utf8' });
  if (netstat5000.includes('LISTENING')) {
    console.log('  ✅ Port 5000: Available');
  } else {
    console.log('  ❌ Port 5000: Not listening');
  }

  console.log('  Checking port 3000...');
  const netstat3000 = execSync('netstat -an | findstr ":3000"', { encoding: 'utf8' });
  if (netstat3000.includes('LISTENING')) {
    console.log('  ✅ Port 3000: Available');
  } else {
    console.log('  ❌ Port 3000: Not listening');
  }
} catch (error) {
  console.log('  ❌ Port check error:', error.message);
}

// 3. Check Node.js Processes
console.log('\n🟢 Node.js Processes:');
try {
  const processes = execSync('tasklist | findstr node', { encoding: 'utf8' });
  if (processes.trim()) {
    console.log('  ✅ Running processes:');
    console.log('  ', processes.trim());
  } else {
    console.log('  ✅ No Node.js processes running');
  }
} catch (error) {
  console.log('  ❌ Process check error:', error.message);
}

// 4. Check Internet Connectivity
console.log('\n🌐 Internet Connectivity:');
try {
  console.log('  Testing localhost...');
  const localhost = execSync('ping -n 1 127.0.0.1', { encoding: 'utf8' });
  if (localhost.includes('Reply from')) {
    console.log('  ✅ Localhost: Working');
  } else {
    console.log('  ❌ Localhost: Not responding');
  }

  console.log('  Testing DNS...');
  const dns = execSync('ping -n 1 8.8.8.8', { encoding: 'utf8' });
  if (dns.includes('Reply from')) {
    console.log('  ✅ Internet: Connected');
  } else {
    console.log('  ❌ Internet: Not connected');
  }
} catch (error) {
  console.log('  ❌ Connectivity test error:', error.message);
}

// 5. Check Twilio API
console.log('\n📱 Twilio API Test:');
try {
  const https = require('https');
  const options = {
    hostname: 'api.twilio.com',
    port: 443,
    path: '--------',
    method: 'GET',
    timeout: 5000
  };

  const req = https.request(options, (res) => {
    if (res.statusCode === 200) {
      console.log('  ✅ Twilio API: Accessible');
    } else {
      console.log(`  ❌ Twilio API: HTTP ${res.statusCode}`);
    }
  });

  req.on('error', (error) => {
    console.log('  ❌ Twilio API: Connection failed');
    console.log('  Error:', error.message);
  });

  req.setTimeout(5000, () => {
    req.destroy();
    console.log('  ❌ Twilio API: Timeout');
  });

  req.end();
} catch (error) {
  console.log('  ❌ Twilio test error:', error.message);
}

// 6. Check Environment Variables
console.log('\n🔧 Environment Variables:');
try {
  require('dotenv').config();
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const phoneNumber = process.env.TWILIO_PHONE_NUMBER;
  
  console.log(`  Account SID: ${accountSid ? '✅ Set' : '❌ Missing'}`);
  console.log(`  Auth Token: ${authToken ? '✅ Set' : '❌ Missing'}`);
  console.log(`  Phone Number: ${phoneNumber ? '✅ Set' : '❌ Missing'}`);
} catch (error) {
  console.log('  ❌ Environment check error:', error.message);
}

console.log('\n🎯 RECOMMENDATIONS:');
console.log('  1. If ports show "Not listening", start the servers first');
console.log('  2. If Node.js processes exist, kill them: taskkill /IM node.exe /F');
console.log('  3. If Twilio API fails, check internet connection');
console.log('  4. If environment variables missing, check .env file');
console.log('  5. Run as Administrator if permission errors occur');

console.log('\n🚀 QUICK START COMMANDS:');
console.log('  Backend: cd backend && npm start');
console.log('  Frontend: cd frontend && npm run dev');
console.log('  Diagnostic: node network_diagnostic.js');
console.log('=====================================');
