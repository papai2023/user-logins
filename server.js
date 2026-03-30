const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { loadApprovedDocuments, auditSharedState, runAgent } = require("./nepas-agent");

const PORT = Number(process.env.PORT || 8080);
const ROOT = __dirname;
const STATE_FILE = path.join(ROOT, "shared-state.json");
const TWILIO_ACCOUNT_SID = process.env.NEPAS_TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.NEPAS_TWILIO_AUTH_TOKEN || "";
const TWILIO_WHATSAPP_FROM = process.env.NEPAS_TWILIO_WHATSAPP_FROM || "";
const OPENAI_API_KEY = process.env.NEPAS_OPENAI_API_KEY || process.env.OPENAI_API_KEY || "";
const EMAILJS_SERVICE_ID = process.env.NEPAS_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = process.env.NEPAS_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_PUBLIC_KEY = process.env.NEPAS_EMAILJS_PUBLIC_KEY || "";
const BUNNY_STORAGE_ZONE_NAME = process.env.NEPAS_BUNNY_STORAGE_ZONE_NAME || "";
const BUNNY_STORAGE_PASSWORD = process.env.NEPAS_BUNNY_STORAGE_PASSWORD || "";
const BUNNY_STORAGE_HOST = process.env.NEPAS_BUNNY_STORAGE_HOST || "";
const BUNNY_PULL_ZONE_HOST = process.env.NEPAS_BUNNY_PULL_ZONE_HOST || "";
const MICRO_LEARNING_LESSONS = [
  {
    id: "micro-1",
    title: "Early Identification in 60 Seconds",
    level: 1,
    correctAnswer: "A"
  },
  {
    id: "micro-2",
    title: "Attention and Behaviour Check-In",
    level: 2,
    correctAnswer: "B"
  },
  {
    id: "micro-3",
    title: "Referral Readiness",
    level: 3,
    correctAnswer: "B"
  }
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function nowISO() {
  return new Date().toISOString();
}

function normalizeCounty(value) {
  return String(value || "").trim();
}

function normalizeWhatsAppNumber(value) {
  let raw = String(value || "").trim();
  raw = raw.replace(/^whatsapp:/i, "").trim();
  raw = raw.replace(/[^\d+]/g, "");
  if (!raw) {
    return "";
  }
  if (raw.startsWith("+")) {
    return raw;
  }
  if (raw.startsWith("0") && raw.length === 10) {
    return `+254${raw.slice(1)}`;
  }
  if (raw.startsWith("254") && raw.length === 12) {
    return `+${raw}`;
  }
  if (/^\d{9}$/.test(raw)) {
    return `+254${raw}`;
  }
  return raw.startsWith("+") ? raw : `+${raw}`;
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function pushNotification(shared, username, message, meta) {
  if (!username || !message) {
    return;
  }
  shared.notifications = ensureArray(shared.notifications);
  shared.notifications.push({
    id: `NOTE-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    username: String(username || "").trim().toLowerCase(),
    message: String(message || "").trim(),
    read: false,
    createdAt: nowISO(),
    updatedAt: nowISO(),
    ...(meta && typeof meta === "object" ? meta : {})
  });
  shared.notifications = shared.notifications.slice(-1000);
}

function findUserByWhatsApp(shared, from) {
  const normalizedFrom = normalizeWhatsAppNumber(from);
  return ensureArray(shared.users).find((user) => normalizeWhatsAppNumber(user && user.whatsapp) === normalizedFrom) || null;
}

function getCompletedMicroLessonIds(shared, username) {
  const normalized = String(username || "").trim().toLowerCase();
  return new Set(
    ensureArray(shared.microLearningProgress)
      .filter((entry) => String(entry.username || "").trim().toLowerCase() === normalized && !!entry.correct)
      .map((entry) => String(entry.lessonId || ""))
  );
}

function getNextMicroLesson(shared, username) {
  const completed = getCompletedMicroLessonIds(shared, username);
  for (const lesson of MICRO_LEARNING_LESSONS) {
    if (completed.has(lesson.id)) {
      continue;
    }
    if (Number(lesson.level || 0) <= 1) {
      return lesson;
    }
    const previous = MICRO_LEARNING_LESSONS.find((item) => Number(item.level || 0) === Number(lesson.level || 0) - 1);
    if (!previous || completed.has(previous.id)) {
      return lesson;
    }
  }
  return null;
}

function ensureTrainingCertificate(shared, user, moduleKey, moduleTitle) {
  shared.trainingCertificates = ensureArray(shared.trainingCertificates);
  const username = String(user?.username || "").trim().toLowerCase();
  const existing = shared.trainingCertificates.find((entry) => String(entry.username || "").trim().toLowerCase() === username && String(entry.moduleKey || "") === String(moduleKey || ""));
  if (existing) {
    return existing;
  }
  const record = {
    id: `CERT-${Date.now().toString(36).toUpperCase()}`,
    username,
    name: String(user?.name || username),
    county: normalizeCounty(String(user?.county || "")),
    moduleKey: String(moduleKey || ""),
    moduleTitle: String(moduleTitle || ""),
    verificationCode: `NEPAS-${Date.now().toString(36).toUpperCase()}`,
    issuedAt: nowISO(),
    createdAt: nowISO(),
    updatedAt: nowISO()
  };
  shared.trainingCertificates.push(record);
  pushNotification(shared, username, `Certificate generated: ${record.moduleTitle}.`, {
    kind: "training_certificate",
    certificateId: record.id
  });
  return record;
}

function recordMicroLearningReply(shared, user, answer) {
  const username = String(user?.username || "").trim().toLowerCase();
  const lesson = getNextMicroLesson(shared, username);
  if (!lesson) {
    return {
      type: "micro",
      response: `You have already completed all NEPAS micro-learning levels, ${user.name}.`
    };
  }
  shared.microLearningProgress = ensureArray(shared.microLearningProgress);
  const existing = shared.microLearningProgress.find((entry) => String(entry.username || "").trim().toLowerCase() === username && String(entry.lessonId || "") === lesson.id);
  const correct = String(answer || "").trim().toUpperCase() === String(lesson.correctAnswer || "").trim().toUpperCase();
  const record = existing || {
    id: `ML-${lesson.id}-${username}`,
    lessonId: lesson.id,
    username,
    name: String(user?.name || ""),
    county: normalizeCounty(String(user?.county || "")),
    createdAt: nowISO()
  };
  record.answer = String(answer || "").trim().toUpperCase();
  record.correct = correct;
  record.updatedAt = nowISO();
  if (!existing) {
    shared.microLearningProgress.push(record);
  }
  pushNotification(
    shared,
    username,
    correct ? `Correct. Level ${lesson.level} completed.` : `Not correct yet for ${lesson.title}. Try again.`,
    { kind: "micro_learning", lessonId: lesson.id }
  );
  if (correct && Number(lesson.level || 0) === MICRO_LEARNING_LESSONS.length) {
    ensureTrainingCertificate(shared, user, "micro-learning-track", "NEPAS Micro-Learning Completion");
  }
  const nextLesson = correct ? getNextMicroLesson(shared, username) : lesson;
  return {
    type: "micro",
    response: correct
      ? nextLesson
        ? `Correct. Level ${lesson.level} completed. Next level unlocked: ${nextLesson.title}.`
        : `Correct. You have completed the NEPAS micro-learning track.`
      : `That answer is not correct for ${lesson.title}. Please review the lesson and try again with A, B, or C.`
  };
}

function appendDiscussionReply(shared, user, body) {
  const username = String(user?.username || "").trim().toLowerCase();
  shared.discussionRooms = ensureArray(shared.discussionRooms);
  const room = shared.discussionRooms.find((entry) => {
    const status = String(entry?.status || "").trim().toLowerCase();
    const participants = Array.isArray(entry?.participants) ? entry.participants : [];
    return ["pending", "live"].includes(status) && participants.includes(username);
  });
  if (!room) {
    return null;
  }
  room.agentMessages = ensureArray(room.agentMessages);
  room.agentMessages.push({
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    ts: nowISO(),
    text: `WhatsApp reply from ${String(user?.name || username)}: ${String(body || "").trim()}`
  });
  room.updatedAt = nowISO();
  if (String(room.type || "") === "breakout") {
    pushNotification(shared, "susannah.leppanen", `${user.name} sent a WhatsApp discussion reply for ${room.title}.`, {
      kind: "discussion_reply",
      roomId: room.id
    });
  }
  return {
    type: "discussion",
    response: `Your discussion reply was added to ${room.title}.`
  };
}

function getLiveDelayState(session) {
  session.delayState = session.delayState && typeof session.delayState === "object" ? session.delayState : {};
  session.delayState.pulseEntries = ensureArray(session.delayState.pulseEntries);
  session.delayState.lieResponses = ensureArray(session.delayState.lieResponses);
  session.delayState.scenarioResponses = ensureArray(session.delayState.scenarioResponses);
  session.delayState.expertQuestions = ensureArray(session.delayState.expertQuestions);
  session.delayState.promptLog = ensureArray(session.delayState.promptLog);
  session.delayState.currentActivityKey = String(session.delayState.currentActivityKey || "").trim();
  return session.delayState;
}

function getDelayActivityConfig(key) {
  const currentKey = String(key || "").trim().toLowerCase();
  return {
    pulse: {
      key: "pulse",
      correctAnswer: "",
      proTip: "",
      replyHint: "Reply with WORD: <one word>."
    },
    lie: {
      key: "lie",
      correctAnswer: "2",
      proTip: "Pro Tip: Severe neurodevelopmental cases should move through escalation and referral, not routine county follow-up alone.",
      replyHint: "Reply with LIE 1, LIE 2, or LIE 3."
    },
    scenario: {
      key: "scenario",
      correctAnswer: "",
      proTip: "",
      replyHint: "Reply with a voice note or type SCENARIO: <your first response>."
    },
    expert: {
      key: "expert",
      correctAnswer: "",
      proTip: "",
      replyHint: "Reply with QUESTION: <your question>."
    }
  }[currentKey] || {
    key: "pulse",
    correctAnswer: "",
    proTip: "",
    replyHint: "Reply with WORD: <one word>."
  };
}

function findActiveDelayedSession(shared, user) {
  const username = String(user?.username || "").trim().toLowerCase();
  const userCounty = normalizeCounty(String(user?.county || ""));
  return ensureArray(shared.trainings)
    .filter((session) => {
      if (!session || String(session.sessionType || "").trim().toLowerCase() !== "live") {
        return false;
      }
      if (!session.delayMode) {
        return false;
      }
      if (session.endedAt || session.trainerArrivedAt) {
        return false;
      }
      const status = String(session.status || "").trim().toLowerCase();
      if (status && !["upcoming", "delayed"].includes(status)) {
        return false;
      }
      const sessionCounty = normalizeCounty(String(session.county || ""));
      if (sessionCounty && userCounty && sessionCounty !== userCounty) {
        return false;
      }
      const participants = ensureArray(session.participants).map((entry) => String(entry.username || "").trim().toLowerCase());
      return !participants.length || participants.includes(username);
    })
    .sort((a, b) => String(a.startAt || "").localeCompare(String(b.startAt || "")))[0] || null;
}

function upsertUniqueDelayEntry(list, username, payload) {
  const normalized = String(username || "").trim().toLowerCase();
  const existing = list.find((entry) => String(entry.username || "").trim().toLowerCase() === normalized);
  if (existing) {
    Object.assign(existing, payload, { username: normalized, ts: nowISO() });
    return existing;
  }
  const record = { username: normalized, ts: nowISO(), ...payload };
  list.push(record);
  return record;
}

function recordLiveDelayReply(shared, user, body, payload) {
  const session = findActiveDelayedSession(shared, user);
  if (!session) {
    return null;
  }
  const delayState = getLiveDelayState(session);
  const currentActivity = getDelayActivityConfig(delayState.currentActivityKey);
  const cleanBody = String(body || "").trim();
  const upper = cleanBody.toUpperCase();
  const mediaCount = Number(payload?.NumMedia || 0) || 0;
  const mediaUrl = String(payload?.MediaUrl0 || "").trim();
  const name = String(user?.name || user?.username || "Staff");
  const county = normalizeCounty(String(user?.county || ""));

  if (/^WORD\s*:/i.test(cleanBody) || (currentActivity.key === "pulse" && /^\w+$/i.test(cleanBody))) {
    const word = String(cleanBody.replace(/^WORD\s*:/i, "").trim().split(/\s+/)[0] || "").replace(/[^\w-]/g, "").toLowerCase();
    if (!word) {
      return { type: "delay", response: "Please reply with one clear word, for example: WORD: transport." };
    }
    upsertUniqueDelayEntry(delayState.pulseEntries, user.username, { name, county, word });
    session.updatedAt = nowISO();
    return { type: "delay", response: `Captured. "${word}" is now part of the live word cloud for ${session.title}.` };
  }

  if (/^LIE\s*[123]$/i.test(upper) || (currentActivity.key === "lie" && /^[123]$/.test(cleanBody))) {
    const answer = String((cleanBody.match(/[123]/) || [""])[0] || "");
    const correct = answer === getDelayActivityConfig("lie").correctAnswer;
    upsertUniqueDelayEntry(delayState.lieResponses, user.username, { name, county, answer, correct });
    session.updatedAt = nowISO();
    return {
      type: "delay",
      response: correct
        ? `Correct. ${getDelayActivityConfig("lie").proTip}`
        : "Not quite. Try another round in the room and compare the escalation rule with the trainer manual."
    };
  }

  if (/^QUESTION\s*:/i.test(cleanBody) || currentActivity.key === "expert") {
    const question = String(cleanBody.replace(/^QUESTION\s*:/i, "").trim() || cleanBody).trim();
    if (!question) {
      return { type: "delay", response: "Please send your question after QUESTION: so we can add it to the queue." };
    }
    delayState.expertQuestions.push({
      id: `EXP-${Date.now().toString(36).toUpperCase()}`,
      username: String(user.username || "").trim().toLowerCase(),
      name,
      county,
      question,
      ts: nowISO()
    });
    pushNotification(shared, "susannah.leppanen", `${name} added a live-session expert question for ${session.title}.`, {
      kind: "live_session_question",
      sessionId: session.id
    });
    session.updatedAt = nowISO();
    return { type: "delay", response: "Your question is in the anonymous queue for the trainer and PI." };
  }

  if (/^SCENARIO\s*:/i.test(cleanBody) || currentActivity.key === "scenario" || mediaCount > 0) {
    const text = String(cleanBody.replace(/^SCENARIO\s*:/i, "").trim());
    upsertUniqueDelayEntry(delayState.scenarioResponses, user.username, {
      name,
      county,
      text: text || (mediaCount > 0 ? "Voice note response received" : ""),
      mediaUrl
    });
    session.updatedAt = nowISO();
    return { type: "delay", response: "Scenario response received. The trainer can now review it for live discussion." };
  }

  return {
    type: "delay",
    response: `Delay Mode is active for ${session.title}. ${currentActivity.replyHint}`
  };
}

function recordSupportRequest(shared, user, from, body) {
  shared.supportInbox = ensureArray(shared.supportInbox);
  const item = {
    id: `SUP-${Date.now().toString(36).toUpperCase()}`,
    username: String(user?.username || "").trim().toLowerCase(),
    name: String(user?.name || ""),
    from: normalizeWhatsAppNumber(from),
    county: normalizeCounty(String(user?.county || "")),
    body: String(body || "").trim(),
    createdAt: nowISO(),
    updatedAt: nowISO(),
    status: "open",
    channel: "whatsapp"
  };
  shared.supportInbox.push(item);
  pushNotification(shared, "maxwel.papai", `${item.name || "A staff member"} sent a WhatsApp support request.`, {
    kind: "support_request",
    supportId: item.id
  });
  pushNotification(shared, "steve.wafula", `${item.name || "A staff member"} sent a WhatsApp support request.`, {
    kind: "support_request",
    supportId: item.id
  });
  return {
    type: "support",
    response: `NEPAS has logged your support request. Maxwel or Steve Wafula will follow up.`
  };
}

function recordReferralHandshakeCode(shared, user, code) {
  const token = String(code || "").trim();
  const allowed = ["core team", "referral officer", "cluster supervisor"].includes(String(user?.role || "").trim().toLowerCase())
    || ["caleb.barasa", "musa.lepose", "dominic.koech", "yvonne.shira"].includes(String(user?.username || "").trim().toLowerCase());
  if (!allowed) {
    return null;
  }
  const caseRecord = ensureArray(shared.cases).find((entry) => String(entry.referralToken || "").trim() === token);
  if (!caseRecord) {
    return {
      type: "referral_handshake",
      response: `Referral token ${token} was not found.`
    };
  }
  caseRecord.escortStatus = "Referral Completed";
  caseRecord.arrivedAt = caseRecord.arrivedAt || nowISO();
  caseRecord.referralClosedAt = caseRecord.referralClosedAt || nowISO();
  caseRecord.stage = "closed";
  caseRecord.referralTimeline = ensureArray(caseRecord.referralTimeline);
  caseRecord.referralTimeline.push({
    ts: nowISO(),
    status: `Referral Handshake: Referral Completed`,
    by: String(user?.name || user?.username || "Referral Team")
  });
  caseRecord.updatedAt = nowISO();
  const notifyTo = String(caseRecord.createdByUsername || caseRecord.assessedByUsername || "").trim().toLowerCase();
  if (notifyTo) {
    pushNotification(shared, notifyTo, `Your client ${caseRecord.caseId} has been seen. Great work on the follow-up.`, {
      kind: "referral_handshake",
      caseId: caseRecord.caseId
    });
    pushNotification(shared, notifyTo, `Story Mode: capture what went well for ${caseRecord.caseId}.`, {
      kind: "success_story_prompt",
      caseId: caseRecord.caseId
    });
  }
  return {
    type: "referral_handshake",
    response: `Referral handshake confirmed for ${caseRecord.caseId}. The original field staff has been notified.`
  };
}

function ensureStateFile() {
  if (!fs.existsSync(STATE_FILE)) {
    const initial = { shared: null, updatedAt: null };
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

function readState() {
  ensureStateFile();
  const raw = fs.readFileSync(STATE_FILE, "utf8");
  return JSON.parse(raw || "{}");
}

function writeState(payload) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), "utf8");
}

function parseJsonBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > limitBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch (_) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function parseFormBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > limitBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const params = new URLSearchParams(body || "");
        const parsed = {};
        for (const [key, value] of params.entries()) {
          parsed[key] = value;
        }
        resolve(parsed);
      } catch (_) {
        reject(new Error("Invalid form body"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function sendXml(res, statusCode, xml) {
  res.writeHead(statusCode, {
    "Content-Type": "text/xml; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(xml);
}

function sendTwilioWhatsApp({ to, message, mediaUrl }) {
  return new Promise((resolve, reject) => {
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_FROM) {
      reject(new Error("Twilio WhatsApp is not configured on this server."));
      return;
    }
    const normalizedTo = String(to || "").trim();
    const body = String(message || "").trim();
    if (!normalizedTo || !body) {
      reject(new Error("Missing WhatsApp recipient or message"));
      return;
    }
    const payloadParams = new URLSearchParams({
      To: normalizedTo.startsWith("whatsapp:") ? normalizedTo : `whatsapp:${normalizedTo}`,
      From: TWILIO_WHATSAPP_FROM,
      Body: body
    });
    if (mediaUrl) {
      payloadParams.set("MediaUrl", String(mediaUrl).trim());
    }
    const payload = payloadParams.toString();
    const request = https.request({
      hostname: "api.twilio.com",
      path: `/2010-04-01/Accounts/${encodeURIComponent(TWILIO_ACCOUNT_SID)}/Messages.json`,
      method: "POST",
      headers: {
        "Authorization": `Basic ${Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(payload)
      }
    }, (response) => {
      let data = "";
      response.on("data", (chunk) => {
        data += chunk;
      });
      response.on("end", () => {
        const ok = response.statusCode >= 200 && response.statusCode < 300;
        let parsed = {};
        try {
          parsed = JSON.parse(data || "{}");
        } catch (_) {
          parsed = { raw: data };
        }
        if (!ok) {
          reject(new Error(parsed?.message || `Twilio returned ${response.statusCode}`));
          return;
        }
        resolve(parsed);
      });
    });
    request.on("error", reject);
    request.write(payload);
    request.end();
  });
}

