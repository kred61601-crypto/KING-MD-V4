const fs = require('fs');
const path = require('path');
const axios = require('axios');
const settings = require('../settings');
let bridge = {};
try { bridge = require('../bridge.config'); } catch (_) {}

function getBotNumber(sock) {
  return String(sock.user?.id || '').split(':')[0].split('@')[0].replace(/\D/g, '');
}
async function passwordCommand(sock, chatId, message) {
  const reply = (text) => sock.sendMessage(chatId, { text }, { quoted: message });
  if (String(chatId || '').endsWith('@g.us')) return reply('🔐 For security, request your password in a private chat with your own bot.');
  const botNumber = getBotNumber(sock);
  const chatNumber = String(chatId || '').split('@')[0].replace(/\D/g, '');
  if (!botNumber || chatNumber !== botNumber) return reply('❌ Password recovery is only available in the bot number\'s own private chat.');
  try {
    const file = path.join(process.cwd(), 'data', 'manage-passwords.json');
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) {}
    let password = String(saved[botNumber] || '').replace(/\s/g, '').trim().toUpperCase();

    // Ask the website for its canonical password. This is the same value shown
    // in the app notification, preventing a stale local password from being sent.
    const panelUrl = String(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL ||
      settings.panelUrl || 'https://kingmdv4.onrender.com').replace(/\/+$/, '');
    if (/^[A-HJKMNP-Z2-9]{8}$/.test(password)) {
      try {
        const response = await axios.post(panelUrl + '/api/bot/set-password-from-bot', {
          key: bridge.PAIR_BRIDGE_KEY || process.env.PAIR_BRIDGE_KEY || '',
          number: botNumber, password
        }, { timeout: 12000, headers: { 'Content-Type': 'application/json' } });
        if (response.data?.success && response.data.password) password = String(response.data.password).replace(/\s/g, '').toUpperCase();
      } catch (syncError) {
        console.error('[password] Website password sync failed:', syncError.message || syncError);
      }
    }
    if (!/^[A-HJKMNP-Z2-9]{8}$/.test(password)) {
      return reply('⚠️ Your Manage-Bot password is not saved yet. Wait for the first connection setup to finish.');
    }
    saved[botNumber] = password;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(saved, null, 2), { mode: 0o600 });
    return reply(`📱 Your Bot Number: +${botNumber}\n🔐 Your Manage-Bot Password: ${password}\n\nCopy and paste it into the KING MD app. This is your saved password.`);
  } catch (error) {
    console.error('[password]', error.message || error);
    return reply('❌ Could not read your saved password. Please try again later.');
  }
}
module.exports = passwordCommand;
