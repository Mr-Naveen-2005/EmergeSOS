require('dotenv').config();
const axios = require('axios');

const API_KEY = process.env.FAST2SMS_API_KEY;
const ROUTE = process.env.FAST2SMS_ROUTE || 'q';
const SENDER_ID = process.env.FAST2SMS_SENDER_ID || '';

const numberArg = process.argv[2];

async function main() {
  console.log('--- Fast2SMS direct test ---');
  console.log('API key present:', !!API_KEY, API_KEY ? `(starts with: ${API_KEY.slice(0, 6)}...)` : '(MISSING - check your .env)');
  console.log('Route:', ROUTE);
  console.log('Sender ID:', SENDER_ID || '(none set)');

  if (!API_KEY) {
    console.error('FAST2SMS_API_KEY is not set. Check your .env file and that you restarted node after editing it.');
    process.exit(1);
  }
  if (!numberArg || !/^\d{10}$/.test(numberArg)) {
    console.error('Please pass a 10-digit Indian mobile number as an argument, e.g. node test-fast2sms.js 9876543210');
    process.exit(1);
  }

  const payload = {
    route: ROUTE,
    message: 'Test message from SOS app - Fast2SMS direct test',
    language: 'english',
    flash: 0,
    numbers: numberArg,
  };
  if (ROUTE === 'dlt') {
    payload.sender_id = SENDER_ID;
  }

  console.log('Sending payload:', payload);

  try {
    const { data, status } = await axios.post('https://www.fast2sms.com/dev/bulkV2', payload, {
      headers: {
        authorization: API_KEY,
        'Content-Type': 'application/json',
      },
    });
    console.log('HTTP status:', status);
    console.log('Raw response:', JSON.stringify(data, null, 2));

    if (data.return === true) {
      console.log('Fast2SMS ACCEPTED the request. Request ID:', data.request_id);
    } else {
      console.log('Fast2SMS REJECTED the request. See raw response above.');
    }
  } catch (err) {
    console.error('Request failed:', err.message);
    if (err.response) {
      console.error('HTTP status:', err.response.status);
      console.error('Response body:', JSON.stringify(err.response.data, null, 2));
    }
  }
}

main();
