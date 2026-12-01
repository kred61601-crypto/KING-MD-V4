'use strict';

// This checked-in private deployment config is the source of truth for the app/engine pair.
// Do not let a stale Render environment variable override the shared key.
const PAIR_BRIDGE_KEY = 'KINGMD-PAIR-BRIDGE-2026-25d149ee52d161be9b76029bda1267b7';
const JWT_SECRET = String(process.env.JWT_SECRET || 'KINGMD-WEBSITE-SESSION-SECRET-2026-7d87fd1b740f3cc5f7be31b5253852c5').trim();
const ENGINE_URL = String(process.env.ENGINE_URL || 'https://king-md-v4-1-az8l.onrender.com').replace(/\/+$/, '');
const PAIR_SITE_ORIGIN = String(process.env.PAIR_SITE_ORIGIN || 'https://kingmd-v4-5lub.vercel.app').replace(/\/+$/, '');

module.exports = { PAIR_BRIDGE_KEY, JWT_SECRET, ENGINE_URL, PAIR_SITE_ORIGIN };
