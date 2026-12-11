import * as XLSX from "xlsx-js-style";

type ExcelColumn<T> = {
  header: string;
  key: keyof T;
  width?: number;
  align?: "left" | "right" | "center";
  format?: "number";
};

type ExcelSheet<T> = {
  sheetName: string;
  data: T[];
  columns: ExcelColumn<T>[];
  title?: string;
  subtitle?: string;
  totalRow?: Partial<Record<string, unknown>>;
};

type ExportExcelOptions<T> = {
  fileName: string;
  sheets: ExcelSheet<T>[];
};

type CellStyle = Record<string, unknown>;

const border = {
  top: { style: "thin", color: { rgb: "C6CBD1" } },
  bottom: { style: "thin", color: { rgb: "C6CBD1" } },
  left: { style: "thin", color: { rgb: "C6CBD1" } },
  right: { style: "thin", color: { rgb: "C6CBD1" } },
};

const titleStyle: CellStyle = {
  font: { name: "Calibri", sz: 14, bold: true, color: { rgb: "FFFFFF" } },
  fill: { fgColor: { rgb: "1F4E78" } },
  alignment: { horizontal: "center", vertical: "center" },
};

const subtitleStyle: CellStyle = {
  font: { name: "Calibri", sz: 10, italic: true, color: { rgb: "1F2937" } },
  fill: { fgColor: { rgb: "DCE6F1" } },
  alignment: { horizontal: "center", vertical: "center" },
};

const headerStyle: CellStyle = {
  font: { name: "Calibri", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
  fill: { fgColor: { rgb: "2F75B5" } },
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  border,
};

function dataStyle(align: "left" | "right" | "center", isNumber: boolean): CellStyle {
  return {
    font: { name: "Calibri", sz: 10, color: { rgb: "111827" } },
    alignment: { horizontal: align, vertical: "center" },
    border,
    ...(isNumber ? { numFmt: "#,##0" } : {}),
  };
}

function totalStyle(align: "left" | "right" | "center", isNumber: boolean): CellStyle {
  return {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "111827" } },
    fill: { fgColor: { rgb: "E8F5E9" } },
    alignment: { horizontal: align, vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "6B7280" } },
      bottom: { style: "medium", color: { rgb: "6B7280" } },
      left: { style: "thin", color: { rgb: "C6CBD1" } },
      right: { style: "thin", color: { rgb: "C6CBD1" } },
    },
    ...(isNumber ? { numFmt: "#,##0" } : {}),
  };
}

function setCell(
  worksheet: XLSX.WorkSheet,
  row: number,
  col: number,
  value: unknown,
  style: CellStyle,
) {
  const ref = XLSX.utils.encode_cell({ r: row, c: col });
  const isNumber = typeof value === "number";
  worksheet[ref] = {
    t: isNumber ? "n" : "s",
    v: value ?? "",
    s: style,
  } as XLSX.CellObject;
}

export function exportToExcel<T extends Record<string, unknown>>({
  fileName,
  sheets,
}: ExportExcelOptions<T>) {
  const workbook = XLSX.utils.book_new();

  sheets.forEach((sheet) => {
    const hasTitle = Boolean(sheet.title);
    const hasSubtitle = Boolean(sheet.subtitle);
    const metaRows = (hasTitle ? 1 : 0) + (hasSubtitle ? 1 : 0) + (hasTitle || hasSubtitle ? 1 : 0);
    const headerRowIndex = metaRows;
    const dataStartIndex = headerRowIndex + 1;
    const totalRowIndex = sheet.totalRow ? dataStartIndex + sheet.data.length : -1;
    const lastRowIndex = sheet.totalRow ? totalRowIndex : dataStartIndex + sheet.data.length - 1;
    const lastCol = Math.max(sheet.columns.length - 1, 0);

    const worksheet: XLSX.WorkSheet = {};

    if (hasTitle) {
      setCell(worksheet, 0, 0, sheet.title, titleStyle);
      for (let c = 1; c <= lastCol; c++) {
        setCell(worksheet, 0, c, "", titleStyle);
      }
    }

    if (hasSubtitle) {
      const row = hasTitle ? 1 : 0;
      setCell(worksheet, row, 0, sheet.subtitle, subtitleStyle);
      for (let c = 1; c <= lastCol; c++) {
        setCell(worksheet, row, c, "", subtitleStyle);
      }
    }

    sheet.columns.forEach((column, colIndex) => {
      setCell(worksheet, headerRowIndex, colIndex, column.header, headerStyle);
    });

    sheet.data.forEach((item, rowOffset) => {
      const rowIndex = dataStartIndex + rowOffset;
      sheet.columns.forEach((column, colIndex) => {
        const value = item[column.key];
        const isNumber = column.format === "number" || typeof value === "number";
        const align = column.align ?? (isNumber ? "right" : "left");
        setCell(worksheet, rowIndex, colIndex, value as unknown, dataStyle(align, isNumber));
      });
    });

    if (sheet.totalRow) {
      sheet.columns.forEach((column, colIndex) => {
        const raw = sheet.totalRow?.[column.header];
        const value = raw ?? (colIndex === 0 ? "TOTAL" : "");
        const isNumber = typeof value === "number";
        const align = column.align ?? (isNumber ? "right" : colIndex === 0 ? "left" : "right");
        setCell(worksheet, totalRowIndex, colIndex, value as unknown, totalStyle(align, isNumber));
      });
    }

    worksheet["!ref"] = XLSX.utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: Math.max(lastRowIndex, headerRowIndex), c: lastCol },
    });

    worksheet["!cols"] = sheet.columns.map((column) => ({
      wch: column.width ?? 15,
    }));

    const merges: XLSX.Range[] = [];
    if (hasTitle) {
      merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } });
    }
    if (hasSubtitle) {
      const row = hasTitle ? 1 : 0;
      merges.push({ s: { r: row, c: 0 }, e: { r: row, c: lastCol } });
    }
    if (merges.length > 0) worksheet["!merges"] = merges;

    worksheet["!autofilter"] = {
      ref: XLSX.utils.encode_range({
        s: { r: headerRowIndex, c: 0 },
        e: { r: Math.max(lastRowIndex, headerRowIndex), c: lastCol },
      }),
    };

    (worksheet as XLSX.WorkSheet & { "!freeze"?: unknown })["!freeze"] = {
      xSplit: 0,
      ySplit: dataStartIndex,
      topLeftCell: XLSX.utils.encode_cell({ r: dataStartIndex, c: 0 }),
      activePane: "bottomLeft",
      state: "frozen",
    };

    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.sheetName.slice(0, 31));
  });

  XLSX.writeFile(
    workbook,
    fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`,
  );
}
