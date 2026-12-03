'use strict';

// Shared private configuration for the two independently deployed KING MD engines.
const PAIR_BRIDGE_KEY = 'xuAR_z5HdEeQWdwgItBQMa8FNMVNMpHJ_S0OUZeG2rnhO5ckpsuxf3pdCyo51G5t';
const JWT_SECRET = 'KINGMD-WEBSITE-SESSION-SECRET-2026-7d87fd1b740f3cc5f7be31b5253852c5';
const ENGINE_URL = 'https://king-md-v4-a6ls.onrender.com';
const ENGINE_URLS = ['https://king-md-v4-a6ls.onrender.com', 'https://king-md-v4-1-az8l.onrender.com'];
const PAIR_SITE_ORIGIN = 'https://king-md-v4-254.vercel.app';
module.exports = { PAIR_BRIDGE_KEY, JWT_SECRET, ENGINE_URL, ENGINE_URLS, PAIR_SITE_ORIGIN };
