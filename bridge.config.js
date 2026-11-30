'use strict';
const PAIR_BRIDGE_KEY = 'jGtPoNRjUeT0ZzWrb8L1QEx11hYlttEBc33DVLm3UgJJgzTwzDTzTzE1j9Pd-TO7';
const JWT_SECRET = process.env.JWT_SECRET || 'KINGMD-WEBSITE-SESSION-SECRET-2026-7d87fd1b740f3cc5f7be31b5253852c5';
const ENGINE_URL = (process.env.ENGINE_URL || 'https://king-md-v4-a6ls.onrender.com').replace(/\/+$/, '');

module.exports = { PAIR_BRIDGE_KEY, JWT_SECRET, ENGINE_URL };
