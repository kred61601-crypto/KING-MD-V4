const fs = require('fs');
const path = require('path');
const axios = require('axios');
const settings = require('../settings');
let bridge = {};
try { bridge = require('../bridge.config'); } catch (_) {}

function getBotNumber(sock) {
  return String(sock.user?.id || '').split(':')[0].split('@')[0].replace(/\D/g, '');
}

function getSenderNumber(message, chatId) {
  const raw = message.key?.participant || message.key?.remoteJid || chatId || '';
  return String(raw).split(':')[0].split('@')[0].replace(/\D/g, '');
}

function getOwnerNumbers() {
  const list = [];
  const add = (v) => {
    if (!v) return;
    String(v).split(',').forEach(n => {
      const clean = String(n).replace(/\D/g, '');
      if (clean) list.push(clean);
    });
  };
  add(settings.ownerNumber);
  add(settings.owner);
  add(settings.owners);
  add(process.env.OWNER_NUMBER);
  add(process.env.OWNER);
  return [...new Set(list)];
}

async function passwordCommand(sock, chatId, message) {
  const reply = (text) => sock.sendMessage(chatId, { text }, { quoted: message });

  // 1. REACT WHEN YOU TYPE - bot saw your DM
  try {
    await sock.sendMessage(chatId, {
      react: { text: '👀', key: message.key }
    });
  } catch (_) {}

  if (String(chatId || '').endsWith('@g.us')) {
    await sock.sendMessage(chatId, { react: { text: '❌', key: message.key } }).catch(() => {});
    return reply('🔐 For security, request your password in a private chat with your own bot.');
  }

  const botNumber = getBotNumber(sock);
  const senderNumber = getSenderNumber(message, chatId);
  const ownerNumbers = getOwnerNumbers();

  const isOwner = ownerNumbers.length === 0 ? true : ownerNumbers.includes(senderNumber);
  const isSelfChat = senderNumber === botNumber;

  if (!isOwner && !isSelfChat) {
    await sock.sendMessage(chatId, { react: { text: '❌', key: message.key } }).catch(() => {});
    return reply('❌ Password recovery is only available in the bot number\'s own private chat.');
  }

  try {
    const file = path.join(process.cwd(), 'data', 'manage-passwords.json');
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) {}
    let password = String(saved[botNumber] || '').replace(/\s/g, '').trim().toUpperCase();

    const panelUrl = String(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL ||
      settings.panelUrl || 'https://kingmdv4.onrender.com').replace(/\/+$/, '');
    if (/^[A-HJKMNP-Z2-9]{8}$/.test(password)) {
      try {
        const response = await axios.post(panelUrl + '/api/bot/set-password-from-bot', {
          key: bridge.PAIR_BRIDGE_KEY || process.env.PAIR_BRIDGE_KEY || 'xuAR_z5HdEeQWdwgItBQMa8FNMVNMpHJ_S0OUZeG2rnhO5ckpsuxf3pdCyo51G5t',
          number: botNumber, password
        }, { timeout: 12000, headers: { 'Content-Type': 'application/json' } });
        if (response.data?.success && response.data.password) password = String(response.data.password).replace(/\s/g, '').toUpperCase();
      } catch (syncError) {
        console.error('[password] Website password sync failed:', syncError.message || syncError);
      }
    }
    if (!/^[A-HJKMNP-Z2-9]{8}$/.test(password)) {
      await sock.sendMessage(chatId, { react: { text: '❌', key: message.key } }).catch(() => {});
      return reply('⚠️ Your Manage-Bot password is not saved yet. Wait for the first connection setup to finish.');
    }
    saved[botNumber] = password;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(saved, null, 2), { mode: 0o600 });

    // 2. REACT WHEN DONE - change 👀 to ✅
    await sock.sendMessage(chatId, { react: { text: '✅', key: message.key } }).catch(() => {});

    return reply(`📱 Your Bot Number: +${botNumber}\n🔐 Your Manage-Bot Password: ${password}\n\nCopy and paste it into the KING MD app. This is your saved password.`);
  } catch (error) {
    console.error('[password]', error.message || error);
    await sock.sendMessage(chatId, { react: { text: '❌', key: message.key } }).catch(() => {});
    return reply('❌ Could not read your saved password. Please try again later.');
  }
}
module.exports = passwordCommand;
