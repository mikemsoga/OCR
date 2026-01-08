import React, { useState } from 'react';
import { Upload, FileText, Loader2, X, Copy, Check } from 'lucide-react';

export default function OCRApp() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setText('');
    }
  };

  const processImage = async () => {
    if (!image) return;

    setLoading(true);
    setText('');
    setProgress(0);

    try {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.4/tesseract.min.js';
      document.head.appendChild(script);

      await new Promise((resolve) => {
        script.onload = resolve;
      });

      const worker = await Tesseract.createWorker('spa+eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      const { data } = await worker.recognize(preview);
      setText(data.text || 'No se detectó texto en la imagen.');
      
      await worker.terminate();
    } catch (error) {
      setText('Error al procesar la imagen. Por favor, intenta de nuevo.');
      console.error(error);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const clearImage = () => {
    setImage(null);
    setPreview(null);
    setText('');
    setProgress(0);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            OCR - Reconocimiento de Texto
          </h1>
          <p className="text-gray-600">
            Extrae texto de cualquier imagen automáticamente
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          {!preview ? (
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-indigo-300 rounded-xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-12 h-12 text-indigo-400 mb-4" />
                <p className="mb-2 text-lg font-semibold text-gray-700">
                  Haz clic para subir una imagen
                </p>
                <p className="text-sm text-gray-500">
                  PNG, JPG, JPEG o WEBP
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-h-96 object-contain rounded-xl border-2 border-gray-200"
                />
                <button
                  onClick={clearImage}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={processImage}
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Procesando... {progress}%
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    Extraer Texto
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {text && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800">
                Texto Detectado
              </h2>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar
                  </>
                )}
              </button>
            </div>
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <pre className="whitespace-pre-wrap text-gray-800 font-mono text-sm">
                {text}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}