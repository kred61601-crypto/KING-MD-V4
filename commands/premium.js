const fs = require('fs');
const path = require('path');
const axios = require('axios');
const settings = require('../settings');
let bridge = {};
try { bridge = require('../bridge.config'); } catch (_) {}

function normalizeNumber(value) {
  return String(value || '').split('@')[0].split(':')[0].replace(/\D/g, '');
}

module.exports = async function premiumCommand(sock, chatId, message, senderId) {
  // Premium is attached to the deployed bot account, not the sender/remote JID.
  const botNumber = normalizeNumber(sock?.user?.id) || normalizeNumber(senderId);
  if (!botNumber) {
    return sock.sendMessage(chatId, { text: '❌ I could not identify this connected bot number.' }, { quoted: message });
  }

  let isPremium = false;
  let until = null;
  const panelUrl = String(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL ||
    settings.panelUrl || 'https://kingmdv4.onrender.com').replace(/\/+$/, '');
  try {
    const response = await axios.get(panelUrl + '/api/bot/premium-status', {
      params: { number: botNumber },
      headers: { 'x-pair-bridge-key': bridge.PAIR_BRIDGE_KEY || process.env.PAIR_BRIDGE_KEY || 'xuAR_z5HdEeQWdwgItBQMa8FNMVNMpHJ_S0OUZeG2rnhO5ckpsuxf3pdCyo51G5t' },
      timeout: 12000
    });
    if (!response.data?.success) throw new Error(response.data?.error || 'Premium lookup failed');
    isPremium = response.data.premium === true;
    until = response.data.until || null;
  } catch (error) {
    console.error('[premium command] Website Premium lookup failed:', error.message || error);
    // Retain compatibility with older standalone deployments if the website is offline.
    try {
      const file = path.join(__dirname, '..', 'data', 'premium.json');
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Array.isArray(parsed)) isPremium = parsed.map(normalizeNumber).includes(botNumber);
      else if (parsed && typeof parsed === 'object') {
        isPremium = Object.entries(parsed).some(([number, value]) =>
          normalizeNumber(number) === botNumber && (value === true || (value && value.active !== false)));
      }
    } catch (readError) {
      console.error('[premium command] Local fallback failed:', readError.message || readError);
    }
  }

  const text = isPremium
    ? `👑 *KING MD V4 PREMIUM*\\n\\n📱 Number: +${botNumber}\\n✅ Status: PREMIUM ACTIVE${until ? `\\n📅 Valid until: ${new Date(until).toLocaleDateString()}` : ''}\\n\\nYour bot number is registered as Premium.`
    : `👑 *KING MD V4 PREMIUM*\\n\\n📱 Number: +${botNumber}\\n\\nYour bot number is not currently listed as Premium. If you purchased Premium in the app, ask the app administrator to link this exact number.`;
  return sock.sendMessage(chatId, { text }, { quoted: message });
};
