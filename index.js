require('./settings')
const { Boom } = require('@hapi/boom')
const fs = require('fs')
const crypto = require('crypto')
const http = require('http')
const chalk = require('chalk')
const path = require('path')
const axios = require('axios')
const QRCode = require('qrcode')
const { handleMessages, handleGroupParticipantUpdate, handleStatus } = require('./main');
const { handleAntibotDetection } = require('./commands/antibot');
const PhoneNumber = require('awesome-phonenumber')
const { smsg } = require('./lib/myfunc')
const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    Browsers,
    jidDecode,
    jidNormalizedUser,
    makeCacheableSignalKeyStore,
    delay
} = require("@whiskeysockets/baileys")
const NodeCache = require("node-cache")
const pino = require("pino")
const { parsePhoneNumber } = require("libphonenumber-js")
const { rmSync, existsSync } = require('fs')
const { join } = require('path')
const store = require('./lib/lightweight_store')
store.readFromFile()
const settings = require('./settings')
setInterval(() => store.writeToFile(), settings.storeWriteInterval || 10000)
setInterval(() => { if (global.gc) { global.gc() } }, 60_000)

let owner = JSON.parse(fs.readFileSync('./data/owner.json'))
const sessions = new Map();
const MANAGE_SETTINGS_FILE = path.join(__dirname, 'data', 'managebot-settings.json');
const MANAGE_PROFILE_DIR = path.join(__dirname, 'data', 'managebot-profile-pictures');
let manageBotSettings = (() => { try { const v = JSON.parse(fs.readFileSync(MANAGE_SETTINGS_FILE, 'utf8')); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } })();
function saveManageBotSettings() { fs.mkdirSync(path.dirname(MANAGE_SETTINGS_FILE), { recursive: true }); const tmp = MANAGE_SETTINGS_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(manageBotSettings, null, 2), { mode: 0o600 }); fs.renameSync(tmp, MANAGE_SETTINGS_FILE); }
function manageSettingsFor(number) { return { ...(manageBotSettings[String(number || '').replace(/\D/g, '')] || {}) }; }
async function applyManageProfilePicture(sock, number, resetToDefault = false) {
  const file = path.join(MANAGE_PROFILE_DIR, String(number || '').replace(/\D/g, '') + '.jpg');
  if (!sock?.user?.id || typeof sock.updateProfilePicture !== 'function') return;
  const imagePath = fs.existsSync(file) ? file : (resetToDefault ? path.join(__dirname, 'assets', 'welcome.jpg') : '');
  if (!imagePath || !fs.existsSync(imagePath)) return;
  try { await sock.updateProfilePicture(sock.user.id, fs.readFileSync(imagePath)); } catch (e) { console.log('[premium-profile] failed:', e.message || e); }
}
const reconnectTimers = new Map();
const reconnectAttempts = new Map();
let activeSocket = null
let activeBotNumber = ""
let activeBotState = "offline"
const pairAttempts = new Map()
const pairIssuedAt = new Map()
const pairLocks = new Set()
global.botname = "KING MD V4"
global.themeemoji = "•"

const MY_CHANNEL_1_JID = '120207367533840780@newsletter'

