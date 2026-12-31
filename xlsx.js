/* Minimal OOXML .xlsx writer. Creates a genuine Excel workbook without external libraries. */
(function () {
  'use strict';
  const encoder = new TextEncoder();

  function xmlEscape(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function colName(index) {
    let name = '';
    let n = index + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      name = String.fromCharCode(65 + rem) + name;
      n = Math.floor((n - 1) / 26);
    }
    return name;
  }
  function cellXml(value, ref, isHeader = false) {
    const style = isHeader ? ' s="1"' : '';
    if (typeof value === 'number' && Number.isFinite(value)) {
      return `<c r="${ref}"${style} t="n"><v>${value}</v></c>`;
    }
    return `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
  }
  function worksheetXml(rows) {
    const safeRows = rows.length ? rows : [['No data']];
    const sheetData = safeRows.map((row, r) => {
      const cells = row.map((value, c) => cellXml(value, `${colName(c)}${r + 1}`, r === 0)).join('');
      return `<row r="${r + 1}"${r === 0 ? ' ht="24" customHeight="1"' : ''}>${cells}</row>`;
    }).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><sheetData>${sheetData}</sheetData><autoFilter ref="A1:${colName(Math.max(0, safeRows[0].length - 1))}${safeRows.length}"/><pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/></worksheet>`;
  }

  function makeSheets(state) {
    const accounts = state.accounts || [];
    const categories = state.categories || [];
    const transactions = [...(state.transactions || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.createdAt).localeCompare(String(b.createdAt)));
    const accountById = new Map(accounts.map((a) => [a.id, a]));
    const categoryById = new Map(categories.map((c) => [c.id, c]));
    const money = (paise) => Number((Number(paise || 0) / 100).toFixed(2));
    const methods = ['UPI', 'Credit Card', 'Debit Card', 'Cash', 'Bank Transfer'];

    const transactionRows = [[
      'Transaction ID', 'Date', 'Type', 'Purpose', 'Category', 'Amount (INR)',
      'Payment Method', 'UPI Funding Type', 'Account', 'From Account', 'To Account', 'Notes', 'Last Updated'
    ]];
    transactions.forEach((t) => {
      const account = accountById.get(t.accountId);
      const from = accountById.get(t.fromAccountId);
      const to = accountById.get(t.toAccountId);
      const category = categoryById.get(t.categoryId);
      transactionRows.push([
        t.id, t.date || '', t.type || '', t.purpose || '', category?.name || t.categoryName || '',
        money(t.amountPaise), t.paymentMethod || '', t.fundingType || '', account?.name || '',
        from?.name || '', to?.name || '', t.notes || '', t.updatedAt || t.createdAt || ''
      ]);
    });

    const accountRows = [['Account ID', 'Account Name', 'Issuer / Bank', 'Account Type', 'Active']];
    accounts.forEach((a) => accountRows.push([a.id, a.name, a.issuer || '', a.type, a.active ? 'Yes' : 'No']));
    const categoryRows = [['Category ID', 'Category Name', 'Transaction Type', 'Active']];
    categories.forEach((c) => categoryRows.push([c.id, c.name, c.type, c.active ? 'Yes' : 'No']));

    const months = new Map();
    const paymentTotals = new Map(methods.map((m) => [m, 0]));
    const categoryTotals = new Map();
    const cardPurchases = new Map();
    const cardRepayments = new Map();
    const years = new Map();
    transactions.forEach((t) => {
      const month = String(t.date || '').slice(0, 7);
      const year = String(t.date || '').slice(0, 4);
      if (!months.has(month)) months.set(month, { income: 0, expense: 0 });
      if (!years.has(year)) years.set(year, { income: 0, expense: 0 });
      const amount = Number(t.amountPaise || 0);
      if (t.type === 'expense') {
        months.get(month).expense += amount;
        years.get(year).expense += amount;
        paymentTotals.set(t.paymentMethod || 'Other', (paymentTotals.get(t.paymentMethod || 'Other') || 0) + amount);
        const cName = categoryById.get(t.categoryId)?.name || t.categoryName || 'Uncategorized';
        categoryTotals.set(cName, (categoryTotals.get(cName) || 0) + amount);
        const linkedAccount = accountById.get(t.accountId);
        if (linkedAccount?.type === 'credit') cardPurchases.set(linkedAccount.id, (cardPurchases.get(linkedAccount.id) || 0) + amount);
      } else if (t.type === 'income') {
        months.get(month).income += amount;
        years.get(year).income += amount;
      } else if (t.type === 'transfer') {
        const target = accountById.get(t.toAccountId);
        if (target?.type === 'credit') cardRepayments.set(target.id, (cardRepayments.get(target.id) || 0) + amount);
      }
    });

    const monthRows = [['Month', 'Income (INR)', 'Expenses (INR)', 'Net (INR)']];
    [...months.entries()].sort((a, b) => a[0].localeCompare(b[0])).forEach(([month, values]) => monthRows.push([month, money(values.income), money(values.expense), money(values.income - values.expense)]));
    const yearRows = [['Year', 'Income (INR)', 'Expenses (INR)', 'Net (INR)']];
    [...years.entries()].sort((a, b) => a[0].localeCompare(b[0])).forEach(([year, values]) => yearRows.push([year, money(values.income), money(values.expense), money(values.income - values.expense)]));
    const paymentRows = [['Payment Method', 'Total Expenses (INR)']];
    [...paymentTotals.entries()].forEach(([method, amount]) => { if (amount) paymentRows.push([method, money(amount)]); });
    const categoryRowsSummary = [['Category', 'Total Expenses (INR)']];
    [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]).forEach(([name, amount]) => categoryRowsSummary.push([name, money(amount)]));
    const cardRows = [['Credit Card', 'Purchases (INR)', 'Repayments (INR)', 'Estimated Outstanding (INR)']];
    accounts.filter((a) => a.type === 'credit').forEach((a) => {
      const purchases = cardPurchases.get(a.id) || 0;
      const repayments = cardRepayments.get(a.id) || 0;
      cardRows.push([a.name, money(purchases), money(repayments), money(purchases - repayments)]);
    });

    return [
      ['Transactions', transactionRows], ['Accounts', accountRows], ['Categories', categoryRows],
      ['Monthly Summary', monthRows], ['Payment Summary', paymentRows],
      ['Category Summary', categoryRowsSummary], ['Yearly Summary', yearRows], ['Card Summary', cardRows]
    ];
  }

  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
    return table;
  })();
  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function dosDateTime(date) {
    const d = date || new Date();
    const time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | (Math.floor(d.getSeconds() / 2) & 31);
    const day = ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    return { time, date: day };
  }
  function concatBytes(chunks) {
    const size = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const output = new Uint8Array(size);
    let offset = 0;
    chunks.forEach((chunk) => { output.set(chunk, offset); offset += chunk.length; });
    return output;
  }
  function zipStore(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const stamp = dosDateTime(new Date());
    files.forEach((file) => {
      const name = encoder.encode(file.name);
      const data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data;
      const crc = crc32(data);
      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, stamp.time, true);
      lv.setUint16(12, stamp.date, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      local.set(name, 30);
      localParts.push(local, data);

      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, stamp.time, true);
      cv.setUint16(14, stamp.date, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.set(name, 46);
      centralParts.push(central);
      offset += local.length + data.length;
    });
    const centralBytes = concatBytes(centralParts);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralBytes.length, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);
    return concatBytes([...localParts, centralBytes, end]);
  }

  async function buildWorkbook(state) {
    const sheets = makeSheets(state);
    const contentOverrides = sheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('');
    const workbookSheets = sheets.map(([name], index) => `<sheet name="${xmlEscape(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join('');
    const rels = sheets.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('');
    const files = [
      { name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${contentOverrides}</Types>` },
      { name: '_rels/.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${workbookSheets}</sheets></workbook>` },
      { name: 'xl/_rels/workbook.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
      { name: 'xl/styles.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0D3B36"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>` }
    ];
    sheets.forEach(([name, rows], index) => files.push({ name: `xl/worksheets/sheet${index + 1}.xml`, data: worksheetXml(rows) }));
    const bytes = zipStore(files);
    return new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  window.ExpenseXlsx = { buildWorkbook };
})();

