import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Download, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface PdfCompressorProps {
  onBack: () => void;
}

export default function PdfCompressor({ onBack }: PdfCompressorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setOriginalSize(selectedFile.size);
      setError('');
      setCompressedUrl(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleCompress = async () => {
    if (!file || !user) return;

    setCompressing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/compress-pdf`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error('Compression failed');
      }

      const blob = await response.blob();
      setCompressedSize(blob.size);
      const url = URL.createObjectURL(blob);
      setCompressedUrl(url);

      const fileName = `compressed_${Date.now()}.pdf`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('pdf-files')
        .upload(filePath, blob);

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from('pdf-files')
          .getPublicUrl(filePath);

        await supabase.from('files').insert({
          user_id: user.id,
          filename: fileName,
          file_type: 'compress_pdf',
          file_url: urlData.publicUrl,
          file_size: blob.size,
        });
      }
    } catch (err) {
      setError('Compression failed. Please try again.');
      console.error(err);
    } finally {
      setCompressing(false);
    }
  };

  const handleDownload = () => {
    if (compressedUrl) {
      const a = document.createElement('a');
      a.href = compressedUrl;
      a.download = `compressed_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const compressionRatio =
    originalSize && compressedSize
      ? Math.round(((originalSize - compressedSize) / originalSize) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 py-12">
      <div className="max-w-3xl mx-auto px-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 mb-8 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Tools</span>
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Compress PDF</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 rounded-xl p-12 hover:border-green-500 transition-colors"
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 font-medium">
                  {file ? file.name : 'Click to select a PDF file'}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {file ? `Size: ${formatFileSize(originalSize)}` : 'Select a PDF file to compress'}
                </p>
              </button>
            </div>

            {file && !compressedUrl && (
              <button
                onClick={handleCompress}
                disabled={compressing}
                className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-amber-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {compressing ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Compressing PDF...</span>
                  </>
                ) : (
                  <span>Compress PDF</span>
                )}
              </button>
            )}

            {compressedUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 space-y-4">
                <p className="text-green-800 font-medium">PDF compressed successfully!</p>

                <div className="bg-white rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Original size:</span>
                    <span className="font-semibold">{formatFileSize(originalSize)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Compressed size:</span>
                    <span className="font-semibold">{formatFileSize(compressedSize)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t">
                    <span className="text-gray-600">Space saved:</span>
                    <span className="font-semibold text-green-600">{compressionRatio}%</span>
                  </div>
                </div>

                <button
                  onClick={handleDownload}
                  className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-amber-800 transition flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download Compressed PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
