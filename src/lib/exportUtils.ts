import { Paper } from "../types";

export function convertToBibTeX(papers: Paper[]): string {
  return papers.map((p, idx) => {
    // Generate a citation key e.g., author2026
    const authorPart = p.authors 
      ? p.authors.split(/,|\s/)[0].replace(/[^a-zA-Z]/g, "") 
      : "author";
    const key = `${authorPart.toLowerCase()}${p.year || "2026"}_${idx + 1}`;
    return `@article{${key},
  title = {${p.title.replace(/[{}]/g, "")}},
  author = {${p.authors || "Unknown"}},
  journal = {${p.journal || "Unknown"}},
  year = {${p.year || "2026"}},
  doi = {${p.doi || ""}},
  abstract = {${p.abstract.replace(/[{}]/g, "")}}
}`;
  }).join("\n\n");
}

export function convertToRIS(papers: Paper[]): string {
  return papers.map((p) => {
    let ris = "TY  - JOUR\n";
    ris += `TI  - ${p.title}\n`;
    if (p.authors) {
      // Split authors by common delimiters and write AU lines
      const authorsList = p.authors.split(/,|and|\bet al\b/i);
      authorsList.forEach(auth => {
        const trimmed = auth.trim();
        if (trimmed) {
          ris += `AU  - ${trimmed}\n`;
        }
      });
    }
    if (p.journal) ris += `JO  - ${p.journal}\n`;
    if (p.year) ris += `PY  - ${p.year}\n`;
    if (p.doi) ris += `DO  - ${p.doi}\n`;
    if (p.abstract) ris += `AB  - ${p.abstract.replace(/\n/g, " ")}\n`;
    ris += "ER  - \n"; // End of Record
    return ris;
  }).join("\n");
}

export function convertToCSV(papers: Paper[]): string {
  const headers = ["Title", "Authors", "Journal", "Year", "DOI", "Abstract", "Screening Status"];
  const rows = papers.map(p => [
    p.title,
    p.authors,
    p.journal,
    p.year,
    p.doi || "",
    p.abstract,
    p.titleAbstractDecision
  ]);
  
  const escapeCSV = (val: string) => {
    const escaped = val.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map(row => row.map(escapeCSV).join(","))
  ].join("\n");

  return csvContent;
}

export function convertToJSON(papers: Paper[]): string {
  return JSON.stringify(papers, null, 2);
}

export function convertExtractionToCSV(papers: Paper[], fields: { id: string; name: string }[]): string {
  const headers = ["Paper Title", "Authors", "Year", "Journal", "DOI", ...fields.map(f => f.name)];
  const rows = papers.map(p => [
    p.title,
    p.authors,
    p.year,
    p.journal,
    p.doi || "",
    ...fields.map(f => p.extractedData?.[f.name] || "Not Extracted")
  ]);

  const escapeCSV = (val: string) => {
    const escaped = (val || "").replace(/"/g, '""');
    return `"${escaped}"`;
  };

  return [
    headers.map(escapeCSV).join(","),
    ...rows.map(row => row.map(escapeCSV).join(","))
  ].join("\n");
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
