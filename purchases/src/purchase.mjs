// One purchase order line, one receipt and one supplier invoice.
// All money values use hundredths of ALL. Tax rates use basis points.
function integer(n, min = 0, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(n) || n < min || n > max) throw RangeError('Vlerë numerike e pavlefshme.');
  return n;
}
function key(s) {
  if (typeof s !== 'string' || !s.trim()) throw Error('Mungon referenca e dokumentit.');
  return s.trim();
}
function entry(debit, credit, amount) {
  return { debit, credit, amount };
}
export function assess({order, receipt, invoice, paid = 0}) {
  for (const doc of [order, receipt, invoice]) key(doc.id);
  integer(order.qty, 1);
  integer(receipt.qty);
  integer(invoice.qty, 1);
  integer(order.unit, 1);
  integer(invoice.unit, 1);
  integer(invoice.taxBps, 0, 10000);
  const net = integer(invoice.qty * invoice.unit, 1);
  const tax = Number((BigInt(net) * BigInt(invoice.taxBps) + 5000n) / 10000n);
  const total = integer(net + tax);
  const balance = total - integer(paid, 0, total);
  const differences = [];
  const check = (label, a, b, c) => {
    if (a !== b || a !== c) differences.push(label);
  };
  check('Urdhri', key(order.id), key(receipt.orderId), key(invoice.orderId));
  check('Furnitori', ...[order,receipt,invoice].map(d => key(d.supplier)));
  check('Artikulli', ...[order,receipt,invoice].map(d => key(d.item)));
  check('Sasia', order.qty, receipt.qty, invoice.qty);
  if (order.unit !== invoice.unit) differences.push('Çmimi');
  const matched = differences.length === 0;
  const postings = matched ? [entry('Mallra', 'Furnitorë', net)] : [];
  if (matched && tax) postings.push(entry('TVSH e zbritshme', 'Furnitorë', tax));
  return {
    net, tax, total, balance, differences, postings,
    status: !balance ? 'Paguar' : paid ? 'Paguar pjesërisht' : 'Papaguar',
    canPay: matched && balance > 0
  };
}
// Pure preview, never sends an order to a bank or changes inventory.
export function previewPayment(documents, amount, account = 'Banka') {
  const review = assess(documents);
  if (!review.canPay) throw Error('Pagesa është e bllokuar.');
  if (!['Arka','Banka'].includes(account)) throw Error('Mjet pagese i pavlefshëm.');
  integer(amount, 1, review.balance);
  const updated = assess({...documents, paid: (documents.paid ?? 0) + amount});
  return {updated, payment:entry('Furnitorë', account, amount)};
}
