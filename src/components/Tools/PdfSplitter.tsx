import { useState, useRef } from 'react';
import { ArrowLeft, Upload, Download, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface PdfSplitterProps {
  onBack: () => void;
}

export default function PdfSplitter({ onBack }: PdfSplitterProps) {
  const [file, setFile] = useState<File | null>(null);
  const [pageRange, setPageRange] = useState('');
  const [splitting, setSplitting] = useState(false);
  const [splitUrl, setSplitUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setSplitUrl(null);
    }
  };

  const handleSplit = async () => {
    if (!file || !user || !pageRange) {
      setError('Please select a file and specify page range');
      return;
    }

    setSplitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('pageRange', pageRange);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/split-pdf`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error('Split failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setSplitUrl(url);

      const fileName = `split_${Date.now()}.pdf`;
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
          file_type: 'split_pdf',
          file_url: urlData.publicUrl,
          file_size: blob.size,
        });
      }
    } catch (err) {
      setError('Split failed. Please try again.');
      console.error(err);
    } finally {
      setSplitting(false);
    }
  };

  const handleDownload = () => {
    if (splitUrl) {
      const a = document.createElement('a');
      a.href = splitUrl;
      a.download = `split_${Date.now()}.pdf`;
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
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Split PDF</h2>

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
                <p className="text-sm text-gray-500 mt-2">Select a PDF file to split</p>
              </button>
            </div>

            {file && (
              <div>
                <label htmlFor="pageRange" className="block text-sm font-medium text-gray-700 mb-2">
                  Page Range (e.g., "1-3" or "1,3,5")
                </label>
                <input
                  id="pageRange"
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="1-5 or 1,3,5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Enter page numbers separated by commas, or a range with a dash
                </p>
              </div>
            )}

            {file && pageRange && !splitUrl && (
              <button
                onClick={handleSplit}
                disabled={splitting}
                className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-amber-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {splitting ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Splitting PDF...</span>
                  </>
                ) : (
                  <span>Split PDF</span>
                )}
              </button>
            )}

            {splitUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <p className="text-green-800 font-medium mb-4">PDF split successfully!</p>
                <button
                  onClick={handleDownload}
                  className="w-full bg-gradient-to-r from-green-600 to-amber-700 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-amber-800 transition flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download Split PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