function generateGoodPassword() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const pick = (n) => Array.from({length: n}, () => chars[crypto.randomInt(chars.length)]).join('');
  return pick(8).replace(/\s/g, '').trim();
}
const MANAGE_PASSWORD_FILE = path.join(__dirname, 'data', 'manage-passwords.json');
const WELCOME_SENT_FILE = path.join(__dirname, 'data', 'manage-welcome-sent.json');
const welcomeSending = new Set();
function readJsonMap(file) { try { const v = JSON.parse(fs.readFileSync(file, 'utf8')); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } }
function writeJsonMap(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(value, null, 2), { mode: 0o600 }); fs.renameSync(tmp, file); }
let managePasswords = readJsonMap(MANAGE_PASSWORD_FILE);
let welcomeSent = readJsonMap(WELCOME_SENT_FILE);
function saveManagePassword(botNumber, password) {
  const n = String(botNumber).replace(/\D/g, '');
  const cleanedPassword = String(password || '').replace(/\s/g, '').trim().toUpperCase();
  if (!n || !/^[A-HJKMNP-Z2-9]{8}$/.test(cleanedPassword)) return;
  if (!managePasswords[n]) { managePasswords[n] = cleanedPassword; writeJsonMap(MANAGE_PASSWORD_FILE, managePasswords); }
}
async function syncManagePasswordToPanel(botNumber, candidatePassword, forceReset) {
  const panelUrl = String(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL || settings.panelUrl || 'https://kingmdv-4-mww2.vercel.app').replace(/\/+$/, '');
  try {
    const response = await axios.post(panelUrl + '/api/bot/set-password-from-bot', { key: PAIR_BRIDGE_KEY, number: String(botNumber).replace(/\D/g, ''), password: candidatePassword, reset: !!forceReset }, { timeout: 15000, headers: { 'Content-Type': 'application/json' } });
    if (!response.data?.success || !response.data?.password) throw new Error(response.data?.error || 'Panel did not return password');
    return String(response.data.password).replace(/\s/g, '').trim().toUpperCase();
  } catch (error) { console.log('[manage-password] sync failed:', error.message || error); if (forceReset) throw error; return String(candidatePassword).replace(/\s/g, '').trim().toUpperCase(); }
}
async function getFirstManagePassword(botNumber) {
  const n = String(botNumber).replace(/\D/g, '');
  let candidate = String(managePasswords[n] || '').replace(/\s/g, '').trim().toUpperCase();
  if (!/^[A-HJKMNP-Z2-9]{8}$/.test(candidate)) candidate = generateGoodPassword();
  const canonical = await syncManagePasswordToPanel(n, candidate);
  if (managePasswords[n] !== canonical) { managePasswords[n] = canonical; writeJsonMap(MANAGE_PASSWORD_FILE, managePasswords); }
  return canonical;
}
function hasSentConnectionWelcome(botNumber) { return !!welcomeSent[String(botNumber).replace(/\D/g, '')]; }
function markConnectionWelcomeSent(botNumber) { const n = String(botNumber).replace(/\D/g, ''); if (!n || welcomeSent[n]) return; welcomeSent[n] = new Date().toISOString(); writeJsonMap(WELCOME_SENT_FILE, welcomeSent); }
function isNumberAlreadyRegistered(number){
  try { const credsPath = path.join(__dirname, 'sessions', String(number), 'creds.json'); if (!existsSync(credsPath)) return false; const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8')); return creds && creds.registered === true; } catch { return false; }
}

// ✅ FIX 1: Don't delete session instantly - only if truly incomplete AND after timeout
async function discardIncompletePairing(number) {
  const n = String(number || '').replace(/\D/g, '');
  if (!n || isNumberAlreadyRegistered(n)) return false;
  // If a code was just issued less than 60s ago, DO NOT delete - user is still typing it!
  const issuedAt = pairIssuedAt.get(n) || 0;
  if (Date.now() - issuedAt < 60000) { console.log(`[pair] Skipping delete for ${n} - code still active`); return false; }
  const entry = sessions.get(n);
  if (entry?.sock) { entry.sock.__intentionalPairReset = true; try { if (typeof entry.sock.end === 'function') entry.sock.end(new Error('Pairing request replaced')); } catch {} try { if (entry.sock.ws && typeof entry.sock.ws.close === 'function') entry.sock.ws.close(); } catch {} }
  sessions.delete(n);
  const folder = path.join(__dirname, 'sessions', n);
  try { rmSync(folder, { recursive: true, force: true }); } catch {}
  pairIssuedAt.delete(n);
  return true;
}
function isWhatsAppSocketOpen(sock) { const ws = sock && sock.ws; return !!(ws && (ws.isOpen === true || ws.readyState === 1 || ws.socket?.readyState === 1)); }

// ✅ FIX 2: Longer wait, don't fail on pairing state
async function waitForPairingSocket(number, sock, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const entry = sessions.get(String(number));
    if (!entry || entry.sock !== sock) return false;
    if (entry.state === 'online' || sock.user?.id) return 'connected';
    if (sock.__pairingReadyAt) return true;
    if (entry.state === 'closed') return false;
    await delay(150);
  }
  return false;
}
function getAllEngineNumbers(){
  let folders = [];
  try { folders = fs.readdirSync(path.join(__dirname, 'sessions')).filter(f => /^\d{8,15}$/.test(f) && isNumberAlreadyRegistered(f)); } catch {}
  const pendingOrLive = [...sessions.keys()].filter(n => /^\d{8,15}$/.test(String(n)));
  return [...new Set([...folders, ...pendingOrLive])];
}
function scheduleSessionReconnect(number) {
  const n = String(number || '').replace(/\D/g, '');
  if (!/^\d{8,15}$/.test(n) || reconnectTimers.has(n)) return;
  const attempt = reconnectAttempts.get(n) || 0;
  const waitMs = attempt === 0 ? 5000 : 10000;
  reconnectAttempts.set(n, attempt + 1);
  const existing = sessions.get(n);
  if (existing) existing.state = 'offline';
  console.log(`[KING MD V4] Reconnecting ${n} in ${waitMs / 1000}s (attempt ${attempt + 1})`);
  const timer = setTimeout(async () => {
    reconnectTimers.delete(n);
    const live = sessions.get(n);
    if (live?.sock && live.sock.user?.id && live.state === 'online') return;
    try { const socket = await startXeonBotInc(n); if (!socket) scheduleSessionReconnect(n); } catch (error) { console.error(`[KING MD V4] Reconnect failed for ${n}:`, error?.message || error); scheduleSessionReconnect(n); }
  }, waitMs);
  if (typeof timer.unref === 'function') timer.unref();
  reconnectTimers.set(n, timer);
}
let liveWaVersionCache = null; let liveWaVersionCacheAt = 0;
async function getCurrentWhatsAppWebVersion() {
    const now = Date.now();
    if (liveWaVersionCache && now - liveWaVersionCacheAt < 10 * 60 * 1000) return liveWaVersionCache;
    const response = await axios.get('https://web.whatsapp.com/', { timeout: 15000, maxRedirects: 5, responseType: 'text', headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' } });
    const html = typeof response.data === 'string' ? response.data : String(response.data || '');
    const match = html.match(/["']client_revision["']\s*:\s*(\d+)/i);
    if (!match) throw new Error('client_revision not found');
    liveWaVersionCache = [2, 3000, Number(match[1])]; liveWaVersionCacheAt = now; return liveWaVersionCache;
}

async function startXeonBotInc(requestNumber) {
    const wanted = String(requestNumber || '').replace(/\D/g, '');
    const sessionFolder = wanted ? path.join(__dirname, 'sessions', wanted) : path.join(__dirname, 'session');
    try {
        let version;
        try { version = await getCurrentWhatsAppWebVersion(); console.log(`[KING MD V4] Using live WhatsApp Web version ${version.join('.')}`); } catch (e) { const f = await fetchLatestBaileysVersion(); version = f.version; console.log(`[KING MD V4] Baileys fallback version: ${version.join('.')}`); }
        if (wanted && sessions.has(wanted) && sessions.get(wanted).sock) return sessions.get(wanted).sock;
        const { state, saveCreds } = await useMultiFileAuthState(sessionFolder)
        const msgRetryCounterCache = new NodeCache()
        const XeonBotInc = makeWASocket({
            version, logger: pino({ level: 'silent' }), printQRInTerminal: false, // ✅ FIX: QR OFF - pairing only
            browser: Browsers.ubuntu("Chrome"),
            auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })) },
            markOnlineOnConnect: true, generateHighQualityLinkPreview: true, syncFullHistory: false,
            getMessage: async (key) => { let jid = jidNormalizedUser(key.remoteJid); let msg = await store.loadMessage(jid, key.id); return msg?.message || "" },
            msgRetryCounterCache, defaultQueryTimeoutMs: 60000, connectTimeoutMs: 60000, keepAliveIntervalMs: 10000,
        })
        const sessionKey = wanted || 'default';
        const initialManageSettings = manageSettingsFor(wanted);
        XeonBotInc.__manageSettings = initialManageSettings;
        sessions.set(sessionKey, { sock: XeonBotInc, state: 'pairing', number: wanted, botNumber: wanted, manageSettings: initialManageSettings });
        activeSocket = XeonBotInc
        if (wanted) activeBotNumber = wanted;
        XeonBotInc.ev.on('creds.update', saveCreds)
        store.bind(XeonBotInc.ev)
        XeonBotInc.ev.on('messages.upsert', async chatUpdate => {
            try {
                const mek = chatUpdate.messages[0]; if (!mek.message) return
                mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage') ? mek.message.ephemeralMessage.message : mek.message
                if (mek.key && mek.key.remoteJid === 'status@broadcast') { await handleStatus(XeonBotInc, chatUpdate); return; }
                if (!XeonBotInc.public && !mek.key.fromMe && chatUpdate.type === 'notify') { const isGroup = mek.key?.remoteJid?.endsWith('@g.us'); if (!isGroup) return }
                if (mek.key?.remoteJid?.endsWith('@g.us') && !mek.key.fromMe) { try { await handleAntibotDetection(XeonBotInc, mek) } catch {} }
                if (mek.key.id.startsWith('BAE5') && mek.key.id.length === 16) return
                try { await handleMessages(XeonBotInc, chatUpdate, true) } catch (err) { console.error("Error in handleMessages:", err) }
            } catch (err) { console.error("Error in messages.upsert:", err) }
        })
        XeonBotInc.decodeJid = (jid) => { if (!jid) return jid; if (/:\d+@/gi.test(jid)) { let decode = jidDecode(jid) || {}; return decode.user && decode.server && decode.user + '@' + decode.server || jid } else return jid }
        XeonBotInc.ev.on('contacts.update', update => { for (let contact of update) { let id = XeonBotInc.decodeJid(contact.id); if (store && store.contacts) store.contacts[id] = { id, name: contact.notify } } })
        XeonBotInc.getName = (jid, withoutContact = false) => { id = XeonBotInc.decodeJid(jid); withoutContact = XeonBotInc.withoutContact || withoutContact; let v; if (id.endsWith("@g.us")) return new Promise(async (resolve) => { v = store.contacts[id] || {}; if (!(v.name || v.subject)) v = XeonBotInc.groupMetadata(id) || {}; resolve(v.name || v.subject || PhoneNumber('+' + id.replace('@s.whatsapp.net', '')).getNumber('international')) }); else v = id === '0@s.whatsapp.net' ? { id, name: 'WhatsApp' } : id === XeonBotInc.decodeJid(XeonBotInc.user.id) ? XeonBotInc.user : (store.contacts[id] || {}); return (withoutContact ? '' : v.name) || v.subject || v.verifiedName || PhoneNumber('+' + jid.replace('@s.whatsapp.net', '')).getNumber('international') }
        XeonBotInc.public = true; XeonBotInc.serializeM = (m) => smsg(XeonBotInc, m, store)

        XeonBotInc.ev.on('connection.update', async (s) => {
            if (XeonBotInc.__intentionalPairReset) return;
            const { connection, lastDisconnect, qr } = s
            if (connection === 'connecting' || qr) XeonBotInc.__pairingReadyAt = Date.now();
            // ✅ FIX: Ignore QR - we use pairing code only
            if (qr) { console.log(chalk.yellow('QR ignored - using pairing code mode')); }
            if (connection === 'connecting') {
                const restoringSavedLogin = state.creds?.registered === true;
                console.log(chalk.yellow(restoringSavedLogin ? '🔄 Restoring saved WhatsApp session...' : '🔄 Connecting to WhatsApp...'));
                activeBotState = restoringSavedLogin ? 'offline' : 'pairing';
                if (sessions.has(sessionKey)) sessions.get(sessionKey).state = restoringSavedLogin ? 'offline' : 'pairing';
            }
            if (connection == "open") {
                console.log(chalk.yellow(`🌿Connected to => ` + JSON.stringify(XeonBotInc.user, null, 2)))
                activeBotState = 'online'
                try { activeBotNumber = String(XeonBotInc.user.id.split(':')[0] || '').replace(/\D/g, ''); } catch {}
                if (activeBotNumber) {
                    pairIssuedAt.delete(activeBotNumber);
                    const realKey = activeBotNumber; reconnectAttempts.delete(realKey);
                    const pendingReconnect = reconnectTimers.get(realKey); if (pendingReconnect) { clearTimeout(pendingReconnect); reconnectTimers.delete(realKey); }
                    if (sessions.has(sessionKey) && sessionKey !== realKey) { const entry = sessions.get(sessionKey); sessions.delete(sessionKey); entry.botNumber = realKey; entry.state = 'online'; entry.number = realKey; sessions.set(realKey, entry); } else if (sessions.has(realKey)) { sessions.get(realKey).state = 'online'; sessions.get(realKey).botNumber = realKey; }
                }
                if (sessions.has(sessionKey)) sessions.get(sessionKey).state = 'online';
                try {
                    const botNumber = String(XeonBotInc.user.id.split(':')[0] || '').replace(/\D/g, '');
                    if (botNumber) {
                        const candidate = managePasswords[botNumber] || generateGoodPassword();
                        const canonical = await syncManagePasswordToPanel(botNumber, candidate, false);
                        if (canonical && managePasswords[botNumber] !== canonical) { managePasswords[botNumber] = canonical; writeJsonMap(MANAGE_PASSWORD_FILE, managePasswords); }
                    }
                    const entry = sessions.get(botNumber) || sessions.get(sessionKey);
                    if (entry) { entry.state = 'online'; entry.botNumber = botNumber; entry.number = botNumber; }
                    const prefs = manageSettingsFor(botNumber); XeonBotInc.__manageSettings = prefs; if (entry) entry.manageSettings = prefs;
                    await applyManageProfilePicture(XeonBotInc, botNumber);
                    if (prefs.botName && typeof XeonBotInc.updateProfileName === 'function') { try { await XeonBotInc.updateProfileName(prefs.botName); } catch {} }
                    if (botNumber && !hasSentConnectionWelcome(botNumber) && !welcomeSending.has(botNumber)) {
                        welcomeSending.add(botNumber);
                        try {
                            const password = await getFirstManagePassword(botNumber);
                            const welcomeText = `👋 WELCOME TO\n👑🔥 KING MD V4 🔥👑\n\n🤖 Your bot has been connected successfully and is now online ✅.\n\n- Type .menu to view all commands\n- Type .settings to check current settings\n\n📱 Bot Number\n└➤ \`\`\`\n+${botNumber}\n\`\`\`\n\n🔐 Manage-Bot Password\n└➤ \`\`\`\n${password}\n\`\`\`\n\n🌐 Bot Control Panel\n└➤ ${(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL || settings.panelUrl) ? String(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL || settings.panelUrl).replace(/\/+$/, '') + '\n\n' : ''}\n\n📌 Open Manage Bot and enter this password to sign in.\n\n💡 FORGOT YOUR PASSWORD?\nType password privately to this bot to receive the same saved password.\n\n⚠️ KEEP YOUR PASSWORD PRIVATE.`;
                            const ctx = { forwardingScore: 999, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: MY_CHANNEL_1_JID, newsletterName: 'KING MD V4', serverMessageId: 1 } };
                            const myJid = botNumber + '@s.whatsapp.net';
                            const dpPath = path.join(__dirname, 'assets', 'welcome.jpg');
                            if (fs.existsSync(dpPath)) await XeonBotInc.sendMessage(myJid, { image: fs.readFileSync(dpPath), caption: welcomeText, contextInfo: ctx });
                            else await XeonBotInc.sendMessage(myJid, { text: welcomeText, contextInfo: ctx });
                            markConnectionWelcomeSent(botNumber);
                        } finally { welcomeSending.delete(botNumber); }
                    }
                } catch (error) { console.error('Error sending connection message:', error.message) }
                await delay(1999); console.log(chalk.green(`🤖 Bot Connected Successfully! ✅`));
            }
            if (connection === 'close') {
                const statusCode = lastDisconnect?.error?.output?.statusCode;
                const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 401
                const numberForReconnect = wanted || String(XeonBotInc.user?.id || '').split(':')[0].replace(/\D/g, '')
                console.log(chalk.red(`Connection closed due to ${lastDisconnect?.error}; logged_out=${isLoggedOut}`))
                if (isLoggedOut) {
                    activeBotState = 'offline'; if (numberForReconnect && activeBotNumber === numberForReconnect) activeBotNumber = "";
                    try { rmSync(sessionFolder, { recursive: true, force: true }); } catch {}
                    const current = sessions.get(sessionKey); if (current?.sock === XeonBotInc) sessions.delete(sessionKey);
                    if (numberForReconnect && sessions.get(numberForReconnect)?.sock === XeonBotInc) sessions.delete(numberForReconnect);
                    pairIssuedAt.delete(numberForReconnect); console.log(chalk.red('Session logged out. Please re-authenticate.')); return;
                }
                // ✅ FIX 3: THE MAIN FIX - Don't delete during pairing!
                if (state.creds?.registered !== true) {
                    console.log(`[PAIRING] Connection closed during pairing for ${numberForReconnect}, KEEPING session alive 60s so user can enter code`);
                    // Keep session, just mark as pairing. Don't delete.
                    const cur = sessions.get(sessionKey); if (cur) cur.state = 'pairing';
                    // Only auto-clear after 60s if still not registered
                    setTimeout(() => {
                        if (!isNumberAlreadyRegistered(numberForReconnect)) {
                            const e = sessions.get(sessionKey);
                            if (e?.sock === XeonBotInc && e?.state !== 'online') { console.log(`[PAIRING] Pairing timed out for ${numberForReconnect}`); sessions.delete(sessionKey); }
                        }
                    }, 60000);
                    return;
                }
                // Only reconnect if ALREADY registered
                if (numberForReconnect) {
                    const current = sessions.get(sessionKey); if (current?.sock === XeonBotInc) sessions.delete(sessionKey);
                    if (sessions.get(numberForReconnect)?.sock === XeonBotInc) sessions.delete(numberForReconnect);
                    if (activeBotNumber === numberForReconnect) activeBotState = 'offline';
                    scheduleSessionReconnect(numberForReconnect);
                }
            }
        })
        XeonBotInc.ev.on('group-participants.update', async (update) => { await handleGroupParticipantUpdate(XeonBotInc, update); });
        XeonBotInc.ev.on('messages.upsert', async (m) => { if (m.messages[0].key && m.messages[0].key.remoteJid === 'status@broadcast') { await handleStatus(XeonBotInc, m); } });
        return XeonBotInc
    } catch (error) { console.error('Error in startXeonBotInc:', error); if (wanted) scheduleSessionReconnect(wanted); return null; }
}

