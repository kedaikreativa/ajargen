import React, { useState, useRef } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Loader2, Download, RefreshCw, FileText, FileImage, Presentation } from "lucide-react";
// We don't import pptxgenjs, docx, or html2pdf directly to avoid heavy bundles unless used, but they are installed.
// We'll dynamically use them or just standard functions.

export default function App() {
  const [formData, setFormData] = useState({
    sekolah: "",
    mataPelajaran: "",
    faseKelas: "",
    topik: "",
    tujuan: "",
    jenis: "Ringkasan Materi Esensial",
    konteks: "",
    pendekatan: "Pendekatan Kontekstual",
    gayaBahasa: "Bahasa Anak (SD/Sederajat)",
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const fillExample = () => {
    setFormData({
      sekolah: "SDN Karakter Bangsa",
      mataPelajaran: "Ilmu Pengetahuan Alam dan Sosial (IPAS)",
      faseKelas: "Fase C / Kelas 5",
      topik: "Ekosistem dan Jaring-jaring Makanan",
      tujuan: "Siswa dapat menganalisis hubungan antar makhluk hidup dalam ekosistem sekitarnya dan membuat bagan jaring-jaring makanan.",
      jenis: "Studi Kasus Kontekstual",
      konteks: "Lingkungan pertanian padi dan sawah di pedesaan",
      pendekatan: "Problem Based Learning (PBL)",
      gayaBahasa: "Bahasa interaktif dan mengajak berpikir kritis (untuk anak SD)",
    });
  };

  const resetForm = () => {
    setFormData({
      sekolah: "",
      mataPelajaran: "",
      faseKelas: "",
      topik: "",
      tujuan: "",
      jenis: "Ringkasan Materi Esensial",
      konteks: "",
      pendekatan: "Pendekatan Kontekstual",
      gayaBahasa: "Bahasa Anak (SD/Sederajat)",
    });
    setResult(null);
    setError(null);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menghasilkan bahan ajar");
      }

      const data = await response.json();
      setResult(data.result);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan yang tidak terduga.");
    } finally {
      setIsGenerating(false);
    }
  };

  const exportPDF = () => {
    if (!contentRef.current) return;
    const content = contentRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Browser memblokir tab baru. Harap izinkan pop-up atau buka aplikasi di tab baru dengan ikon di pojok kanan atas.");
      return;
    }
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Preview PDF - AjarGen</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <style>
            body { font-family: 'Inter', system-ui, sans-serif; color: #1f2937; line-height: 1.6; padding: 2rem; }
            .markdown-body { max-width: 800px; margin: 0 auto; }
            .markdown-body h1 { font-size: 2.25rem; font-weight: 700; margin-bottom: 1rem; }
            .markdown-body h2 { font-size: 1.75rem; font-weight: 600; margin-top: 2rem; margin-bottom: 1rem; }
            .markdown-body h3 { font-size: 1.25rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.75rem; }
            .markdown-body p { margin-bottom: 1rem; }
            .markdown-body ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
            .markdown-body ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 1rem; }
            .markdown-body img { max-width: 100%; height: auto; border-radius: 0.5rem; margin: 1.5rem auto; display: block; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .markdown-body table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; }
            .markdown-body th, .markdown-body td { border: 1px solid #d1d5db; padding: 0.5rem; text-align: left; }
            .markdown-body th { background-color: #f3f4f6; }
            @media print {
              body { padding: 0; background-color: white; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="background-color: #f3f4f6; padding: 1.5rem; text-align: center; margin-bottom: 2rem; border-radius: 0.5rem; border: 1px solid #e5e7eb;">
            <p style="margin-bottom: 0.75rem; color: #4b5563; font-weight: 500;">Pratinjau Dokumen PDF</p>
            <button onclick="window.print()" style="background-color: #2563eb; color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; border: none; cursor: pointer; font-weight: bold; font-size: 1rem; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">Simpan sebagai PDF (Cetak)</button>
            <p style="margin-top: 0.75rem; color: #6b7280; font-size: 0.875rem;">Tip: Pada dialog cetak, ubah 'Destination' atau 'Tujuan' menjadi 'Save as PDF'.</p>
          </div>
          <div class="markdown-body">
            ${content}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const exportWord = () => {
    if (!contentRef.current) return;
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML To Doc</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + contentRef.current.innerHTML + footer;
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `Bahan_Ajar_${formData.topik.replace(/\s+/g, "_")}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const exportPPT = async () => {
    if (!result) return;
    const PptxGenJS = (await import("pptxgenjs")).default;
    let pptx = new PptxGenJS();
    
    // Slide Judul
    let slide = pptx.addSlide();
    slide.addText(formData.topik || "Bahan Ajar", { x: 1, y: 1.5, w: "80%", h: 1, fontSize: 36, bold: true, color: "2c3e50", align: "center" });
    slide.addText(`Mata Pelajaran: ${formData.mataPelajaran}`, { x: 1, y: 2.8, w: "80%", h: 0.5, fontSize: 18, color: "7f8c8d", align: "center" });
    slide.addText(`Fase/Kelas: ${formData.faseKelas}`, { x: 1, y: 3.3, w: "80%", h: 0.5, fontSize: 18, color: "7f8c8d", align: "center" });
    
    // Membersihkan gambar markdown agar URL/kode tidak muncul di slide
    const textWithoutImages = result.replace(/!\[.*?\]\(.*?\)/g, '');
    
    // Membagi konten berdasarkan Heading (H1, H2, H3)
    const sections = textWithoutImages.split(/(?=^#{1,3}\s)/m);
    
    sections.forEach(section => {
      if (!section.trim()) return;
      
      let lines = section.trim().split('\n');
      let firstLine = lines[0].trim();
      let title = "Materi";
      let content = section.trim();

      if (firstLine.startsWith('#')) {
        title = firstLine.replace(/^#{1,6}\s/, '').trim();
        content = lines.slice(1).join('\n').trim();
      }

      // Membersihkan sisa format markdown
      content = content.replace(/\*\*(.*?)\*\*/g, '$1'); // Bold
      content = content.replace(/\*(.*?)\*/g, '$1'); // Italic
      content = content.replace(/`(.*?)`/g, '$1'); // Inline code
      content = content.replace(/\[(.*?)\]\(.*?\)/g, '$1'); // Link
      content = content.replace(/^#+\s/gm, ''); // Sisa heading di dalam teks
      
      // Jika teks terlalu panjang untuk satu slide, potong
      if (content.length > 800) {
        content = content.substring(0, 800) + "...";
      }

      if (title || content) {
        let contentSlide = pptx.addSlide();
        contentSlide.addText(title, { x: 0.5, y: 0.5, w: "90%", h: 0.5, fontSize: 24, bold: true, color: "2c3e50" });
        contentSlide.addText(content, { x: 0.5, y: 1.2, w: "90%", h: "75%", fontSize: 14, color: "34495e", valign: "top", bullet: false });
      }
    });

    pptx.writeFile({ fileName: `Presentasi_${formData.topik.replace(/\s+/g, "_")}.pptx` });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
              A
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700 tracking-tight">
              AjarGen
            </h1>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100">
              Asisten Bahan Ajar Digital
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  Parameter Desain
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={fillExample}
                    title="Isi dengan contoh"
                    className="text-xs font-medium px-2.5 py-1.5 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                  >
                    Contoh
                  </button>
                  <button
                    onClick={resetForm}
                    title="Reset Form"
                    className="text-xs font-medium px-2.5 py-1.5 rounded-md bg-white border border-gray-300 text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
              </div>

              <form onSubmit={handleGenerate} className="p-4 space-y-5">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 border-b pb-1">a. Informasi Dasar</h3>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Sekolah (Opsional)</label>
                    <input
                      type="text"
                      name="sekolah"
                      value={formData.sekolah}
                      onChange={handleInputChange}
                      placeholder="Cth: SDN 1 Jakarta"
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Mata Pelajaran <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="mataPelajaran"
                      required
                      value={formData.mataPelajaran}
                      onChange={handleInputChange}
                      placeholder="Cth: Matematika"
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Fase / Kelas <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="faseKelas"
                      required
                      value={formData.faseKelas}
                      onChange={handleInputChange}
                      placeholder="Cth: Fase A / Kelas 1"
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Topik Utama <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="topik"
                      required
                      value={formData.topik}
                      onChange={handleInputChange}
                      placeholder="Cth: Penjumlahan Bilangan"
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 border-b pb-1 mt-4">b. Tujuan Pembelajaran (TP)</h3>
                  <div>
                    <textarea
                      name="tujuan"
                      required
                      value={formData.tujuan}
                      onChange={handleInputChange}
                      rows={3}
                      placeholder="Cth: Peserta didik dapat mengidentifikasi bagian-bagian tubuh tumbuhan..."
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 border-b pb-1 mt-4">c. Pengaturan Konten</h3>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Jenis Bahan Ajar</label>
                    <select
                      name="jenis"
                      value={formData.jenis}
                      onChange={handleInputChange}
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
                    >
                      <option value="Ringkasan Materi Esensial">Ringkasan Materi Esensial</option>
                      <option value="Cerita Narasi">Cerita Narasi</option>
                      <option value="Studi Kasus Kontekstual">Studi Kasus Kontekstual</option>
                      <option value="Demonstrasi atau Praktek">Demonstrasi atau Praktek</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Konteks & Tema Lokal</label>
                    <input
                      type="text"
                      name="konteks"
                      value={formData.konteks}
                      onChange={handleInputChange}
                      placeholder="Cth: Lingkungan pantai, teknologi..."
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Pendekatan Pedagogis</label>
                    <select
                      name="pendekatan"
                      value={formData.pendekatan}
                      onChange={handleInputChange}
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
                    >
                      <option value="Pendekatan Kontekstual">Pendekatan Kontekstual</option>
                      <option value="Problem Based Learning (PBL)">Problem Based Learning (PBL)</option>
                      <option value="Project Based Learning (PJBL)">Project Based Learning (PJBL)</option>
                      <option value="Pendekatan Inkuiry">Pendekatan Inkuiry</option>
                      <option value="Culturally Responsive Teaching (CRT)">CRT (Culturally Responsive Teaching)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Gaya Bahasa</label>
                    <select
                      name="gayaBahasa"
                      value={formData.gayaBahasa}
                      onChange={handleInputChange}
                      className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white"
                    >
                      <option value="Bahasa Anak (SD/Sederajat)">Anak-anak (SD/Sederajat)</option>
                      <option value="Bahasa Remaja (SMP/SMA)">Remaja (SMP/SMA)</option>
                      <option value="Bahasa Akademis (Mahasiswa/Umum)">Akademis (Mahasiswa/Umum)</option>
                      <option value="Bahasa Santai & Interaktif">Santai & Interaktif</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full flex items-center justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Menyusun Materi...
                      </>
                    ) : (
                      "Generate Bahan Ajar"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[800px] flex flex-col h-full overflow-hidden">
              
              {/* Output Toolbar */}
              <div className="p-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 text-sm">Pratinjau Dokumen</h2>
                <div className="flex gap-2">
                  <button
                    onClick={exportPDF}
                    disabled={!result || isGenerating}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </button>
                  <button
                    onClick={exportWord}
                    disabled={!result || isGenerating}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Word
                  </button>
                  <button
                    onClick={exportPPT}
                    disabled={!result || isGenerating}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    <Presentation className="w-3.5 h-3.5" />
                    PPT
                  </button>
                </div>
              </div>

              {/* Output Content */}
              <div className="flex-1 p-8 lg:p-12 overflow-y-auto bg-gray-50/30">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}
                
                {isGenerating && !result && (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4 pt-20">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                    <p className="text-sm font-medium animate-pulse text-gray-500">Menganalisis parameter pedagogis dan menyusun materi...</p>
                  </div>
                )}

                {!isGenerating && !result && !error && (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4 pt-20">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                      <FileImage className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-base font-medium text-gray-500">Belum ada draf bahan ajar.</p>
                    <p className="text-sm text-center max-w-sm">Isi parameter di samping dan klik "Generate Bahan Ajar" untuk melihat hasilnya di sini.</p>
                  </div>
                )}

                {result && (
                  <div 
                    id="printable-content"
                    ref={contentRef}
                    className="bg-white p-8 md:p-10 shadow-sm border border-gray-200 rounded-xl max-w-[800px] mx-auto"
                  >
                    <div className="markdown-body prose prose-slate max-w-none prose-headings:font-bold prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-img:rounded-xl prose-img:shadow-md prose-img:w-full prose-img:max-w-2xl prose-img:mx-auto prose-a:text-blue-600 prose-li:my-1 prose-table:border-collapse prose-th:border prose-th:border-gray-300 prose-th:bg-gray-100 prose-td:border prose-td:border-gray-300 prose-th:p-2 prose-td:p-2">
                      <Markdown remarkPlugins={[remarkGfm]}>{result}</Markdown>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
