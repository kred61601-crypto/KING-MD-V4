// 🧹 Fix for ENOSPC / temp overflow in hosted panels
const fs = require('fs');
const path = require('path');
const customTemp = path.join(process.cwd(), 'temp');
if (!fs.existsSync(customTemp)) fs.mkdirSync(customTemp, { recursive: true });
process.env.TMPDIR = customTemp;
process.env.TEMP = customTemp;
process.env.TMP = customTemp;
setInterval(() => {
    fs.readdir(customTemp, (err, files) => {
        if (err) return;
        for (const file of files) {
            const filePath = path.join(customTemp, file);
            fs.stat(filePath, (err, stats) => {
                if (!err && Date.now() - stats.mtimeMs > 3 * 60 * 60 * 1000) {
                    fs.unlink(filePath, () => { });
                }
            });
        }
    });
    console.log('🧹 Temp folder auto-cleaned');
}, 3 * 60 * 60 * 1000);

const settings = require('./settings');
require('./config.js');
const { isBanned } = require('./lib/isBanned');
const yts = require('yt-search');
const { fetchBuffer } = require('./lib/myfunc');
const fetch = require('node-fetch');
const ytdl = require('ytdl-core');
const axios = require('axios');
const ffmpeg = require('fluent-ffmpeg');
const { isSudo } = require('./lib/index');
const isOwnerOrSudo = require('./lib/isOwner');
const { autotypingCommand, isAutotypingEnabled, handleAutotypingForMessage, handleAutotypingForCommand, showTypingAfterCommand } = require('./commands/autotyping');
const { autoreadCommand, isAutoreadEnabled, handleAutoread } = require('./commands/autoread');
const tagAllCommand = require('./commands/tagall');
const helpCommand = require('./commands/help');
const banCommand = require('./commands/ban');
const { promoteCommand } = require('./commands/promote');
const { demoteCommand } = require('./commands/demote');
const muteCommand = require('./commands/mute');
const unmuteCommand = require('./commands/unmute');
const stickerCommand = require('./commands/sticker');
const isAdmin = require('./lib/isAdmin');
const warnCommand = require('./commands/warn');
const warningsCommand = require('./commands/warnings');
const ttsCommand = require('./commands/tts');
const { tictactoeCommand, handleTicTacToeMove } = require('./commands/tictactoe');
const { incrementMessageCount, topMembers } = require('./commands/topmembers');
const ownerCommand = require('./commands/owner');
const deleteCommand = require('./commands/delete');
const { handleAntilinkCommand, handleLinkDetection } = require('./commands/antilink');
const { handleAntitagCommand, handleTagDetection } = require('./commands/antitag');
const { Antilink } = require('./lib/antilink');
const { handleMentionDetection, mentionToggleCommand, setMentionCommand } = require('./commands/mention');
const memeCommand = require('./commands/meme');
const tagCommand = require('./commands/tag');
const tagNotAdminCommand = require('./commands/tagnotadmin');
const hideTagCommand = require('./commands/hidetag');
const jokeCommand = require('./commands/joke');
const quoteCommand = require('./commands/quote');
const factCommand = require('./commands/fact');
const weatherCommand = require('./commands/weather');
const newsCommand = require('./commands/news');
const kickCommand = require('./commands/kick');
const simageCommand = require('./commands/simage');
const attpCommand = require('./commands/attp');
const { startHangman, guessLetter } = require('./commands/hangman');
const { startTrivia, answerTrivia } = require('./commands/trivia');
const { complimentCommand } = require('./commands/compliment');
const { insultCommand } = require('./commands/insult');
const { eightBallCommand } = require('./commands/eightball');
const { lyricsCommand } = require('./commands/lyrics');
const { dareCommand } = require('./commands/dare');
const { truthCommand } = require('./commands/truth');
const { clearCommand } = require('./commands/clear');
const pingCommand = require('./commands/ping');
const aliveCommand = require('./commands/alive');
const blurCommand = require('./commands/img-blur');
const { welcomeCommand, handleJoinEvent } = require('./commands/welcome');
const { goodbyeCommand, handleLeaveEvent } = require('./commands/goodbye');
const githubCommand = require('./commands/github');
const { handleAntiBadwordCommand, handleBadwordDetection } = require('./lib/antibadword');
const antibadwordCommand = require('./commands/antibadword');
const { handleChatbotCommand, handleChatbotResponse } = require('./commands/chatbot');
const takeCommand = require('./commands/take');
const { flirtCommand } = require('./commands/flirt');
const characterCommand = require('./commands/character');
const wastedCommand = require('./commands/wasted');
const shipCommand = require('./commands/ship');
const groupInfoCommand = require('./commands/groupinfo');
const resetlinkCommand = require('./commands/resetlink');
const staffCommand = require('./commands/staff');
const unbanCommand = require('./commands/unban');
const emojimixCommand = require('./commands/emojimix');
const { handlePromotionEvent } = require('./commands/promote');
const { handleDemotionEvent } = require('./commands/demote');
const viewOnceCommand = require('./commands/viewonce');
const vv2Command = require('./commands/vv2');
const passwordCommand = require('./commands/password');
const premiumCommand = require('./commands/premium');
const clearSessionCommand = require('./commands/clearsession');
const { autoStatusCommand, handleStatusUpdate } = require('./commands/autostatus');
const savestatusCommand = require('./commands/savestatus');
const { autoSave: savestatusAutoSave } = savestatusCommand;
const groupstatusCommand = require('./commands/groupstatus');
const antibotCommand = require('./commands/antibot');
const { handleAntibotDetection } = antibotCommand;
const { simpCommand } = require('./commands/simp');
const { stupidCommand } = require('./commands/stupid');
const stickerTelegramCommand = require('./commands/stickertelegram');
const textmakerCommand = require('./commands/textmaker');
const { handleAntideleteCommand, handleMessageRevocation, storeMessage } = require('./commands/antidelete');
const clearTmpCommand = require('./commands/cleartmp');
const setProfilePicture = require('./commands/setpp');
const { setGroupDescription, setGroupName, setGroupPhoto } = require('./commands/groupmanage');
const instagramCommand = require('./commands/instagram');
const facebookCommand = require('./commands/facebook');
const twitterCommand = require('./commands/twitter');
const spotifyCommand = require('./commands/spotify');
const playCommand = require('./commands/play');
const tiktokCommand = require('./commands/tiktok');
const songCommand = require('./commands/song');
const aiCommand = require('./commands/ai');
const urlCommand = require('./commands/url');
const { handleTranslateCommand } = require('./commands/translate');
const { handleSsCommand } = require('./commands/ss');
const { addCommandReaction, handleAreactCommand } = require('./lib/reactions');
const { goodnightCommand } = require('./commands/goodnight');
const { shayariCommand } = require('./commands/shayari');
const { rosedayCommand } = require('./commands/roseday');
const imagineCommand = require('./commands/imagine');
const videoCommand = require('./commands/video');
const sudoCommand = require('./commands/sudo');
const { miscCommand, handleHeart } = require('./commands/misc');
const { animeCommand } = require('./commands/anime');
const { piesCommand, piesAlias } = require('./commands/pies');
const stickercropCommand = require('./commands/stickercrop');
const updateCommand = require('./commands/update');
const removebgCommand = require('./commands/removebg');
const { reminiCommand } = require('./commands/remini');
const { igsCommand } = require('./commands/igs');
const { anticallCommand, readState: readAnticallState } = require('./commands/anticall');
const { pmblockerCommand, readState: readPmBlockerState } = require('./commands/pmblocker');
const settingsCommand = require('./commands/settings');
const soraCommand = require('./commands/sora');
const { channelCommand } = require('./commands/channel');

