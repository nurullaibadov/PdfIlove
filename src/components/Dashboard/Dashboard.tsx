import { useState } from "react";
import Header from "./Header";
import ToolCard from "./ToolCard";
import {
  FileText,
  Files,
  Scissors,
  Minimize2,
  Image,
  FileImage,
  FileSpreadsheet,
  Presentation,
  FileType,
} from "lucide-react";

import PdfConverter from "../Tools/PdfConverter";
import PdfMerger from "../Tools/PdfMerger";
import PdfSplitter from "../Tools/PdfSplitter";
import PdfCompressor from "../Tools/PdfCompressor";
import ImageConverter from "../Tools/ImageConverter";
import Storage from "../Storage/Storage";

type ToolType =
  | "word_to_pdf"
  | "pdf_to_word"
  | "excel_to_pdf"
  | "pdf_to_excel"
  | "ppt_to_pdf"
  | "pdf_to_ppt"
  | "merge_pdf"
  | "split_pdf"
  | "compress_pdf"
  | "pdf_to_jpg"
  | "jpg_to_pdf";

export default function Dashboard() {
  const [currentPage, setCurrentPage] = useState<"home" | "storage">("home");
  const [activeTool, setActiveTool] = useState<ToolType | null>(null);

  if (currentPage === "storage") {
    return (
      <>
        <Header onNavigate={setCurrentPage} currentPage={currentPage} />
        <Storage onBack={() => setCurrentPage("home")} />
      </>
    );
  }

  if (activeTool) {
    if (activeTool === "merge_pdf") {
      return (
        <>
          <Header onNavigate={setCurrentPage} currentPage={currentPage} />
          <PdfMerger onBack={() => setActiveTool(null)} />
        </>
      );
    }
    if (activeTool === "split_pdf") {
      return (
        <>
          <Header onNavigate={setCurrentPage} currentPage={currentPage} />
          <PdfSplitter onBack={() => setActiveTool(null)} />
        </>
      );
    }
    if (activeTool === "compress_pdf") {
      return (
        <>
          <Header onNavigate={setCurrentPage} currentPage={currentPage} />
          <PdfCompressor onBack={() => setActiveTool(null)} />
        </>
      );
    }
    if (activeTool === "pdf_to_jpg" || activeTool === "jpg_to_pdf") {
      return (
        <>
          <Header onNavigate={setCurrentPage} currentPage={currentPage} />
          <ImageConverter
            type={activeTool}
            onBack={() => setActiveTool(null)}
          />
        </>
      );
    }
    return (
      <>
        <Header onNavigate={setCurrentPage} currentPage={currentPage} />
        <PdfConverter type={activeTool} onBack={() => setActiveTool(null)} />
      </>
    );
  }

  const tools = [
    {
      icon: FileText,
      title: "Word to PDF",
      description: "Convert Word documents to PDF format",
      color: "bg-gradient-to-br from-green-500 to-green-600",
      type: "word_to_pdf" as ToolType,
    },
    {
      icon: FileType,
      title: "PDF to Word",
      description: "Convert PDF files to Word documents",
      color: "bg-gradient-to-br from-amber-600 to-amber-700",
      type: "pdf_to_word" as ToolType,
    },
    {
      icon: FileSpreadsheet,
      title: "Excel to PDF",
      description: "Convert Excel spreadsheets to PDF",
      color: "bg-gradient-to-br from-green-600 to-green-700",
      type: "excel_to_pdf" as ToolType,
    },
    {
      icon: FileSpreadsheet,
      title: "PDF to Excel",
      description: "Convert PDF files to Excel format",
      color: "bg-gradient-to-br from-amber-500 to-amber-600",
      type: "pdf_to_excel" as ToolType,
    },
    {
      icon: Presentation,
      title: "PowerPoint to PDF",
      description: "Convert presentations to PDF format",
      color: "bg-gradient-to-br from-green-700 to-green-800",
      type: "ppt_to_pdf" as ToolType,
    },
    {
      icon: Presentation,
      title: "PDF to PowerPoint",
      description: "Convert PDF to PowerPoint slides",
      color: "bg-gradient-to-br from-amber-700 to-amber-800",
      type: "pdf_to_ppt" as ToolType,
    },
    {
      icon: Files,
      title: "Merge PDF",
      description: "Combine multiple PDFs into one",
      color: "bg-gradient-to-br from-green-500 to-amber-600",
      type: "merge_pdf" as ToolType,
    },
    {
      icon: Scissors,
      title: "Split PDF",
      description: "Extract pages from PDF files",
      color: "bg-gradient-to-br from-amber-600 to-green-600",
      type: "split_pdf" as ToolType,
    },
    {
      icon: Minimize2,
      title: "Compress PDF",
      description: "Reduce PDF file size",
      color: "bg-gradient-to-br from-green-600 to-amber-700",
      type: "compress_pdf" as ToolType,
    },
    {
      icon: Image,
      title: "PDF to JPG",
      description: "Convert PDF pages to images",
      color: "bg-gradient-to-br from-amber-500 to-green-600",
      type: "pdf_to_jpg" as ToolType,
    },
    {
      icon: FileImage,
      title: "JPG to PDF",
      description: "Convert images to PDF format",
      color: "bg-gradient-to-br from-green-600 to-amber-600",
      type: "jpg_to_pdf" as ToolType,
    },
  ];

  return (
    <>
      <Header onNavigate={setCurrentPage} currentPage={currentPage} />
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              All-in-One PDF Tools
            </h1>
            <p className="text-lg text-gray-600">
              Convert, merge, split, compress, and more - all your PDF needs in
              one place
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <ToolCard
                key={tool.type}
                icon={tool.icon}
                title={tool.title}
                description={tool.description}
                color={tool.color}
                onClick={() => setActiveTool(tool.type)}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