function sendEmailJsEmailServer({
  toEmail,
  toName,
  username = "",
  subject = "",
  message = "",
  verificationCode = "",
  extraParams = {}
} = {}) {
  return new Promise((resolve, reject) => {
    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      reject(new Error("Email service is not configured on this server."));
      return;
    }
    const normalizedEmail = String(toEmail || "").trim().toLowerCase();
    if (!normalizedEmail) {
      reject(new Error("Recipient email is empty."));
      return;
    }
    const payload = JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: {
        to_email: normalizedEmail,
        email: normalizedEmail,
        user_email: normalizedEmail,
        recipient: normalizedEmail,
        recipient_email: normalizedEmail,
        to: normalizedEmail,
        to_name: String(toName || "Staff"),
        name: String(toName || "Staff"),
        user_name: String(toName || "Staff"),
        username: String(username || ""),
        verification_code: verificationCode,
        code: verificationCode,
        otp: verificationCode,
        passcode: verificationCode,
        subject: String(subject || "").trim(),
        title: String(subject || "").trim(),
        message: String(message || "").trim(),
        body: String(message || "").trim(),
        app_name: "NEPAS Management System",
        sent_at: nowISO(),
        ...(extraParams && typeof extraParams === "object" ? extraParams : {})
      }
    });
    const request = https.request({
      hostname: "api.emailjs.com",
      path: "/api/v1.0/email/send",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload)
      }
    }, (response) => {
      let body = "";
      response.on("data", (chunk) => {
        body += chunk;
      });
      response.on("end", () => {
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve({ ok: true });
          return;
        }
        reject(new Error(body || `EmailJS returned ${response.statusCode}`));
      });
    });
    request.on("error", reject);
    request.write(payload);
    request.end();
  });
}

