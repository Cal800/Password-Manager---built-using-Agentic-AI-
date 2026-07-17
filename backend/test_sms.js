const fetch = require('node-fetch').default || require('node-fetch');

async function testSMS() {
  try {
    console.log('Testing SMS with +353 871423583...');
    
    // Login first
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'irelandtest',
        masterPassword: 'IrelandTest123!'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (loginData.requiresOTP) {
      // Send OTP
      const otpResponse = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const otpData = await otpResponse.json();
      console.log('OTP response:', otpData);
    }
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

testSMS();
