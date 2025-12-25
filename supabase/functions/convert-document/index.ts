export type ToolType =
  | "word_to_pdf"
  | "pdf_to_word"
  | "excel_to_pdf"
  | "pdf_to_excel"
  | "ppt_to_pdf"
  | "pdf_to_ppt";

export async function convertFile(file: File, tool: ToolType) {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("tool", tool);

    const res = await fetch("/functions/convert", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Conversion failed");

    const blob = await res.blob();
    const a = document.createElement("a");
    let ext = "";
    switch (tool) {
      case "word_to_pdf":
        ext = "pdf";
        break;
      case "pdf_to_word":
        ext = "docx";
        break;
      case "excel_to_pdf":
        ext = "pdf";
        break;
      case "pdf_to_excel":
        ext = "xlsx";
        break;
      case "ppt_to_pdf":
        ext = "pdf";
        break;
      case "pdf_to_ppt":
        ext = "pptx";
        break;
    }
    a.href = URL.createObjectURL(blob);
    a.download = file.name.split(".")[0] + "." + ext;
    a.click();
    URL.revokeObjectURL(a.href);

    return true;
  } catch (err) {
    console.error("Conversion error:", err);
    return false;
  }
}