function parseDataUrl(dataUrl) {
  const match = String(dataUrl || "").match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid upload data.");
  }
  return {
    mimeType: String(match[1] || "application/octet-stream").trim(),
    buffer: Buffer.from(match[2], "base64")
  };
}

function sanitizeBunnyPath(input, fileName) {
  const raw = String(input || fileName || "upload.bin").trim().replace(/^\/+/, "");
  const safe = raw
    .split("/")
    .filter(Boolean)
    .map((segment) => segment.replace(/[^\w.\-]+/g, "-"))
    .join("/");
  return safe || "upload.bin";
}

function uploadToBunnyStorage({ fileName, mimeType, dataUrl, targetPath }) {
  return new Promise((resolve, reject) => {
    if (!BUNNY_STORAGE_ZONE_NAME || !BUNNY_STORAGE_PASSWORD || !BUNNY_STORAGE_HOST || !BUNNY_PULL_ZONE_HOST) {
      reject(new Error("Bunny storage is not configured on this server."));
      return;
    }
    const parsed = parseDataUrl(dataUrl);
    const contentType = String(mimeType || parsed.mimeType || "application/octet-stream").trim();
    const safePath = sanitizeBunnyPath(targetPath, fileName);
    const requestPath = `/${encodeURIComponent(BUNNY_STORAGE_ZONE_NAME)}/${safePath.split("/").map(encodeURIComponent).join("/")}`;
    const request = https.request({
      hostname: BUNNY_STORAGE_HOST,
      path: requestPath,
      method: "PUT",
      headers: {
        AccessKey: BUNNY_STORAGE_PASSWORD,
        "Content-Type": contentType,
        "Content-Length": parsed.buffer.length
      }
    }, (response) => {
      let body = "";
      response.on("data", (chunk) => {
        body += chunk;
      });
      response.on("end", () => {
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve({
            path: safePath,
            publicUrl: `https://${BUNNY_PULL_ZONE_HOST}/${safePath}`
          });
          return;
        }
        reject(new Error(body || `Bunny returned ${response.statusCode}`));
      });
    });
    request.on("error", reject);
    request.write(parsed.buffer);
    request.end();
  });
}

