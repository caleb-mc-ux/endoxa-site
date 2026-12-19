// Build fixtures/journals-sample.xlsx from journals-sheet.json, shaped like
// Google Sheets' Excel export (HYPERLINK formulas, numbers with number formats),
// so offline builds exercise the same parser as live ones.
import ExcelJS from "exceljs";
import { readFile } from "node:fs/promises";

const src = JSON.parse(await readFile(new URL("./journals-sheet.json", import.meta.url), "utf8"));
const wb = new ExcelJS.Workbook();
for (const [tab, rows] of Object.entries(src.tabs)) {
  const ws = wb.addWorksheet(tab);
  rows.forEach((row, i) => {
    row.forEach((text, j) => {
      const cell = ws.getRow(i + 1).getCell(j + 1);
      if (i >= 3 && j === 0 && src.links[text]) {
        cell.value = { formula: `HYPERLINK("${src.links[text]}","${text.replace(/"/g, '""')}")`, result: text };
      } else if (i >= 3 && /^-?\d+(\.\d+)?%$/.test(text)) {
        const dec = (text.split(".")[1] || "").replace("%", "").length;
        cell.value = Number(text.replace("%", "")) / 100;
        cell.numFmt = dec ? "0." + "0".repeat(dec) + "%" : "0%";
      } else if (i >= 3 && /^-?\d+(\.\d+)?$/.test(text)) {
        const dec = (text.split(".")[1] || "").length;
        cell.value = Number(text);
        cell.numFmt = dec ? "0." + "0".repeat(dec) : "0";
      } else if (text !== "") {
        cell.value = text;
      }
    });
  });
}
for (const [ref, text] of Object.entries(src.notes || {})) {
  const [tab, addr] = ref.split("!");
  wb.getWorksheet(tab).getCell(addr).note = text;
}
await wb.xlsx.writeFile(new URL("./journals-sample.xlsx", import.meta.url).pathname);
console.log("wrote fixtures/journals-sample.xlsx");