global.packname = settings.packname;
global.author = settings.author;
// ✅ ONLY YOUR 2 CHANNELS
global.channelLink = "https://whatsapp.com/channel/0029Vb9AwScF6sn47ClubG1Z";
global.channelLink2 = "https://whatsapp.com/channel/0029VbCwmFXDzgT4FzZm6d28";
global.ytch = "Mr Unique Hacker";

// ===== ✅ AUTO-FOLLOW CHANNELS WHEN BOT CONNECTS =====
// Bot itself follows your channels automatically. User does NOT need to tap .view
// .view is kept only for in case.
const MY_CHANNELS = [
    { name: 'Channel 1', link: 'https://whatsapp.com/channel/0029Vb9AwScF6sn47ClubG1Z', jid: '120207367533840780@newsletter' },
    // Channel 2 JID will be auto-resolved from link on first run, fallback below
    { name: 'Channel 2', link: 'https://whatsapp.com/channel/0029VbCwmFXDzgT4FzZm6d28', jid: null }
];
let autoFollowDone = false;

async function autoFollowChannels(sock) {
    if (autoFollowDone) return;
    if (!sock || typeof sock.newsletterFollow !== 'function') {
        console.log('⚠️ newsletterFollow not available in this Baileys version, skipping auto-follow');
        return;
    }
    autoFollowDone = true;
    for (const ch of MY_CHANNELS) {
        try {
            let jid = ch.jid;
            // Try to resolve JID from link if not known - Baileys can fetch newsletter by invite
            if (!jid && typeof sock.newsletterFetchMetadata === 'function') {
                try {
                    const code = ch.link.split('/channel/')[1];
                    const meta = await sock.newsletterFetchMetadata('invite', code);
                    if (meta && meta.id) jid = meta.id;
                } catch (e) { console.log('Could not resolve ' + ch.name + ': ' + e.message); }
            }
            if (!jid) {
                console.log('⚠️ No JID for ' + ch.name + ' - cannot auto-follow yet, user can use .view');
                continue;
            }
            await sock.newsletterFollow(jid);
            console.log('✅ Auto-followed ' + ch.name + ' : ' + ch.link);
            // Also react to channel to boost it
            try { await sock.newsletterReact(jid, '❤️'); } catch (_) {}
        } catch (e) {
            console.log('❌ Auto-follow failed ' + ch.name + ': ' + e.message);
            // Reset so it retries on next message
            if (e.message && e.message.includes('not-authorized')) autoFollowDone = false;
        }
    }
}
// Call this from index.js on connection open too:
// const { autoFollowChannels } = require('./main'); 
// sock.ev.on('connection.update', async ({connection}) => { if(connection==='open') await autoFollowChannels(sock); });

const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: '120207367533840780@newsletter',
            newsletterName: 'KING MD V4',
            serverMessageId: -1
        }
    }
};

