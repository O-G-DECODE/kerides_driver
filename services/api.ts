import axios from 'axios'
const api = axios.create({
  // When testing on a physical device via Expo Go:
  // DO NOT use 'localhost' or '127.0.0.1'. Your phone doesn't know what that means.
  // Use your computer's actual local IP address (e.g., 'http://111.111.1.111:5000/api')
  baseURL: 'http://YOUR_LOCAL_COMPUTER_IP_ADDRESS:5000/api', 
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export default api;