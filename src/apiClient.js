import axios from 'axios';

const api = axios.create({
  baseURL: 'https://h7l1568kga.execute-api.ap-south-1.amazonaws.com/dev/',
  headers: {
    'x-api-key': 'k1xuty5IpZ2oHOEOjgMz57wHfdFT8UQ16DxCFkzk',
    'Content-Type': 'application/json',
  },
});

export default api;