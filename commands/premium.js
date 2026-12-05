const fs = require('fs');
const path = require('path');

function normalizeNumber(jid) {
  return String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '');
}

module.exports = async function premiumCommand(sock, chatId, message, senderId) {
  const senderNumber = normalizeNumber(senderId || message?.key?.participant || chatId);
  if (!senderNumber) {
    return sock.sendMessage(chatId, { text: '❌ I could not identify your WhatsApp number.' }, { quoted: message });
  }

  let premiumNumbers = [];
  try {
    const file = path.join(__dirname, '..', 'data', 'premium.json');
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(parsed)) premiumNumbers = parsed.map(normalizeNumber);
    else if (parsed && typeof parsed === 'object') {
      premiumNumbers = Object.entries(parsed)
        .filter(([, value]) => value === true || (value && value.active !== false))
        .map(([number]) => normalizeNumber(number));
    }
  } catch (error) {
    console.error('[premium command] Could not read data/premium.json:', error.message || error);
    return sock.sendMessage(chatId, { text: '⚠️ Premium status is temporarily unavailable. Please try again later.' }, { quoted: message });
  }

  const isPremium = premiumNumbers.includes(senderNumber);
  const text = isPremium
    ? `👑 *KING MD V4 PREMIUM*\n\n📱 Number: +${senderNumber}\n✅ Status: PREMIUM ACTIVE\n\nYour number is registered as Premium in the bot premium list.`
    : `👑 *KING MD V4 PREMIUM*\n\n📱 Number: +${senderNumber}\n\nYour number is not currently listed as Premium. If you have purchased Premium for the app, ask the app administrator to link your number.`;
  return sock.sendMessage(chatId, { text: text }, { quoted: message });
};
