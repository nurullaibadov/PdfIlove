import { serve } from "https://deno.land/std@0.201.0/http/server.ts";

const PDFCO_API_KEY =
  "com_UNXcZQHrrWKLc4MAT3OqqL7TBRJaiozLXm3alNGcPtEV5XA6pubde5oarS6HAzYw"; // Senin PDF.co API key
const API_BASE = "https://api.pdf.co/v1";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const tool = formData.get("tool") as string;

    if (!file || !tool) {
      return new Response(JSON.stringify({ error: "Missing file or tool" }), {
        status: 400,
      });
    }

    // PDF.co endpoint ve output extension
    let endpoint = "";
    let outputExt = "";
    switch (tool) {
      case "word_to_pdf":
        endpoint = "/pdf/convert/from/doc";
        outputExt = "pdf";
        break;
      case "pdf_to_word":
        endpoint = "/pdf/convert/to/doc";
        outputExt = "docx";
        break;
      case "excel_to_pdf":
        endpoint = "/pdf/convert/from/xls";
        outputExt = "pdf";
        break;
      case "pdf_to_excel":
        endpoint = "/pdf/convert/to/xls";
        outputExt = "xlsx";
        break;
      case "ppt_to_pdf":
        endpoint = "/pdf/convert/from/ppt";
        outputExt = "pdf";
        break;
      case "pdf_to_ppt":
        endpoint = "/pdf/convert/to/ppt";
        outputExt = "pptx";
        break;
      default:
        return new Response(JSON.stringify({ error: "Invalid tool" }), {
          status: 400,
        });
    }

    // PDF.co’ya gönder
    const apiForm = new FormData();
    apiForm.append("file", file);

    const apiRes = await fetch(API_BASE + endpoint, {
      method: "POST",
      headers: { "x-api-key": PDFCO_API_KEY },
      body: apiForm,
    });

    const json = await apiRes.json();
    if (!json.url)
      return new Response(JSON.stringify({ error: "Conversion failed" }), {
        status: 500,
      });

    // API’den dosyayı indir
    const fileRes = await fetch(json.url);
    const blob = await fileRes.blob();

    return new Response(blob, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${
          file.name.split(".")[0]
        }.${outputExt}"`,
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
});
