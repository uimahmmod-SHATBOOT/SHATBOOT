import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize the modern @google/genai SDK on the server-side
const geminiApiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;

if (geminiApiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Server side Gemini API client initialized successfully.");
  } catch (error) {
    console.error("Failed to construct GoogleGenAI client:", error);
  }
} else {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Chatbot generations will run in smart simulated fallback mode.");
}

// -----------------------------------------------------------------
// 1. API - HEALTH CHECK
// -----------------------------------------------------------------
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "active", engine: "Express + Vite Fullstack", hasApiKey: !!geminiApiKey });
});

// -----------------------------------------------------------------
// 2. WHATSAPP WEBHOOK HANDSHAKE (GET VERIFICATION)
// -----------------------------------------------------------------
// Standard WhatsApp Cloud API Verification Handshake
app.get("/api/whatsapp/webhook", (req: Request, res: Response) => {
  const verifyToken = "whatsapp_saas_secure_token_2026";
  
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  console.log("--> WhatsApp Webhook Handshake incoming:", { mode, token });

  if (mode && token) {
    if (mode === "subscribe" && token === verifyToken) {
      console.log("Webhook Verified Successfully!");
      res.status(200).send(challenge);
      return;
    }
  }
  res.status(403).send("Verification Failed! Token mismatch.");
});

// -----------------------------------------------------------------
// 3. WHATSAPP WEBHOOK DATA RECEIVE (POST INCOMING MESSAGES)
// -----------------------------------------------------------------
// This receives WhatsApp events, processes them with Gemini AI, and sends response
app.post("/api/whatsapp/webhook", async (req: Request, res: Response) => {
  const payload = req.body;
  console.log("--> WhatsApp Webhook Event Received:", JSON.stringify(payload, null, 2));

  // Extract text and customer info based on WhatsApp standard JSON payload structure
  let customerPhone = "+966501234567";
  let customerName = "عميل تجريبي";
  let messageText = "السلام عليكم";
  let botId = "bot_1";

  // Check if we have standard WhatsApp message properties
  if (payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
    const value = payload.entry[0].changes[0].value;
    const contact = value.contacts?.[0];
    const message = value.messages[0];

    customerPhone = message.from || customerPhone;
    customerName = contact?.profile?.name || customerName;
    messageText = message.text?.body || messageText;
    
    // Check if query or configuration contains bot mapping
    if (payload.botId) {
      botId = payload.botId;
    }
  } else if (payload.manualSimulated) {
    // Manual sandbox payload
    customerPhone = payload.customerPhone || customerPhone;
    customerName = payload.customerName || customerName;
    messageText = payload.messageText || messageText;
    botId = payload.botId || botId;
  }

  console.log("Processing message content:", { customerName, customerPhone, messageText, botId });

  // Fallback bot configuration values in case of client database offline state
  let systemPrompt = "أنت مساعد بوت وتساب للتجارة الإلكترونية والخدمات الذكية.";
  let botName = "المساعد الذكي";

  if (payload.botConfig) {
    systemPrompt = payload.botConfig.customPrompt || systemPrompt;
    botName = payload.botConfig.name || botName;
  }

  let finalReply = "";

  // Call Gemini using generative SDK
  if (ai) {
    try {
      console.log(`Instructing Gemini with prompt layout for Bot [${botName}]`);
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `السياق وتعليمات البوت: ${systemPrompt}\n\nسؤال العميل: ${messageText}`,
        config: {
          systemInstruction: systemPrompt + " رد دائماً باللغة العربية باختصار مهدب وبشكل محترف.",
          temperature: 0.7,
        }
      });
      finalReply = response.text || "مرحباً! نعتذر عن حدوث ارتباك بسيط، كيف يمكنني خدمتك اليوم؟";
    } catch (error) {
      console.error("Gemini Generation failed:", error);
      finalReply = `مرحباً بك! شكراً لتواصلك معنا. نحن نقدر استفسارك ومستعدون للمساعدة. (وضع محاكاة: لم نتمكن من الاتصال بالذكاء الاصطناعي بسبب: ${error instanceof Error ? error.message : "خطأ غير معروف"})`;
    }
  } else {
    // Elegant offline deterministic conversational fallback
    const textLower = messageText.toLowerCase();
    if (textLower.includes("سعر") || textLower.includes("بكم") || textLower.includes("قيمة")) {
      finalReply = `تفخر علامتنا التجارية بتقديم أرقى المنتجات بأسعار تبدأ من ٢٠٠ ريال فقط! يمكنك استعراض الكتالوج واختيار ما يناسب ذوقك الرفيع.`;
    } else if (textLower.includes("موعد") || textLower.includes("حجز") || textLower.includes("ساعة")) {
      finalReply = `سنسعد كثيراً بحجز موعد لك! يرجى تزويدنا بالاسم الثلاثي وسيقوم المندوب بالتنسيق لموعدك المناسب فوراً.`;
    } else {
      finalReply = `أهلاً بك يا ${customerName}! يسعدني جداً ترحيبك بـ ${botName}. كيف ترغب في أن أساعدك اليوم بخصوص خدماتنا الفاخرة؟`;
    }
  }

  // Response Payload return for Webhook clients (including our Simulator)
  res.status(200).json({
    success: true,
    processedMsg: messageText,
    aiReply: finalReply,
    timestamp: new Date().toISOString(),
    customerPhone,
    customerName,
    botId
  });
});

// -----------------------------------------------------------------
// 4. API - SIMULATE OUTBOUND CHAT REPLY & DIRECT PLYAGROUND CALL
// -----------------------------------------------------------------
// Directly triggers Gemini for playground testing of prompts inside Dashboard
app.post("/api/gemini/reply", async (req: Request, res: Response) => {
  const { prompt, customPrompt, personality } = req.body;

  if (!prompt) {
    res.status(400).json({ error: "Missing prompt parameter!" });
    return;
  }

  console.log("Direct Playground Call with prompt:", prompt);

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `أنت بوت ذكي محترف للتواصل على وتساب. شخصيتك هي: ${personality || "ودود ومحترف"}. وسياق عملك هو: ${customPrompt || "المساعدة الفورية"}. رد دائماً باللغة العربية بأسلوب راقٍ.`,
          temperature: 0.7,
        }
      });
      res.json({ reply: response.text });
      return;
    } catch (error) {
      console.error("Gemini direct completion error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Generation failed" });
      return;
    }
  }

  // Simulate premium matching if Gemini API key not yet connected in dashboard secrets
  setTimeout(() => {
    res.json({
      reply: `[محاكاة ذكية] مرحباً بك! لقد استلمت رسالتك بخصوص: "${prompt}". لقد قمت بدراسة سياق البوت بأسلوب اللغوي المشابه لـ "${personality || "مساعد مبيعات ذكي"}" وسأقوم بالرد فور إدراج مفتاح API الخاص بك بلقطات حية للعميل.`
    });
  }, 800);
});

// -----------------------------------------------------------------
// 5. VITE INTEGRATION FOR DEVELOPMENT / PRODUCTION ASSETS
// -----------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware attached to Express.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Production build static path distribution configured.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OK] Server listening smoothly on http://localhost:${PORT}`);
  });
}

startServer();
