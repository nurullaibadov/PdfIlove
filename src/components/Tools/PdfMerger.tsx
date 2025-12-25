import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Download, Loader, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface PdfMergerProps {
  onBack: () => void;
}

export default function PdfMerger({ onBack }: PdfMergerProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [merging, setMerging] = useState(false);
  const [mergedUrl, setMergedUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles([...files, ...selectedFiles]);
      setError('');
      setMergedUrl(null);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleMerge = async () => {
    if (files.length < 2 || !user) {
      setError('Please select at least 2 PDF files to merge');
      return;
    }

    setMerging(true);
    setError('');

    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`file${index}`, file);
      });
      formData.append('fileCount', files.length.toString());

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/merge-pdf`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error('Merge failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setMergedUrl(url);

      const fileName = `merged_${Date.now()}.pdf`;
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
          file_type: 'merge_pdf',
          file_url: urlData.publicUrl,
          file_size: blob.size,
        });
      }
    } catch (err) {
      setError('Merge failed. Please try again.');
      console.error(err);
    } finally {
      setMerging(false);
    }
  };

  const handleDownload = () => {
    if (mergedUrl) {
      const a = document.createElement('a');
      a.href = mergedUrl;
      a.download = `merged_${Date.now()}.pdf`;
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
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Merge PDF Files</h2>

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
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 rounded-xl p-12 hover:border-green-500 transition-colors"
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 font-medium">Click to select PDF files</p>
                <p className="text-sm text-gray-500 mt-2">Select multiple PDF files to merge</p>
              </button>
            </div>

            {files.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700">Selected Files ({files.length})</h3>
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                  >
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <button
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {files.length >= 2 && !mergedUrl && (
              <button
                onClick={handleMerge}
                disabled={merging}
                className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-amber-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {merging ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Merging PDFs...</span>
                  </>
                ) : (
                  <span>Merge PDFs</span>
                )}
              </button>
            )}

            {mergedUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <p className="text-green-800 font-medium mb-4">PDFs merged successfully!</p>
                <button
                  onClick={handleDownload}
                  className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-amber-800 transition flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download Merged PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
