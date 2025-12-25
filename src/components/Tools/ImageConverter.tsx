import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Download, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ImageConverterProps {
  type: 'pdf_to_jpg' | 'jpg_to_pdf';
  onBack: () => void;
}

export default function ImageConverter({ type, onBack }: ImageConverterProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [converting, setConverting] = useState(false);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const isPdfToJpg = type === 'pdf_to_jpg';

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles(isPdfToJpg ? [selectedFiles[0]] : selectedFiles);
      setError('');
      setConvertedUrl(null);
    }
  };

  const handleConvert = async () => {
    if (files.length === 0 || !user) return;

    setConverting(true);
    setError('');

    try {
      const formData = new FormData();

      if (isPdfToJpg) {
        formData.append('file', files[0]);
      } else {
        files.forEach((file, index) => {
          formData.append(`file${index}`, file);
        });
        formData.append('fileCount', files.length.toString());
      }

      const endpoint = isPdfToJpg ? 'pdf-to-image' : 'image-to-pdf';

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${endpoint}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error('Conversion failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setConvertedUrl(url);

      const extension = isPdfToJpg ? 'zip' : 'pdf';
      const fileName = `converted_${Date.now()}.${extension}`;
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
          file_type: type,
          file_url: urlData.publicUrl,
          file_size: blob.size,
        });
      }
    } catch (err) {
      setError('Conversion failed. Please try again.');
      console.error(err);
    } finally {
      setConverting(false);
    }
  };

  const handleDownload = () => {
    if (convertedUrl) {
      const extension = isPdfToJpg ? 'zip' : 'pdf';
      const a = document.createElement('a');
      a.href = convertedUrl;
      a.download = `converted_${Date.now()}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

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
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            {isPdfToJpg ? 'PDF to JPG' : 'JPG to PDF'}
          </h2>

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
                accept={isPdfToJpg ? '.pdf' : 'image/*,.jpg,.jpeg,.png'}
                multiple={!isPdfToJpg}
                onChange={handleFileSelect}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 rounded-xl p-12 hover:border-green-500 transition-colors"
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 font-medium">
                  {files.length > 0
                    ? `${files.length} file${files.length > 1 ? 's' : ''} selected`
                    : 'Click to select files'}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {isPdfToJpg
                    ? 'Select a PDF file to convert to images'
                    : 'Select image files to convert to PDF'}
                </p>
              </button>
            </div>

            {files.length > 0 && !convertedUrl && (
              <button
                onClick={handleConvert}
                disabled={converting}
                className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-amber-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {converting ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Converting...</span>
                  </>
                ) : (
                  <span>Convert Now</span>
                )}
              </button>
            )}

            {convertedUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <p className="text-green-800 font-medium mb-4">Conversion successful!</p>
                {isPdfToJpg && (
                  <p className="text-sm text-gray-600 mb-4">
                    Your images are ready in a ZIP file
                  </p>
                )}
                <button
                  onClick={handleDownload}
                  className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-amber-800 transition flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download {isPdfToJpg ? 'Images (ZIP)' : 'PDF'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
