// src/pages/Dashboard/PDFSidebar.tsx
import { SidebarClose, SidebarOpen } from 'lucide-react';
import PDFPreview from '../../components/PDFPreview';

interface PDFSidebarProps {
  showPDFPreview: boolean;
  showPDFSidebar: boolean;
  selectedPDF: File | null;
  pdfURL: string | null;
  onTogglePDFSidebar: () => void;
  onClosePDFPreview: () => void;
  onPDFSelect: (file: File) => void;
  onPDFTextSelection: (text: string, action: string) => void;
}

export default function PDFSidebar({
  showPDFPreview,
  showPDFSidebar,
  selectedPDF,
  pdfURL,
  onTogglePDFSidebar,
  onClosePDFPreview,
  onPDFSelect,
  onPDFTextSelection,
}: PDFSidebarProps) {
  return (
    <>
      {showPDFPreview && (
        <div className={`fixed right-0 top-16 bottom-0 w-full sm:w-96 transform transition-transform duration-300 ${showPDFSidebar ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="relative h-full">
            <button
              onClick={onTogglePDFSidebar}
              className="absolute -left-10 top-1/2 transform -translate-y-1/2 bg-white dark:bg-gray-800 p-3 rounded-l-xl border border-r-0 border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {showPDFSidebar ? <SidebarClose className="h-5 w-5" /> : <SidebarOpen className="h-5 w-5" />}
            </button>
            <PDFPreview
              onClose={onClosePDFPreview}
              onFileSelect={onPDFSelect}
              selectedFile={selectedPDF}
              pdfURL={pdfURL}
              onSendSelectedText={onPDFTextSelection}
            />
          </div>
        </div>
      )}
    </>
  );
}
