import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  // Pastikan hanya menerima method POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      sekolah,
      mataPelajaran,
      faseKelas,
      topik,
      tujuan,
      jenis,
      konteks,
      pendekatan,
      gayaBahasa,
    } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is missing." });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `Anda adalah "AjarGen", asisten AI pembuat bahan ajar digital profesional untuk guru.
Tugas Anda adalah membuat bahan ajar siap pakai berdasarkan parameter berikut:

1. Informasi Dasar:
   - Sekolah: ${sekolah || "Tidak spesifik"}
   - Mata Pelajaran: ${mataPelajaran}
   - Fase/Kelas: ${faseKelas}
   - Topik Utama: ${topik}

2. Tujuan Pembelajaran (TP): ${tujuan}
3. Jenis Bahan Ajar: ${jenis}
4. Konteks & Tema Lokal (Diferensiasi): ${konteks || "Umum"}
5. Pendekatan Pedagogis: ${pendekatan}
6. Gaya Bahasa: ${gayaBahasa}

Instruksi:
- Hasilkan konten yang sangat terstruktur, rapi, dan sesuai dengan pendekatan pedagogis yang dipilih.
- Gunakan bahasa yang sesuai dengan gaya bahasa/target usia siswa.
- Susun menggunakan format Markdown (heading, list, bold, dsb).
- Pastikan materi sepenuhnya sinkron dengan Tujuan Pembelajaran.
- ANDA WAJIB MENYERTAKAN SATU TEMPAT GAMBAR ILUSTRASI DI AWAL MATERI!
  Gunakan format ini persis tanpa markdown code blocks di sekitarnya:
  [IMAGE_PROMPT: A detailed, photorealistic educational illustration about ${topik}, with context ${konteks || "general"}]`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
    } catch (err: any) {
      if (err.status === 503 || err.message?.includes("503")) {
        response = await ai.models.generateContent({
          model: "gemini-2.0-flash",
          contents: prompt,
        });
      } else {
        throw err;
      }
    }

    let text = response.text || "";
    
    // Extract image prompt
    const imageMatch = text.match(/\[IMAGE_PROMPT:\s*(.+?)\]/);
    let imageUrl = "";
    if (imageMatch && imageMatch[1]) {
      const imagePrompt = imageMatch[1];
      const seed = Math.floor(Math.random() * 1000000);
      imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=800&height=450&nologo=true&seed=${seed}`;
    }

    // Replace or remove placeholder
    if (imageUrl) {
      text = text.replace(/\[IMAGE_PROMPT:.*?\]/, `![Ilustrasi Bahan Ajar](${imageUrl})`);
    } else {
      text = text.replace(/\[IMAGE_PROMPT:.*?\]/, "");
    }

    res.status(200).json({ result: text });
  } catch (error: any) {
    console.error("Generation error:", error);
    res.status(500).json({ error: error.message });
  }
}
