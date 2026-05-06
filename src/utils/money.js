function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function calculateLine(line) {
  const quantity = Number(line.quantity);
  const unitPrice = Number(line.unitPrice);
  const taxPercent = Number(line.taxPercent ?? 20);

  const lineTotal = round2(quantity * unitPrice);
  const taxAmount = round2(lineTotal * taxPercent / 100);
  const grandTotal = round2(lineTotal + taxAmount);

  return { lineTotal, taxAmount, grandTotal };
}

function calculateTotals(lines) {
  return lines.reduce((acc, line) => {
    const calculated = calculateLine(line);
    acc.subTotal = round2(acc.subTotal + calculated.lineTotal);
    acc.taxTotal = round2(acc.taxTotal + calculated.taxAmount);
    acc.grandTotal = round2(acc.grandTotal + calculated.grandTotal);
    return acc;
  }, { subTotal: 0, taxTotal: 0, grandTotal: 0 });
}

module.exports = { round2, calculateLine, calculateTotals };
