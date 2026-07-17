# SMS Setup for SecureVault OTP

## Option 1: Real SMS with Twilio (Recommended)

1. **Create a Twilio Account**
   - Go to https://www.twilio.com/
   - Sign up for a free trial account

2. **Get Your Twilio Credentials**
   - From your Twilio Console, get:
     - Account SID (starts with "AC")
     - Auth Token
     - A Twilio phone number

3. **Update your .env file**
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token_here
   TWILIO_PHONE_NUMBER=+1234567890
   ```

4. **Restart the backend server**
   ```
   npm start
   ```

## Option 2: Test Mode (Current Setup)

The system is currently running in "demo mode" where:
- OTPs are logged to the console
- No actual SMS is sent
- Perfect for development and testing

## How to Test in Demo Mode

1. Start the backend server
2. Look at the console output when an OTP is sent
3. The OTP will be displayed in the console like this:
   ```
   Twilio credentials not configured. SMS to +1234567890: Here your OTP for your login to Secure Vault at 4/25/2026, 10:15:30 PM => 1234
   ```

## Phone Number Format

The system formats phone numbers as:
- Country Code + Phone Number
- Example: +1 1234567890 (for US numbers)
- Example: +353 861234567 (for Ireland numbers)

## Security Notes

- OTPs expire after 10 minutes
- Maximum 3 attempts per OTP
- Phone numbers are masked in the UI (only last 3 digits shown)
- All OTP attempts are logged for security

## Troubleshooting

If you get "accountSid must start with AC" error:
- Your Twilio credentials are not properly configured
- Either set up real Twilio credentials or continue in demo mode
- Demo mode works perfectly for testing