let privateBridgeConfig = {}; try { privateBridgeConfig = require('./bridge.config'); } catch {}
const PAIR_BRIDGE_KEY = String(privateBridgeConfig.PAIR_BRIDGE_KEY || process.env.PAIR_BRIDGE_KEY || '').trim();
if (!PAIR_BRIDGE_KEY) console.error('[KING MD] PAIR_BRIDGE_KEY is missing.');

const pairingApi = http.createServer(async (req, res) => {
    const allowedOrigin = process.env.PAIR_SITE_ORIGIN || privateBridgeConfig.PAIR_SITE_ORIGIN || 'https://kingmd-v5.vercel.app'
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS, HEAD')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-pair-bridge-key')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    const send = (status, payload) => { res.statusCode = status; res.end(JSON.stringify(payload)); };
    if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    const pathname = requestUrl.pathname
    if (req.method === 'HEAD' || pathname === '/' || pathname === '/health' || pathname === '/api/health' || pathname === '/uptime') { res.statusCode = 200; if (req.method === 'HEAD') return res.end(); return send(200, { status: 'ok', alive: true, service: 'king-md-v4-pairing-engine', botState: activeBotState, sessions: sessions.size, total: getAllEngineNumbers().length, uptime: process.uptime() }) }
    const isPairPost = pathname === '/api/pair' && req.method === 'POST';
    const isPairGet = pathname === '/pair' && req.method === 'GET';
    const isStatus = pathname === '/api/status' && req.method === 'GET';
    const isCount = pathname === '/api/count' && req.method === 'GET';
    const isSessionDelete = pathname.startsWith('/api/session/') && req.method === 'DELETE';
    const isEngineRoute = isPairPost || isPairGet || isStatus || isCount || isSessionDelete;
    if (!isEngineRoute) return send(404, { success: false, error: 'Not found: ' + pathname });
    if (isPairPost || isStatus || isCount || isSessionDelete) { if (req.headers['x-pair-bridge-key'] !== PAIR_BRIDGE_KEY) return send(401, { success: false, error: 'Unauthorized - PAIR_BRIDGE_KEY mismatch.' }); }
    const readBody = () => new Promise((resolve) => { let data = ''; req.on('data', c => data += c); req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); } }); });
    if (isCount) { const allNums = getAllEngineNumbers(); const bots = {}; for (const n of allNums) { const entry = sessions.get(n); bots[n] = { state: entry ? entry.state : 'offline', connected: !!entry && entry.state === 'online' && !!entry.sock?.user?.id, updatedAt: new Date().toISOString() }; } return send(200, { success: true, total: allNums.length, count: allNums.length, numbers: allNums, bots, sessions: allNums.length }); }
    if (isStatus) { let nums = (requestUrl.searchParams.get('numbers') || '').split(',').map(s => s.replace(/\D/g,'')).filter(Boolean); if (!nums.length) nums = getAllEngineNumbers(); const bots = {}; for (const n of nums) { const entry = sessions.get(n); bots[n] = { state: entry ? entry.state : 'offline', connected: entry ? entry.state === 'online' : false, updatedAt: new Date().toISOString() }; } return send(200, { success: true, bots }); }
    if (isSessionDelete) { const num = pathname.split('/').pop().replace(/\D/g,''); const entry = sessions.get(num); if (entry) { try { await entry.sock?.logout?.(); } catch {} try { await entry.sock?.end?.(); } catch {} sessions.delete(num); } try { rmSync(path.join(__dirname, 'sessions', num), { recursive: true, force: true }); } catch {} if (num === activeBotNumber) { activeBotState = 'offline'; activeBotNumber = ""; } const allNums = getAllEngineNumbers(); return send(200, { success: true, deleted: true, total: allNums.length, count: allNums.length, numbers: allNums }); }
    if (isPairPost || isPairGet) {
        let number = ''; let requestId = '';
        if (isPairPost) { const body = await readBody(); number = String(body.phoneNumber || body.number || '').replace(/\D/g, ''); requestId = String(body.requestId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80); } else { number = (requestUrl.searchParams.get('number') || requestUrl.searchParams.get('phoneNumber') || '').replace(/\D/g, ''); }
        number = String(number || '').replace(/^\+/, ''); if (number.startsWith('0')) number = '254' + number.slice(1); if (number.startsWith('2540')) number = '254' + number.slice(4);
        if (!number || number.length < 8 || number.length > 15) return send(400, { success: false, error: 'Enter a valid international WhatsApp number with country code.' });
        const ip = req.socket.remoteAddress || 'unknown'; const now = Date.now();
        const recent = (pairAttempts.get(ip) || []).filter(t => now - t < 10*60*1000);
        if (recent.length >= 5) return send(429, { success: false, error: 'Too many pairing attempts. Please wait 10 minutes and try again.' });
        const entryBefore = sessions.get(number);
        if (entryBefore && entryBefore.state === 'online') return send(409, { success: false, code: 'ALREADY_CONNECTED', state: 'online', error: 'Already connected' });
        if (isNumberAlreadyRegistered(number)) {
            const savedEntry = sessions.get(number);
            if (!savedEntry || savedEntry.state !== 'online') { if (!savedEntry || !savedEntry.sock) { startXeonBotInc(number).catch(() => scheduleSessionReconnect(number)); } else if (savedEntry.state === 'offline') { scheduleSessionReconnect(number); } return send(409, { success: false, code: 'ALREADY_CONNECTED', state: 'reconnecting', error: 'This number already has a saved session. Restoring it; a new code is not needed.' }); }
            return send(409, { success: false, code: 'ALREADY_CONNECTED', state: 'online', error: 'Already connected' });
        }
        const issuedAt = pairIssuedAt.get(number) || 0;
        if (entryBefore && issuedAt && now - issuedAt < 60 * 1000) return send(409, { success: false, code: 'PAIR_CODE_ACTIVE', state: 'pairing', expiresInMs: Math.max(0, 60 * 1000 - (now - issuedAt)), error: 'A pairing code was just issued. Use that code first, or wait for it to expire.' });
        if (pairLocks.has(number)) return send(429, { success: false, error: 'A pairing request is already running. Please wait.' });
        pairLocks.add(number);
        let sock = null;
        try {
            // ✅ FIX: Only clear if code is OLD (older than 60s) - discardIncompletePairing now checks this
            if (entryBefore || existsSync(path.join(__dirname, 'sessions', number))) { await discardIncompletePairing(number); }
            sock = await startXeonBotInc(number);
            if (!sock) return send(503, { success: false, error: 'WhatsApp could not start a pairing session. Please try again.' });
            const entry = sessions.get(number);
            if (entry?.state === 'offline' || sock.__pairCodePending) return send(503, { success: false, error: 'WhatsApp is reconnecting. Wait a few seconds and request a fresh code.' });
            sock.__pairCodePending = true;
            const ready = await waitForPairingSocket(number, sock, 30000);
            if (ready === 'connected' || isNumberAlreadyRegistered(number)) return send(409, { success: false, code: 'ALREADY_CONNECTED', error: 'This number has already completed linking.' });
            if (!ready) { await discardIncompletePairing(number); return send(503, { success: false, error: 'WhatsApp connection did not open in time. Wait 10 seconds and request a fresh code.' }); }
            let rawCode = '';
            try { rawCode = await sock.requestPairingCode(number); } catch (error) { console.error('[pair-api] WhatsApp rejected pairing for', number, error?.message || error); await discardIncompletePairing(number); return send(503, { success: false, error: 'WhatsApp could not issue a pairing code. Wait a few seconds and request a new one.' }); }
            const clean = String(rawCode || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
            console.log('[pair-api] WhatsApp issued code for', number, 'requestId=' + (requestId || 'legacy'), '=>', clean);
            if (!/^[0-9A-HJKMNP-TV-Z]{8}$/.test(clean)) { console.error('[pair-api] Unusable code', rawCode, clean); await discardIncompletePairing(number); return send(502, { success: false, error: 'WhatsApp did not return a valid 8-character code. Please request a new one.' }); }
            const code = clean.slice(0, 4) + '-' + clean.slice(4);
            pairIssuedAt.set(number, Date.now()); recent.push(now); pairAttempts.set(ip, recent);
            // ✅ FIX 4: Return WhatsApp notification steps so frontend can show user what to do
            return send(200, {
                success: true, pairingCode: code, code, displayCode: code, requestId: requestId || null, state: 'pairing', expiresInMs: 60000,
                instructions: "Open WhatsApp > Linked Devices > Link a Device > Link with phone number instead > Enter this code",
                steps: ["Open WhatsApp on your phone", "Tap 3 dots > Linked Devices", "Tap Link a Device", "Tap 'Link with phone number instead'", "Enter code: " + code]
            });
        } catch (error) { console.error('[pair-api] Pairing failed for', number, error?.message || error); await discardIncompletePairing(number); return send(503, { success: false, error: 'WhatsApp is still preparing your session. Wait a few seconds and try again.' }); }
        finally { if (sock) sock.__pairCodePending = false; pairLocks.delete(number); }
    }
})
const API_PORT = Number(process.env.PORT || process.env.PAIR_API_PORT || 8000)
pairingApi.listen(API_PORT, '0.0.0.0', () => { console.log(`Kingmd V4 pairing engine API listening on port ${API_PORT}`) })
try {
    const base = path.join(__dirname, 'sessions');
    if (existsSync(base)) { const folders = fs.readdirSync(base).filter(f => /^\d{8,15}$/.test(f)); for (const num of folders) { if (!isNumberAlreadyRegistered(num)) { console.log(`[KING MD V4] Skipping ${num}: no valid registered creds.json yet`); continue; } console.log(`[KING MD V4] Restoring saved WhatsApp session for ${num}`); startXeonBotInc(num).catch(e => { console.error('Restore failed for', num, e.message); scheduleSessionReconnect(num); }); } }
    else if (existsSync(path.join(__dirname, 'session'))) { console.log('[KING MD V4] Found old single ./session, starting it'); startXeonBotInc('').catch(e => console.error(e.message)); }
} catch (e) { console.error('Restore sessions error:', e.message); }
process.on('uncaughtException', (err) => { console.error('Uncaught Exception:', err) })
process.on('unhandledRejection', (err) => { console.error('Unhandled Rejection:', err) })
