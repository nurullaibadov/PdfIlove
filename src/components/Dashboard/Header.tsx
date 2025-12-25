import { useAuth } from '../../contexts/AuthContext';
import { FileText, LogOut, FolderOpen } from 'lucide-react';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
  const { user, signOut } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-green-600 to-amber-700 p-2 rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-amber-700 bg-clip-text text-transparent">
              PDF Tools Pro
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => onNavigate('storage')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                currentPage === 'storage'
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span className="font-medium">My Files</span>
            </button>

            <button
              onClick={() => onNavigate('home')}
              className={`px-4 py-2 rounded-lg transition font-medium ${
                currentPage === 'home'
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Tools
            </button>

            <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
              <span className="text-sm text-gray-600">{user?.email}</span>
              <button
                onClick={signOut}
                className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