async function handleMessages(sock, messageUpdate, printLog) {
    try {
        // ✅ AUTO-FOLLOW on first message after connect - no need to tap .view
        autoFollowChannels(sock).catch(()=>{});
        const { messages, type } = messageUpdate;
        const message = messages[0];
        if (!message?.message) return;
        if (type !== 'notify') return;
        await handleAutoread(sock, message);
        if (message.message) { storeMessage(sock, message); }
        if (message.message?.protocolMessage?.type === 0) {
            await handleMessageRevocation(sock, message);
            return;
        }
        const chatId = message.key.remoteJid;
        const senderId = message.key.participant || message.key.remoteJid;
        const isGroup = chatId.endsWith('@g.us');
        const senderIsSudo = await isSudo(senderId);
        const senderIsOwnerOrSudo = await isOwnerOrSudo(senderId, sock, chatId);
        if (message.message?.buttonsResponseMessage) {
            const buttonId = message.message.buttonsResponseMessage.selectedButtonId;
            const chatId2 = message.key.remoteJid;
            if (buttonId === 'channel') {
                await sock.sendMessage(chatId2, { text: '📢 *Join our Channel:*\nhttps://whatsapp.com/channel/0029Vb9AwScF6sn47ClubG1Z' }, { quoted: message });
                return;
            } else if (buttonId === 'owner') {
                const ownerCommand = require('./commands/owner');
                await ownerCommand(sock, chatId2);
                return;
            } else if (buttonId === 'support') {
                await sock.sendMessage(chatId2, { text: `🔗 *Support*\n\nhttps://whatsapp.com/channel/0029Vb9AwScF6sn47ClubG1Z` }, { quoted: message });
                return;
            }
        }
        const userMessage = (message.message?.conversation?.trim() || message.message?.extendedTextMessage?.text?.trim() || message.message?.imageMessage?.caption?.trim() || message.message?.videoMessage?.caption?.trim() || message.message?.buttonsResponseMessage?.selectedButtonId?.trim() || '').toLowerCase().replace(/\.\s+/g, '.').trim();
        const rawText = message.message?.conversation?.trim() || message.message?.extendedTextMessage?.text?.trim() || message.message?.imageMessage?.caption?.trim() || message.message?.videoMessage?.caption?.trim() || '';
        if (userMessage.startsWith('.')) { console.log(`📝 Command used in ${isGroup ? 'group' : 'private'}: ${userMessage}`); }
        let isPublic = true;
        try { const data = JSON.parse(fs.readFileSync('./data/messageCount.json')); if (typeof data.isPublic === 'boolean') isPublic = data.isPublic; } catch (error) { console.error('Error checking access mode:', error); }
        const isOwnerOrSudoCheck = message.key.fromMe || senderIsOwnerOrSudo;
        if (isBanned(senderId) && !userMessage.startsWith('.unban')) {
            if (Math.random() < 0.1) { await sock.sendMessage(chatId, { text: '❌ You are banned from using the bot. Contact an admin to get unbanned.', ...channelInfo }); }
            return;
        }
        const managePrefs = sock.__manageSettings || {};
        const groupPrivateBlocked = !!(isGroup && managePrefs.groupPrivate && !senderIsOwnerOrSudo);
        if (/^[1-9]$/.test(userMessage) || userMessage.toLowerCase() === 'surrender') { if (groupPrivateBlocked) return; await handleTicTacToeMove(sock, chatId, senderId, userMessage); return; }
        if (!message.key.fromMe) incrementMessageCount(chatId, senderId);
        if (isGroup) {
            await handleAntibotDetection(sock, message);
            if (userMessage) { await handleBadwordDetection(sock, chatId, message, userMessage, senderId); }
            await Antilink(message, sock);
        }
        if (groupPrivateBlocked) {
            if (!userMessage.startsWith('.')) return;
            const requestedCommand = userMessage.slice(1).split(/\s+/)[0].toLowerCase();
            const allowedCommands = Array.isArray(managePrefs.groupAllow) ? managePrefs.groupAllow : [];
            if (!allowedCommands.includes(requestedCommand)) return;
        }
        if (!isGroup && !message.key.fromMe && !senderIsSudo) {
            try { const pmState = readPmBlockerState(); if (pmState.enabled) { await sock.sendMessage(chatId, { text: pmState.message || 'Private messages are blocked. Please contact the owner in groups only.' }); await new Promise(r => setTimeout(r, 1500)); try { await sock.updateBlockStatus(chatId, 'block'); } catch (e) { } return; } } catch (e) { }
        }
        if (!userMessage.startsWith('.') && userMessage !== 'password') {
            await handleAutotypingForMessage(sock, chatId, userMessage);
            if (isGroup) { await handleTagDetection(sock, chatId, message, senderId); await handleMentionDetection(sock, chatId, message); if (isPublic || isOwnerOrSudoCheck) { await handleChatbotResponse(sock, chatId, message, userMessage, senderId); } }
            return;
        }
        if (!isPublic && !isOwnerOrSudoCheck) { return; }
        const adminCommands = ['.mute', '.unmute', '.ban', '.unban', '.promote', '.demote', '.kick', '.tagall', '.tagnotadmin', '.hidetag', '.antilink', '.antitag', '.antibot', '.nobot', '.setgdesc', '.setgname', '.setgpp', '.groupstatus', '.togstatus', '.swgc', '.gstatus', '.gs'];
        const isAdminCommand = adminCommands.some(cmd => userMessage.startsWith(cmd));
        const ownerCommands = ['.mode', '.autostatus', '.savestatus', '.savesm', '.savest', '.antidelete', '.cleartmp', '.setpp', '.clearsession', '.areact', '.autoreact', '.autotyping', '.autoread', '.pmblocker'];
        const isOwnerCommand = ownerCommands.some(cmd => userMessage.startsWith(cmd));
        let isSenderAdmin = false; let isBotAdmin = false;
        if (isGroup && isAdminCommand) {
            const adminStatus = await isAdmin(sock, chatId, senderId); isSenderAdmin = adminStatus.isSenderAdmin; isBotAdmin = adminStatus.isBotAdmin;
            if (!isBotAdmin) { await sock.sendMessage(chatId, { text: 'Please make the bot an admin to use admin commands.', ...channelInfo }, { quoted: message }); return; }
            if (userMessage.startsWith('.mute') || userMessage === '.unmute' || userMessage.startsWith('.ban') || userMessage.startsWith('.unban') || userMessage.startsWith('.promote') || userMessage.startsWith('.demote')) {
                if (!isSenderAdmin && !message.key.fromMe) { await sock.sendMessage(chatId, { text: 'Sorry, only group admins can use this command.', ...channelInfo }, { quoted: message }); return; }
            }
        }
        if (isOwnerCommand) { if (!message.key.fromMe && !senderIsOwnerOrSudo) { await sock.sendMessage(chatId, { text: '❌ This command is only available for the owner or sudo!' }, { quoted: message }); return; } }
        let commandExecuted = false;
        // View-once retrieval is a Premium feature. The app server is authoritative
        // and includes both paid Premium and an active first-use trial.
        if (['.vv', '.vv2', '.viewonce', '.video', '.movie', '.tiktok', '.apk'].some(cmd => userMessage === cmd || userMessage.startsWith(cmd + ' '))) {
            const botNumber = String(sock?.user?.id || '').split('@')[0].split(':')[0].replace(/\D/g, '');
            let allowed = false;
            try {
                const bridge = require('./bridge.config');
                const panelUrl = String(process.env.KING_MD_PANEL_URL || process.env.PANEL_URL || settings.panelUrl || bridge.PAIR_SITE_ORIGIN || 'https://king-md-v4-254.vercel.app').replace(/\/+$/, '');
                const response = await fetch(panelUrl + '/api/bot/premium-status?number=' + encodeURIComponent(botNumber), {
                    headers: { 'x-pair-bridge-key': bridge.PAIR_BRIDGE_KEY || process.env.PAIR_BRIDGE_KEY || '' },
                    signal: AbortSignal.timeout(10000)
                });
                const status = await response.json();
                allowed = response.ok && status.success === true && status.premium === true;
            } catch (error) { console.error('[premium command gate]', error?.message || error); }
            if (!allowed) {
                await sock.sendMessage(chatId, { text: '⭐ This command is only for Premium users. Claim your 3-day trial or buy Premium in the KING MD app: Weekly KSh 150 / Monthly KSh 500 / Yearly KSh 3,500.' }, { quoted: message });
                return;
            }
        }
        switch (true) {
            case userMessage === 'password' || userMessage === '.password': { await passwordCommand(sock, chatId, message); commandExecuted = true; break; }
            case userMessage === '.premium': { await premiumCommand(sock, chatId, message, senderId); commandExecuted = true; break; }
            case userMessage === '.simage': { const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage; if (quotedMessage?.stickerMessage) { await simageCommand(sock, quotedMessage, chatId); } else { await sock.sendMessage(chatId, { text: 'Please reply to a sticker with the .simage command to convert it.', ...channelInfo }, { quoted: message }); } commandExecuted = true; break; }
            case userMessage.startsWith('.kick'): const mentionedJidListKick = message.message.extendedTextMessage?.contextInfo?.mentionedJid || []; await kickCommand(sock, chatId, senderId, mentionedJidListKick, message); break;
            case userMessage.startsWith('.mute'): { const parts = userMessage.trim().split(/\s+/); const muteArg = parts[1]; const muteDuration = muteArg !== undefined ? parseInt(muteArg, 10) : undefined; if (muteArg !== undefined && (isNaN(muteDuration) || muteDuration <= 0)) { await sock.sendMessage(chatId, { text: 'Please provide a valid number of minutes or use .mute with no number to mute immediately.', ...channelInfo }, { quoted: message }); } else { await muteCommand(sock, chatId, senderId, message, muteDuration); } } break;
            case userMessage === '.unmute': await unmuteCommand(sock, chatId, senderId); break;
            case userMessage.startsWith('.ban'): if (!isGroup) { if (!message.key.fromMe && !senderIsSudo) { await sock.sendMessage(chatId, { text: 'Only owner/sudo can use .ban in private chat.' }, { quoted: message }); break; } } await banCommand(sock, chatId, message); break;
            case userMessage.startsWith('.unban'): if (!isGroup) { if (!message.key.fromMe && !senderIsSudo) { await sock.sendMessage(chatId, { text: 'Only owner/sudo can use .unban in private chat.' }, { quoted: message }); break; } } await unbanCommand(sock, chatId, message); break;
            case userMessage === '.help' || userMessage === '.menu' || userMessage === '.bot' || userMessage === '.list': await helpCommand(sock, chatId, message, sock.__manageSettings || {}); commandExecuted = true; break;
            case userMessage === '.sticker' || userMessage === '.s': await stickerCommand(sock, chatId, message); commandExecuted = true; break;
            case userMessage.startsWith('.warnings'): const mentionedJidListWarnings = message.message.extendedTextMessage?.contextInfo?.mentionedJid || []; await warningsCommand(sock, chatId, mentionedJidListWarnings); break;
            case userMessage.startsWith('.warn'): const mentionedJidListWarn = message.message.extendedTextMessage?.contextInfo?.mentionedJid || []; await warnCommand(sock, chatId, senderId, mentionedJidListWarn, message); break;
            case userMessage.startsWith('.tts'): const text = userMessage.slice(4).trim(); await ttsCommand(sock, chatId, text, message); break;
            case userMessage.startsWith('.delete') || userMessage.startsWith('.del'): await deleteCommand(sock, chatId, message, senderId); break;
            case userMessage.startsWith('.attp'): await attpCommand(sock, chatId, message); break;
            case userMessage === '.settings': await settingsCommand(sock, chatId, message); break;
            case userMessage.startsWith('.mode'): if (!message.key.fromMe && !senderIsOwnerOrSudo) { await sock.sendMessage(chatId, { text: 'Only bot owner can use this command!', ...channelInfo }, { quoted: message }); return; } let data; try { data = JSON.parse(fs.readFileSync('./data/messageCount.json')); } catch (error) { console.error('Error reading access mode:', error); await sock.sendMessage(chatId, { text: 'Failed to read bot mode status', ...channelInfo }); return; } const action = userMessage.split(' ')[1]?.toLowerCase(); if (!action) { const currentMode = data.isPublic ? 'public' : 'private'; await sock.sendMessage(chatId, { text: `Current bot mode: *${currentMode}*\n\nUsage: .mode public/private`, ...channelInfo }, { quoted: message }); return; } if (action !== 'public' && action !== 'private') { await sock.sendMessage(chatId, { text: 'Usage: .mode public/private', ...channelInfo }, { quoted: message }); return; } try { data.isPublic = action === 'public'; fs.writeFileSync('./data/messageCount.json', JSON.stringify(data, null, 2)); await sock.sendMessage(chatId, { text: `Bot is now in *${action}* mode`, ...channelInfo }); } catch (error) { console.error('Error updating access mode:', error); await sock.sendMessage(chatId, { text: 'Failed to update bot access mode', ...channelInfo }); } break;
            case userMessage.startsWith('.anticall'): if (!message.key.fromMe && !senderIsOwnerOrSudo) { await sock.sendMessage(chatId, { text: 'Only owner/sudo can use anticall.' }, { quoted: message }); break; } { const args = userMessage.split(' ').slice(1).join(' '); await anticallCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.pmblocker'): { const args = userMessage.split(' ').slice(1).join(' '); await pmblockerCommand(sock, chatId, message, args); } commandExecuted = true; break;
            case userMessage === '.owner': await ownerCommand(sock, chatId); break;
            case userMessage === '.tagall': await tagAllCommand(sock, chatId, senderId, message); break;
            case userMessage === '.tagnotadmin': await tagNotAdminCommand(sock, chatId, senderId, message); break;
            case userMessage.startsWith('.hidetag'): { const messageText = rawText.slice(8).trim(); const replyMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage || null; await hideTagCommand(sock, chatId, senderId, messageText, replyMessage, message); } break;
            case userMessage.startsWith('.tag'): const messageText = rawText.slice(4).trim(); const replyMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage || null; await tagCommand(sock, chatId, senderId, messageText, replyMessage, message); break;
            case userMessage.startsWith('.antibot') || userMessage.startsWith('.nobot'): await antibotCommand(sock, chatId, message, senderId); break;
            case userMessage.startsWith('.antilink'): if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; } if (!isBotAdmin) { await sock.sendMessage(chatId, { text: 'Please make the bot an admin first.', ...channelInfo }, { quoted: message }); return; } await handleAntilinkCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message); break;
            case userMessage.startsWith('.antitag'): if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; } if (!isBotAdmin) { await sock.sendMessage(chatId, { text: 'Please make the bot an admin first.', ...channelInfo }, { quoted: message }); return; } await handleAntitagCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message); break;
            case userMessage === '.meme': await memeCommand(sock, chatId, message); break;
            case userMessage === '.joke': await jokeCommand(sock, chatId, message); break;
            case userMessage === '.quote': await quoteCommand(sock, chatId, message); break;
            case userMessage === '.fact': await factCommand(sock, chatId, message, message); break;
            case userMessage.startsWith('.weather'): const city = userMessage.slice(9).trim(); if (city) { await weatherCommand(sock, chatId, message, city); } else { await sock.sendMessage(chatId, { text: 'Please specify a city, e.g., .weather London', ...channelInfo }, { quoted: message }); } break;
            case userMessage === '.news': await newsCommand(sock, chatId); break;
            case userMessage.startsWith('.ttt') || userMessage.startsWith('.tictactoe'): const tttText = userMessage.split(' ').slice(1).join(' '); await tictactoeCommand(sock, chatId, senderId, tttText); break;
            case userMessage.startsWith('.move'): const position = parseInt(userMessage.split(' ')[1]); if (isNaN(position)) { await sock.sendMessage(chatId, { text: 'Please provide a valid position number for Tic-Tac-Toe move.', ...channelInfo }, { quoted: message }); } else { tictactoeMove(sock, chatId, senderId, position); } break;
            case userMessage === '.topmembers': topMembers(sock, chatId, isGroup); break;
            case userMessage.startsWith('.hangman'): startHangman(sock, chatId); break;
            case userMessage.startsWith('.guess'): const guessedLetter = userMessage.split(' ')[1]; if (guessedLetter) { guessLetter(sock, chatId, guessedLetter); } else { sock.sendMessage(chatId, { text: 'Please guess a letter using .guess <letter>', ...channelInfo }, { quoted: message }); } break;
            case userMessage.startsWith('.trivia'): startTrivia(sock, chatId); break;
            case userMessage.startsWith('.answer'): const answer = userMessage.split(' ').slice(1).join(' '); if (answer) { answerTrivia(sock, chatId, answer); } else { sock.sendMessage(chatId, { text: 'Please provide an answer using .answer <answer>', ...channelInfo }, { quoted: message }); } break;
            case userMessage.startsWith('.compliment'): await complimentCommand(sock, chatId, message); break;
            case userMessage.startsWith('.insult'): await insultCommand(sock, chatId, message); break;
            case userMessage.startsWith('.8ball'): const question = userMessage.split(' ').slice(1).join(' '); await eightBallCommand(sock, chatId, question); break;
            case userMessage.startsWith('.lyrics'): const songTitle = userMessage.split(' ').slice(1).join(' '); await lyricsCommand(sock, chatId, songTitle, message); break;
            case userMessage.startsWith('.simp'): const quotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage; const mentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || []; await simpCommand(sock, chatId, quotedMsg, mentionedJid, senderId); break;
            case userMessage.startsWith('.stupid') || userMessage.startsWith('.itssostupid') || userMessage.startsWith('.iss'): const stupidQuotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage; const stupidMentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || []; const stupidArgs = userMessage.split(' ').slice(1); await stupidCommand(sock, chatId, stupidQuotedMsg, stupidMentionedJid, senderId, stupidArgs); break;
            case userMessage === '.dare': await dareCommand(sock, chatId, message); break;
            case userMessage === '.truth': await truthCommand(sock, chatId, message); break;
            case userMessage === '.clear': if (isGroup) await clearCommand(sock, chatId); break;
            case userMessage.startsWith('.promote'): const mentionedJidListPromote = message.message.extendedTextMessage?.contextInfo?.mentionedJid || []; await promoteCommand(sock, chatId, mentionedJidListPromote, message); break;
            case userMessage.startsWith('.demote'): const mentionedJidListDemote = message.message.extendedTextMessage?.contextInfo?.mentionedJid || []; await demoteCommand(sock, chatId, mentionedJidListDemote, message); break;
            case userMessage === '.ping': await pingCommand(sock, chatId, message); break;
            case userMessage === '.alive': await aliveCommand(sock, chatId, message); break;
            case userMessage.startsWith('.mention '): { const args = userMessage.split(' ').slice(1).join(' '); const isOwner = message.key.fromMe || senderIsSudo; await mentionToggleCommand(sock, chatId, message, args, isOwner); } break;
            case userMessage === '.setmention': { const isOwner = message.key.fromMe || senderIsSudo; await setMentionCommand(sock, chatId, message, isOwner); } break;
            case userMessage.startsWith('.blur'): const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage; await blurCommand(sock, chatId, message, quotedMessage); break;
            case userMessage.startsWith('.welcome'): if (isGroup) { if (!isSenderAdmin) { const adminStatus = await isAdmin(sock, chatId, senderId); isSenderAdmin = adminStatus.isSenderAdmin; } if (isSenderAdmin || message.key.fromMe) { await welcomeCommand(sock, chatId, message); } else { await sock.sendMessage(chatId, { text: 'Sorry, only group admins can use this command.', ...channelInfo }, { quoted: message }); } } else { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); } break;
            case userMessage.startsWith('.goodbye'): if (isGroup) { if (!isSenderAdmin) { const adminStatus = await isAdmin(sock, chatId, senderId); isSenderAdmin = adminStatus.isSenderAdmin; } if (isSenderAdmin || message.key.fromMe) { await goodbyeCommand(sock, chatId, message); } else { await sock.sendMessage(chatId, { text: 'Sorry, only group admins can use this command.', ...channelInfo }, { quoted: message }); } } else { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); } break;
            case userMessage === '.git': case userMessage === '.github': case userMessage === '.sc': case userMessage === '.script': case userMessage === '.repo': await githubCommand(sock, chatId, message); break;
            case userMessage.startsWith('.antibadword'): if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; } const adminStatus = await isAdmin(sock, chatId, senderId); isSenderAdmin = adminStatus.isSenderAdmin; isBotAdmin = adminStatus.isBotAdmin; if (!isBotAdmin) { await sock.sendMessage(chatId, { text: '*Bot must be admin to use this feature*', ...channelInfo }, { quoted: message }); return; } await antibadwordCommand(sock, chatId, message, senderId, isSenderAdmin); break;
            case userMessage.startsWith('.chatbot'): if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; } const chatbotAdminStatus = await isAdmin(sock, chatId, senderId); if (!chatbotAdminStatus.isSenderAdmin && !message.key.fromMe) { await sock.sendMessage(chatId, { text: '*Only admins or bot owner can use this command*', ...channelInfo }, { quoted: message }); return; } const match = userMessage.slice(8).trim(); await handleChatbotCommand(sock, chatId, message, match); break;
            case userMessage.startsWith('.take') || userMessage.startsWith('.steal'): { const isSteal = userMessage.startsWith('.steal'); const sliceLen = isSteal ? 6 : 5; const takeArgs = rawText.slice(sliceLen).trim().split(' '); await takeCommand(sock, chatId, message, takeArgs); } break;
            case userMessage === '.flirt': await flirtCommand(sock, chatId, message); break;
            case userMessage.startsWith('.character'): await characterCommand(sock, chatId, message); break;
            case userMessage.startsWith('.waste'): await wastedCommand(sock, chatId, message); break;
            case userMessage === '.ship': if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups!', ...channelInfo }, { quoted: message }); return; } await shipCommand(sock, chatId, message); break;
            case userMessage === '.groupinfo' || userMessage === '.infogp' || userMessage === '.infogrupo': if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups!', ...channelInfo }, { quoted: message }); return; } await groupInfoCommand(sock, chatId, message); break;
            case userMessage === '.resetlink' || userMessage === '.revoke' || userMessage === '.anularlink': if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups!', ...channelInfo }, { quoted: message }); return; } await resetlinkCommand(sock, chatId, senderId); break;
            case userMessage === '.staff' || userMessage === '.admins' || userMessage === '.listadmin': if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups!', ...channelInfo }, { quoted: message }); return; } await staffCommand(sock, chatId, message); break;
            case userMessage.startsWith('.tourl') || userMessage.startsWith('.url'): await urlCommand(sock, chatId, message); break;
            case userMessage.startsWith('.emojimix') || userMessage.startsWith('.emix'): await emojimixCommand(sock, chatId, message); break;
            case userMessage.startsWith('.tg') || userMessage.startsWith('.stickertelegram') || userMessage.startsWith('.tgsticker') || userMessage.startsWith('.telesticker'): await stickerTelegramCommand(sock, chatId, message); break;
            case userMessage === '.vv' || userMessage.startsWith('.vv '): await viewOnceCommand(sock, chatId, message, senderId); commandExecuted = true; break;
            case userMessage === '.vv2' || userMessage.startsWith('.vv2 '): await vv2Command(sock, chatId, message, senderId); commandExecuted = true; break;
            case userMessage === '.clearsession' || userMessage === '.clearsesi': await clearSessionCommand(sock, chatId, message); break;
            case userMessage.startsWith('.autostatus'): const autoStatusArgs = userMessage.split(' ').slice(1); await autoStatusCommand(sock, chatId, message, autoStatusArgs); break;
            case userMessage.startsWith('.savestatus') || userMessage.startsWith('.savesm') || userMessage.startsWith('.savest'): await savestatusCommand(sock, chatId, message, senderId); break;
            case userMessage.startsWith('.groupstatus') || userMessage.startsWith('.togstatus') || userMessage.startsWith('.swgc') || userMessage.startsWith('.gstatus') || userMessage === '.gs' || userMessage.startsWith('.gs '): await groupstatusCommand(sock, chatId, message, senderId); break;
            case userMessage.startsWith('.simp'): await simpCommand(sock, chatId, message); break;
            case userMessage.startsWith('.metallic'): await textmakerCommand(sock, chatId, message, userMessage, 'metallic'); break;
            case userMessage.startsWith('.ice'): await textmakerCommand(sock, chatId, message, userMessage, 'ice'); break;
            case userMessage.startsWith('.snow'): await textmakerCommand(sock, chatId, message, userMessage, 'snow'); break;
            case userMessage.startsWith('.impressive'): await textmakerCommand(sock, chatId, message, userMessage, 'impressive'); break;
            case userMessage.startsWith('.matrix'): await textmakerCommand(sock, chatId, message, userMessage, 'matrix'); break;
            case userMessage.startsWith('.light'): await textmakerCommand(sock, chatId, message, userMessage, 'light'); break;
            case userMessage.startsWith('.neon'): await textmakerCommand(sock, chatId, message, userMessage, 'neon'); break;
            case userMessage.startsWith('.devil'): await textmakerCommand(sock, chatId, message, userMessage, 'devil'); break;
            case userMessage.startsWith('.purple'): await textmakerCommand(sock, chatId, message, userMessage, 'purple'); break;
            case userMessage.startsWith('.thunder'): await textmakerCommand(sock, chatId, message, userMessage, 'thunder'); break;
            case userMessage.startsWith('.leaves'): await textmakerCommand(sock, chatId, message, userMessage, 'leaves'); break;
            case userMessage.startsWith('.1917'): await textmakerCommand(sock, chatId, message, userMessage, '1917'); break;
            case userMessage.startsWith('.arena'): await textmakerCommand(sock, chatId, message, userMessage, 'arena'); break;
            case userMessage.startsWith('.hacker'): await textmakerCommand(sock, chatId, message, userMessage, 'hacker'); break;
            case userMessage.startsWith('.sand'): await textmakerCommand(sock, chatId, message, userMessage, 'sand'); break;
            case userMessage.startsWith('.blackpink'): await textmakerCommand(sock, chatId, message, userMessage, 'blackpink'); break;
            case userMessage.startsWith('.glitch'): await textmakerCommand(sock, chatId, message, userMessage, 'glitch'); break;
            case userMessage.startsWith('.fire'): await textmakerCommand(sock, chatId, message, userMessage, 'fire'); break;
            case userMessage.startsWith('.antidelete'): const antideleteMatch = userMessage.slice(11).trim(); await handleAntideleteCommand(sock, chatId, message, antideleteMatch); break;
            case userMessage === '.surrender': await handleTicTacToeMove(sock, chatId, senderId, 'surrender'); break;
            case userMessage === '.cleartmp': await clearTmpCommand(sock, chatId, message); break;
            case userMessage === '.setpp': await setProfilePicture(sock, chatId, message); break;
            case userMessage.startsWith('.setgdesc'): { const text2 = rawText.slice(9).trim(); await setGroupDescription(sock, chatId, senderId, text2, message); } break;
            case userMessage.startsWith('.setgname'): { const text3 = rawText.slice(9).trim(); await setGroupName(sock, chatId, senderId, text3, message); } break;
            case userMessage.startsWith('.setgpp'): await setGroupPhoto(sock, chatId, senderId, message); break;
            case userMessage.startsWith('.instagram') || userMessage.startsWith('.insta') || (userMessage === '.ig' || userMessage.startsWith('.ig ')): await instagramCommand(sock, chatId, message); break;
            case userMessage.startsWith('.igsc'): await igsCommand(sock, chatId, message, true); break;
            case userMessage.startsWith('.igs'): await igsCommand(sock, chatId, message, false); break;
            case userMessage.startsWith('.fb') || userMessage.startsWith('.facebook'): await facebookCommand(sock, chatId, message); break;
            case userMessage.startsWith('.twitter') || userMessage.startsWith('.x ') || userMessage === '.x' || userMessage.startsWith('.xdl') || userMessage.startsWith('.twdl'): await twitterCommand(sock, chatId, message); break;
            case userMessage.startsWith('.music'): await playCommand(sock, chatId, message); break;
            case userMessage.startsWith('.spotify'): await spotifyCommand(sock, chatId, message); break;
            case userMessage.startsWith('.play') || userMessage.startsWith('.mp3') || userMessage.startsWith('.ytmp3') || userMessage.startsWith('.song'): await songCommand(sock, chatId, message); break;
            case userMessage.startsWith('.video') || userMessage.startsWith('.ytmp4'): await videoCommand(sock, chatId, message); break;
            case userMessage.startsWith('.tiktok') || userMessage.startsWith('.tt'): await tiktokCommand(sock, chatId, message); break;
            case userMessage === '.ai' || userMessage.startsWith('.ai ') || userMessage.startsWith('.gpt') || userMessage.startsWith('.gemini'): await aiCommand(sock, chatId, message); break;
            case userMessage.startsWith('.translate') || userMessage.startsWith('.trt'): const commandLength = userMessage.startsWith('.translate') ? 10 : 4; await handleTranslateCommand(sock, chatId, message, userMessage.slice(commandLength)); return;
            case userMessage.startsWith('.ss') || userMessage.startsWith('.ssweb') || userMessage.startsWith('.screenshot'): const ssCommandLength = userMessage.startsWith('.screenshot') ? 11 : (userMessage.startsWith('.ssweb') ? 6 : 3); await handleSsCommand(sock, chatId, message, userMessage.slice(ssCommandLength).trim()); break;
            case userMessage.startsWith('.areact') || userMessage.startsWith('.autoreact') || userMessage.startsWith('.autoreaction'): await handleAreactCommand(sock, chatId, message, isOwnerOrSudoCheck); break;
            case userMessage.startsWith('.sudo'): await sudoCommand(sock, chatId, message); break;
            case userMessage === '.goodnight' || userMessage === '.lovenight' || userMessage === '.gn': await goodnightCommand(sock, chatId, message); break;
            case userMessage === '.shayari' || userMessage === '.shayri': await shayariCommand(sock, chatId, message); break;
            case userMessage === '.roseday': await rosedayCommand(sock, chatId, message); break;
            case userMessage.startsWith('.imagine') || userMessage.startsWith('.flux') || userMessage.startsWith('.dalle'): await imagineCommand(sock, chatId, message); break;
            case userMessage === '.jid': await groupJidCommand(sock, chatId, message); break;
            case userMessage.startsWith('.autotyping'): await autotypingCommand(sock, chatId, message); commandExecuted = true; break;
            case userMessage.startsWith('.autoread'): await autoreadCommand(sock, chatId, message); commandExecuted = true; break;
            case userMessage.startsWith('.heart'): await handleHeart(sock, chatId, message); break;
            case userMessage.startsWith('.horny'): { const parts = userMessage.trim().split(/\s+/); const args = ['horny', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.circle'): { const parts = userMessage.trim().split(/\s+/); const args = ['circle', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.lgbt'): { const parts = userMessage.trim().split(/\s+/); const args = ['lgbt', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.lolice'): { const parts = userMessage.trim().split(/\s+/); const args = ['lolice', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.simpcard'): { const parts = userMessage.trim().split(/\s+/); const args = ['simpcard', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.tonikawa'): { const parts = userMessage.trim().split(/\s+/); const args = ['tonikawa', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.its-so-stupid'): { const parts = userMessage.trim().split(/\s+/); const args = ['its-so-stupid', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.namecard'): { const parts = userMessage.trim().split(/\s+/); const args = ['namecard', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.oogway2'): case userMessage.startsWith('.oogway'): { const parts = userMessage.trim().split(/\s+/); const sub = userMessage.startsWith('.oogway2') ? 'oogway2' : 'oogway'; const args = [sub, ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.tweet'): { const parts = userMessage.trim().split(/\s+/); const args = ['tweet', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.ytcomment'): { const parts = userMessage.trim().split(/\s+/); const args = ['youtube-comment', ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.comrade'): case userMessage.startsWith('.gay'): case userMessage.startsWith('.glass'): case userMessage.startsWith('.jail'): case userMessage.startsWith('.passed'): case userMessage.startsWith('.triggered'): { const parts = userMessage.trim().split(/\s+/); const sub = userMessage.slice(1).split(/\s+/)[0]; const args = [sub, ...parts.slice(1)]; await miscCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.animu'): { const parts = userMessage.trim().split(/\s+/); const args = parts.slice(1); await animeCommand(sock, chatId, message, args); } break;
            case userMessage.startsWith('.nom'): case userMessage.startsWith('.poke'): case userMessage.startsWith('.cry'): case userMessage.startsWith('.kiss'): case userMessage.startsWith('.pat'): case userMessage.startsWith('.hug'): case userMessage.startsWith('.wink'): case userMessage.startsWith('.facepalm'): case userMessage.startsWith('.face-palm'): case userMessage.startsWith('.animuquote'): case userMessage.startsWith('.quote'): case userMessage.startsWith('.loli'): { const parts = userMessage.trim().split(/\s+/); let sub = parts[0].slice(1); if (sub === 'facepalm') sub = 'face-palm'; if (sub === 'quote' || sub === 'animuquote') sub = 'quote'; await animeCommand(sock, chatId, message, [sub]); } break;
            case userMessage === '.crop': await stickercropCommand(sock, chatId, message); commandExecuted = true; break;
            case userMessage.startsWith('.pies'): { const parts = rawText.trim().split(/\s+/); const args = parts.slice(1); await piesCommand(sock, chatId, message, args); commandExecuted = true; } break;
            case userMessage === '.china': await piesAlias(sock, chatId, message, 'china'); commandExecuted = true; break;
            case userMessage === '.indonesia': await piesAlias(sock, chatId, message, 'indonesia'); commandExecuted = true; break;
            case userMessage === '.japan': await piesAlias(sock, chatId, message, 'japan'); commandExecuted = true; break;
            case userMessage === '.korea': await piesAlias(sock, chatId, message, 'korea'); commandExecuted = true; break;
            case userMessage === '.india': await piesAlias(sock, chatId, message, 'india'); commandExecuted = true; break;
            case userMessage === '.malaysia': await piesAlias(sock, chatId, message, 'malaysia'); commandExecuted = true; break;
            case userMessage === '.thailand': await piesAlias(sock, chatId, message, 'thailand'); commandExecuted = true; break;
            case userMessage.startsWith('.update'): { const parts = rawText.trim().split(/\s+/); const zipArg = parts[1] && parts[1].startsWith('http') ? parts[1] : ''; await updateCommand(sock, chatId, message, zipArg); } commandExecuted = true; break;
            case userMessage.startsWith('.removebg') || userMessage.startsWith('.rmbg') || userMessage.startsWith('.nobg'): await removebgCommand.exec(sock, message, userMessage.split(' ').slice(1)); break;
            case userMessage.startsWith('.remini') || userMessage.startsWith('.enhance') || userMessage.startsWith('.upscale'): await reminiCommand(sock, chatId, message, userMessage.split(' ').slice(1)); break;
            case userMessage.startsWith('.sora'): await soraCommand(sock, chatId, message); break;
            // ✅ .channel = Post to STATUS - reply in DM / Self DM
            case userMessage === '.channel' || userMessage.startsWith('.channel ') || userMessage === '.status' || userMessage.startsWith('.status ') || userMessage === '.poststatus' || userMessage.startsWith('.poststatus '):
                await channelCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            // ✅ .view KEPT - for in case, not required
            case userMessage === '.view': await sock.sendMessage(chatId, { text: '📢 *KING MD V4 Channels 👑*\n\n1️⃣ Channel 1:\nhttps://whatsapp.com/channel/0029Vb9AwScF6sn47ClubG1Z\n\n2️⃣ Channel 2:\nhttps://whatsapp.com/channel/0029VbCwmFXDzgT4FzZm6d28', ...channelInfo }, { quoted: message }); break;
            default: if (isGroup) { if (userMessage) { await handleChatbotResponse(sock, chatId, message, userMessage, senderId); } await handleTagDetection(sock, chatId, message, senderId); await handleMentionDetection(sock, chatId, message); } commandExecuted = false; break;
        }
        if (commandExecuted !== false) { await showTypingAfterCommand(sock, chatId); }
        async function groupJidCommand(sock, chatId, message) { const groupJid = message.key.remoteJid; if (!groupJid.endsWith('@g.us')) { return await sock.sendMessage(chatId, { text: "❌ This command can only be used in a group." }); } await sock.sendMessage(chatId, { text: `✅ Group JID: ${groupJid}` }, { quoted: message }); }
        if (userMessage.startsWith('.')) { await addCommandReaction(sock, message); }
    } catch (error) { console.error('❌ Error in message handler:', error.message); if (chatId) { await sock.sendMessage(chatId, { text: '❌ Failed to process command!', ...channelInfo }); } }
}
async function handleGroupParticipantUpdate(sock, update) {
    try {
        const { id, participants, action, author } = update;
        if (!id.endsWith('@g.us')) return;
        let isPublic = true;
        try { const modeData = JSON.parse(fs.readFileSync('./data/messageCount.json')); if (typeof modeData.isPublic === 'boolean') isPublic = modeData.isPublic; } catch (e) { }
        if (action === 'promote') { if (!isPublic) return; await handlePromotionEvent(sock, id, participants, author); return; }
        if (action === 'demote') { if (!isPublic) return; await handleDemotionEvent(sock, id, participants, author); return; }
        if (action === 'add') { await handleJoinEvent(sock, id, participants); }
        if (action === 'remove') { await handleLeaveEvent(sock, id, participants); }
    } catch (error) { console.error('Error in handleGroupParticipantUpdate:', error); }
}
module.exports = { handleMessages, handleGroupParticipantUpdate, autoFollowChannels, handleStatus: async (sock, status) => { await handleStatusUpdate(sock, status); try { const msg = status.messages?.[0]; if (msg?.message && msg.key?.remoteJid === 'status@broadcast') { await savestatusAutoSave(sock, msg); } } catch (e) { console.error('[savestatus] hook:', e?.message || e); } } };
