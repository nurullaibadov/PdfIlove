import { useState, useEffect } from 'react';
import { Download, Trash2, FileText, Loader } from 'lucide-react';
import { supabase, FileRecord } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface StorageProps {
  onBack: () => void;
}

export default function Storage({ onBack }: StorageProps) {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('files')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFiles(data || []);
    } catch (error) {
      console.error('Error loading files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (file: FileRecord) => {
    if (!user) return;

    setDeleting(file.id);

    try {
      const filePath = file.file_url.split('/').pop();
      if (filePath) {
        const fullPath = `${user.id}/${filePath}`;
        await supabase.storage.from('pdf-files').remove([fullPath]);
      }

      const { error } = await supabase.from('files').delete().eq('id', file.id);

      if (error) throw error;

      setFiles(files.filter((f) => f.id !== file.id));
    } catch (error) {
      console.error('Error deleting file:', error);
    } finally {
      setDeleting(null);
    }
  };

  const handleDownload = async (file: FileRecord) => {
    try {
      const filePath = file.file_url.split('/').pop();
      if (!filePath || !user) return;

      const fullPath = `${user.id}/${filePath}`;
      const { data, error } = await supabase.storage
        .from('pdf-files')
        .download(fullPath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getFileTypeLabel = (fileType: string) => {
    const labels: Record<string, string> = {
      word_to_pdf: 'Word → PDF',
      pdf_to_word: 'PDF → Word',
      excel_to_pdf: 'Excel → PDF',
      pdf_to_excel: 'PDF → Excel',
      ppt_to_pdf: 'PPT → PDF',
      pdf_to_ppt: 'PDF → PPT',
      merge_pdf: 'Merged PDF',
      split_pdf: 'Split PDF',
      compress_pdf: 'Compressed PDF',
      pdf_to_jpg: 'PDF → JPG',
      jpg_to_pdf: 'JPG → PDF',
    };
    return labels[fileType] || fileType;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Files</h1>
          <p className="text-gray-600">View and manage your processed files</p>
        </div>

        {files.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No files yet</h3>
            <p className="text-gray-500 mb-6">
              Your processed files will appear here
            </p>
            <button
              onClick={onBack}
              className="bg-gradient-to-r from-green-600 to-amber-700 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-amber-800 transition"
            >
              Start Converting
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Filename
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Size
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {files.map((file) => (
                    <tr key={file.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">
                            {file.filename}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {getFileTypeLabel(file.file_type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatFileSize(file.file_size)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDate(file.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => handleDownload(file)}
                            className="text-green-600 hover:text-green-800 transition"
                            title="Download"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(file)}
                            disabled={deleting === file.id}
                            className="text-red-600 hover:text-red-800 transition disabled:opacity-50"
                            title="Delete"
                          >
                            {deleting === file.id ? (
                              <Loader className="w-5 h-5 animate-spin" />
                            ) : (
                              <Trash2 className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
