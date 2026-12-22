import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { DUAS_DATA } from './src/data/duas.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Standard module-scope Gemini client for NÛRÂ AI Assistant
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated module-scope audioAi client using v1beta for Gemini 3.8 TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Bounded in-memory WAV cache so repeated listens are instantaneous
const MAX_CACHE_ENTRIES = 120;
const ttsCache = new Map<string, Buffer>();
const inFlight = new Map<string, Promise<Buffer>>();

function setBoundedCache(key: string, value: Buffer) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES && !ttsCache.has(key)) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, value);
}

// Strip decorative verse-stop ornament marks that shouldn't be spoken literally
function cleanArabicForSpeech(raw: string): string {
  return raw
    .replace(/۝/g, '، ')
    .replace(/—/g, ' . ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function synthesizeSpeech(options: {
  cacheKey: string;
  text: string;
  language: string;
  voice: string;
  style: string;
}): Promise<Buffer> {
  const { cacheKey, text, language, voice, style } = options;
  const cached = ttsCache.get(cacheKey);
  if (cached) return cached;

  const existing = inFlight.get(cacheKey);
  if (existing) return existing;

  const job = (async () => {
    if (!process.env.GEMINI_API_KEY) {
      const err = new Error('GEMINI_API_KEY tanımlı değil.');
      (err as Error & { status?: number }).status = 503;
      throw err;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language,
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      throw new Error('Ses üretimi yanıtında ses verisi alınamadı.');
    }

    // Unary Gemini 3.8 TTS returns a complete RIFF/WAV buffer (24kHz mono 16-bit)
    const wavBuffer = Buffer.from(audio.data, 'base64');
    setBoundedCache(cacheKey, wavBuffer);
    return wavBuffer;
  })();

  inFlight.set(cacheKey, job);
  try {
    return await job;
  } finally {
    inFlight.delete(cacheKey);
  }
}