async function transcribeAudioWithOpenAI({ fileName, mimeType, dataUrl }) {
  if (!OPENAI_API_KEY) {
    throw new Error("OpenAI transcription is not configured on this server.");
  }
  const match = String(dataUrl || "").match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid audio data.");
  }
  const contentType = String(mimeType || match[1] || "audio/webm").trim();
  const binary = Buffer.from(match[2], "base64");
  const form = new FormData();
  form.append("model", "gpt-4o-transcribe");
  form.append("response_format", "text");
  form.append("file", new Blob([binary], { type: contentType }), String(fileName || "story-audio.webm"));
  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: form
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(text || `OpenAI returned ${response.status}`);
  }
  return String(text || "").trim();
}

function serveFile(reqPath, res) {
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT, safePath);
  if (safePath === "/" || safePath === "\\") {
    filePath = path.join(ROOT, "index.html");
  }

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/state" && req.method === "GET") {
    const data = readState();
    sendJson(res, 200, data);
    return;
  }

  if (url.pathname === "/api/state" && req.method === "POST") {
    parseJsonBody(req, 25 * 1024 * 1024)
      .then((payload) => {
        if (!payload || typeof payload !== "object" || !("shared" in payload)) {
          sendJson(res, 400, { error: "Invalid payload" });
          return;
        }
        const audit = auditSharedState(payload.shared || {});
        const strictAudit = String(process.env.NEPAS_AGENT_STRICT_AUDIT || "").trim() === "1";
        if (strictAudit && audit.blocked) {
          sendJson(res, 422, {
            error: "Compliance audit blocked the save",
            agentAudit: audit
          });
          return;
        }
        writeState({
          shared: payload.shared,
          updatedAt: payload.updatedAt || new Date().toISOString()
        });
        sendJson(res, 200, { ok: true, agentAudit: audit });
      })
      .catch((error) => {
        sendJson(res, 400, { error: String(error && error.message || error || "Invalid JSON") });
      });
    return;
  }

  if (url.pathname === "/api/agent/query" && req.method === "POST") {
    parseJsonBody(req, 2 * 1024 * 1024)
      .then(async (payload) => {
        const current = readState();
        const shared = current && current.shared ? current.shared : {};
        const approvedDocs = loadApprovedDocuments(ROOT);
        const result = await runAgent({
          message: payload && payload.message,
          shared,
          user: payload && payload.user,
          docs: approvedDocs
        });

        if (result && result.changed) {
          writeState({
            shared,
            updatedAt: new Date().toISOString()
          });
        }

        sendJson(res, 200, {
          ok: true,
          answer: result.answer,
          citations: result.citations || [],
          trace: result.trace || [],
          tool: result.tool || "",
          changed: !!result.changed
        });
      })
      .catch((error) => {
        sendJson(res, 400, { error: String(error && error.message || error || "Invalid JSON") });
      });
    return;
  }

  if (url.pathname === "/api/whatsapp/send" && req.method === "POST") {
    parseJsonBody(req, 256 * 1024)
      .then(async (payload) => {
        const to = String(payload?.to || "").trim();
        const message = String(payload?.message || "").trim();
        const mediaUrl = String(payload?.mediaUrl || "").trim();
        if (!to || !message) {
          sendJson(res, 400, { error: "Missing WhatsApp recipient or message" });
          return;
        }
        const result = await sendTwilioWhatsApp({ to, message, mediaUrl });
        sendJson(res, 200, { ok: true, sid: result.sid || "", status: result.status || "queued" });
      })
      .catch((error) => {
        sendJson(res, 400, { error: String(error && error.message || error || "WhatsApp delivery failed") });
      });
    return;
  }

  if (url.pathname === "/api/email/send" && req.method === "POST") {
    parseJsonBody(req, 512 * 1024)
      .then(async (payload) => {
        const toEmail = String(payload?.toEmail || "").trim().toLowerCase();
        const toName = String(payload?.toName || "Staff").trim();
        const username = String(payload?.username || "").trim();
        const subject = String(payload?.subject || "").trim();
        const message = String(payload?.message || "").trim();
        const verificationCode = String(payload?.verificationCode || "").trim();
        const extraParams = payload?.extraParams && typeof payload.extraParams === "object" ? payload.extraParams : {};
        if (!toEmail) {
          sendJson(res, 400, { error: "Missing recipient email." });
          return;
        }
        await sendEmailJsEmailServer({
          toEmail,
          toName,
          username,
          subject,
          message,
          verificationCode,
          extraParams
        });
        sendJson(res, 200, { ok: true });
      })
      .catch((error) => {
        sendJson(res, 400, { error: String(error && error.message || error || "Email delivery failed") });
      });
    return;
  }

  if (url.pathname === "/api/story/transcribe" && req.method === "POST") {
    parseJsonBody(req, 20 * 1024 * 1024)
      .then(async (payload) => {
        const dataUrl = String(payload?.dataUrl || "").trim();
        const fileName = String(payload?.fileName || "story-audio.webm").trim();
        const mimeType = String(payload?.mimeType || "").trim();
        if (!dataUrl) {
          sendJson(res, 400, { error: "Missing audio data." });
          return;
        }
        if (!OPENAI_API_KEY) {
          sendJson(res, 503, { error: "OpenAI transcription is not configured on this server." });
          return;
        }
        const transcript = await transcribeAudioWithOpenAI({ dataUrl, fileName, mimeType });
        sendJson(res, 200, { ok: true, transcript });
      })
      .catch((error) => {
        sendJson(res, 400, { error: String(error && error.message || error || "Transcription failed") });
      });
    return;
  }

  if (url.pathname === "/api/bunny/upload" && req.method === "POST") {
    parseJsonBody(req, 250 * 1024 * 1024)
      .then(async (payload) => {
        const fileName = String(payload?.fileName || "training-video.mp4").trim();
        const mimeType = String(payload?.mimeType || "video/mp4").trim();
        const dataUrl = String(payload?.dataUrl || "").trim();
        const targetPath = String(payload?.targetPath || fileName).trim();
        if (!dataUrl) {
          sendJson(res, 400, { error: "Missing video data." });
          return;
        }
        const result = await uploadToBunnyStorage({ fileName, mimeType, dataUrl, targetPath });
        sendJson(res, 200, { ok: true, path: result.path, publicUrl: result.publicUrl });
      })
      .catch((error) => {
        sendJson(res, 400, { error: String(error && error.message || error || "Bunny upload failed") });
      });
    return;
  }

  if (url.pathname === "/api/whatsapp/incoming" && req.method === "POST") {
    parseFormBody(req, 256 * 1024)
      .then((payload) => {
        const current = readState();
        const shared = current && current.shared ? current.shared : {};
        const inbox = Array.isArray(shared.whatsappInbox) ? shared.whatsappInbox : [];
        const from = String(payload?.From || "").trim();
        const body = String(payload?.Body || "").trim();
        const profileName = String(payload?.ProfileName || "").trim();
        const waId = String(payload?.WaId || "").trim();
        const messageSid = String(payload?.MessageSid || "").trim();
        const normalizedBody = body.trim();
        inbox.push({
          id: messageSid || `wa-${Date.now()}`,
          from,
          profileName,
          waId,
          body,
          receivedAt: new Date().toISOString(),
          channel: "twilio_whatsapp"
        });
        shared.whatsappInbox = inbox.slice(-500);
        let replyText = "NEPAS received your message. We will process it shortly.";
        const matchedUser = findUserByWhatsApp(shared, from);
        if (matchedUser && /^[ABC]$/i.test(normalizedBody)) {
          const result = recordMicroLearningReply(shared, matchedUser, normalizedBody.toUpperCase());
          replyText = result.response;
        } else if (matchedUser && /^(code\s*)?\d{4}$/i.test(normalizedBody)) {
          const result = recordReferralHandshakeCode(shared, matchedUser, normalizedBody.replace(/\D/g, ""));
          if (result) {
            replyText = result.response;
          }
        } else if (matchedUser && /^DISC\b/i.test(normalizedBody)) {
          const result = appendDiscussionReply(shared, matchedUser, normalizedBody.replace(/^DISC\b[:\s-]*/i, "").trim() || normalizedBody);
          replyText = result ? result.response : "You do not have an active discussion room right now.";
        } else if (matchedUser) {
          const delayResult = recordLiveDelayReply(shared, matchedUser, normalizedBody, payload);
          if (delayResult) {
            replyText = delayResult.response;
          } else {
            const result = recordSupportRequest(shared, matchedUser, from, body);
            replyText = result.response;
          }
        }
        writeState({
          shared,
          updatedAt: nowISO()
        });
        sendXml(
          res,
          200,
          `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${replyText.replace(/[<&>]/g, "")}</Message></Response>`
        );
      })
      .catch((error) => {
        sendXml(
          res,
          400,
          `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${String(error && error.message || error || "Webhook error")}</Message></Response>`
        );
      });
    return;
  }

  if (req.method === "GET") {
    serveFile(url.pathname, res);
    return;
  }

  res.writeHead(405);
  res.end("Method not allowed");
});

ensureStateFile();
server.listen(PORT, () => {
  console.log(`NEPAS server running on http://0.0.0.0:${PORT}`);
});