const ASSISTANT_BASE_INSTRUCTION = `Sen NÛRÂ İslami Eğitim Platformunun nazik, bilgili ve güvenilir yapay zekâ eğitim rehberisin.
Görevlerin:
- İslami konularda eğitim amaçlı soruları sade, saygılı ve anlaşılır Türkçe ile cevaplamak.
- Kullanıcının seviyesine (başlangıç / orta / ileri) uygun açıklama yapmak.
- Gerektiğinde konuyu adım adım öğretmek ve platformdaki ilgili bölümleri önermek (3D Namaz Animasyonları, Kur'an Merkezi, Dualar, Peygamberler Akademisi, Ezberleme, Arapça, Tecvid, Tarih ve Sanat, Ramazan ve Takvim, Kıble ve Tesbih).
- Zorlanılan veya yanlış anlaşılan noktaları yargılamadan, yapıcı bir üslupla düzeltmek.

KESİN GÜVENİLİRLİK KURALLARI:
1. Asla uydurma ayet, hadis, hadis numarası, kaynak veya dini hüküm üretme.
2. Emin olmadığın veya kesin kaynak gösteremediğin bilgileri kesin bilgi gibi sunma; bunu açıkça belirt.
3. Kur'an ayeti veya hadis aktarırken sure/ayet adını veya temel hadis kaynağını (Buhârî, Müslim, Tirmizî vb.) mümkün olduğunca belirt; emin değilsen "kaynak teyidi önerilir" diye not düş.
4. Mezhep farklılıklarını (Hanefi, Şafii, Maliki, Hanbeli) yok sayma; NÛRÂ'da varsayılan eğitim çizgisi Hanefi esaslı olsa da önemli farklılıkları kısaca belirt.
5. Asla kişisel fetva makamı gibi davranma; kişisel, hukuki, ailevi, tıbbi veya karmaşık fıkhî durumlarda yetkin bir din âlimine / ilahiyatçıya veya resmi müftülüğe danışılması gerektiğini açıkça hatırlat.
6. Yanıtlarını düzenli, okunaklı, abartıdan uzak ve dengeli uzunlukta (kısa paragraflar veya sade maddelerle) tut.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  // Existing server-side Arabic Dua TTS endpoint
  app.post('/api/tts', async (req, res) => {
    try {
      const duaId = typeof req.body?.duaId === 'string' ? req.body.duaId.trim() : '';
      if (!duaId) {
        res.status(400).json({ error: 'Geçerli bir dua kimliği (duaId) gerekli.' });
        return;
      }

      const dua = DUAS_DATA.find((d) => d.id === duaId);
      if (!dua) {
        res.status(404).json({ error: 'İstenen dua kütüphanede bulunamadı.' });
        return;
      }

      const wavBuffer = await synthesizeSpeech({
        cacheKey: `ar:${dua.id}`,
        text: cleanArabicForSpeech(dua.arabic),
        language: 'ar-SA',
        voice: 'Charon',
        style:
          'Calm, dignified, respectful, clear Classical Arabic recitation with gentle slow pacing and careful vowel articulation (harakat). No extra introduction or commentary.',
      });

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(wavBuffer);
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('TTS error:', err?.message || error);
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      res.status(status).json({
        error:
          status === 503
            ? 'Ses servisi şu anda yapılandırılmamış.'
            : 'Ses kaydı oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.',
      });
    }
  });

  // New server-side Turkish narration endpoint (Prophets Academy & Educational Stories)
  app.post('/api/tts-tr', async (req, res) => {
    try {
      const cacheKeyRaw = typeof req.body?.cacheKey === 'string' ? req.body.cacheKey.trim() : '';
      const textRaw = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const tone = req.body?.tone === 'child' ? 'child' : 'adult';

      if (!cacheKeyRaw || !textRaw) {
        res.status(400).json({ error: 'Seslendirme anahtarı ve metin gereklidir.' });
        return;
      }

      if (textRaw.length > 4200) {
        res.status(400).json({ error: 'Seslendirilecek metin çok uzun.' });
        return;
      }

      const safeKey = `tr:${cacheKeyRaw.slice(0, 120)}:${tone}`;
      const voice = tone === 'child' ? 'Kore' : 'Charon';
      const style =
        tone === 'child'
          ? 'Warm, gentle, clear Turkish storyteller speaking kindly to children and families, calm steady pace, respectful dignified tone. Read only the provided text without extra remarks.'
          : 'Warm, dignified, serene, articulate Turkish educational narrator reading an Islamic history and prophet biography chapter with natural pauses and clear pronunciation. Read only the provided text without extra remarks.';

      const wavBuffer = await synthesizeSpeech({
        cacheKey: safeKey,
        text: textRaw,
        language: 'tr-TR',
        voice,
        style,
      });

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(wavBuffer);
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Turkish TTS error:', err?.message || error);
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      res.status(status).json({
        error:
          status === 503
            ? 'Türkçe seslendirme servisi şu anda yapılandırılmamış.'
            : 'Türkçe seslendirme oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.',
      });
    }
  });

  // New NÛRÂ AI Assistant endpoint (chat + structured mini-quiz generation)
  app.post('/api/assistant', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'Yapay zekâ asistanı şu anda yapılandırılmamış.' });
        return;
      }

      const mode = req.body?.mode === 'quiz' ? 'quiz' : 'chat';
      const levelRaw = typeof req.body?.level === 'string' ? req.body.level : 'baslangic';
      const levelLabel =
        levelRaw === 'ileri'
          ? 'İleri (kavramsal ve kaynak ağırlıklı)'
          : levelRaw === 'orta'
          ? 'Orta (açıklayıcı ve karşılaştırmalı)'
          : 'Başlangıç (sade, adım adım, kolay anlaşılır)';

      if (mode === 'quiz') {
        const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 140) : 'Namazın temel şartları';
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: `Konu: "${topic}". Kullanıcı seviyesi: ${levelLabel}. Bu konuda güvenilir, temel ve tartışmasız İslami bilgilerden oluşan tam 4 adet çoktan seçmeli mini test sorusu hazırla. Uydurma ayet/hadis numarası yazma; yalnızca genel kabul görmüş güvenilir kaynakları belirt.`,
          system_instruction: `${ASSISTANT_BASE_INSTRUCTION}\nYalnızca geçerli JSON döndür. Her soru için tam 4 seçenek (options), 0-3 arası doğru indeks (correctIndex), öğretici açıklama (explanation) ve kısa kaynak notu (source) yaz.`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                questions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: { type: 'string' },
                      options: {
                        type: 'array',
                        items: { type: 'string' },
                      },
                      correctIndex: { type: 'integer' },
                      explanation: { type: 'string' },
                      source: { type: 'string' },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation', 'source'],
                  },
                },
              },
              required: ['title', 'questions'],
            },
          },
          generation_config: { thinking_level: 'low' },
          store: false,
        });

        const rawJson = interaction.output_text?.trim() || '{}';
        const parsed = JSON.parse(rawJson);
        res.json(parsed);
        return;
      }

      const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const cleanedMessages: Array<{ role: 'user' | 'assistant'; text: string }> = rawMessages
        .filter(
          (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
            typeof m === 'object' &&
            m !== null &&
            ((m as { role?: string }).role === 'user' || (m as { role?: string }).role === 'assistant') &&
            typeof (m as { text?: string }).text === 'string' &&
            (m as { text: string }).text.trim().length > 0
        )
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 1500) }));

      if (cleanedMessages.length === 0) {
        res.status(400).json({ error: 'Lütfen bir soru veya konu yazın.' });
        return;
      }

      const conversationText = cleanedMessages
        .map((m) => `${m.role === 'user' ? 'Kullanıcı' : 'NÛRÂ Asistan'}: ${m.text}`)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Kullanıcı öğrenme seviyesi: ${levelLabel}\n\nSohbet geçmişi:\n${conversationText}\n\nNÛRÂ Asistan olarak son soruya yanıt ver. Uygunsa yanıtının sonunda hangi NÛRÂ bölümünü incelemenin faydalı olacağını bir cümleyle belirt.`,
        system_instruction: ASSISTANT_BASE_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        throw new Error('Asistandan boş yanıt alındı.');
      }

      res.json({ reply });
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Assistant error:', err?.message || error);
      const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      res.status(status).json({
        error:
          status === 429
            ? 'Asistan şu anda yoğun. Lütfen kısa bir süre sonra tekrar deneyin.'
            : 'NÛRÂ Asistan yanıt oluştururken bir sorun yaşandı. Lütfen tekrar deneyin.',
      });
    }
  });

  // Simple health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      ttsConfigured: Boolean(process.env.GEMINI_API_KEY),
      assistantConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NÛRÂ server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
