function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUblLikeXml(document) {
  const lines = document.lines.map(line => `
    <Line>
      <LineNo>${line.line_no}</LineNo>
      <ItemName>${escapeXml(line.item_name)}</ItemName>
      <Quantity unitCode="${escapeXml(line.unit_code)}">${line.quantity}</Quantity>
      <UnitPrice>${line.unit_price}</UnitPrice>
      <TaxPercent>${line.tax_percent}</TaxPercent>
      <LineTotal>${line.line_total}</LineTotal>
      <TaxAmount>${line.tax_amount}</TaxAmount>
      <GrandTotal>${line.grand_total}</GrandTotal>
    </Line>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<ElectronicDocument>
  <DocumentNo>${escapeXml(document.document_no)}</DocumentNo>
  <Type>${escapeXml(document.type)}</Type>
  <Status>${escapeXml(document.status)}</Status>
  <Scenario>${escapeXml(document.scenario)}</Scenario>
  <IssueDate>${escapeXml(document.issue_date.toISOString ? document.issue_date.toISOString().slice(0, 10) : document.issue_date)}</IssueDate>
  <Currency>${escapeXml(document.currency)}</Currency>
  <Supplier>
    <TaxNo>${escapeXml(document.supplier.taxNo)}</TaxNo>
    <Title>${escapeXml(document.supplier.title)}</Title>
  </Supplier>
  <Customer>
    <TaxNo>${escapeXml(document.customer.taxNo)}</TaxNo>
    <Title>${escapeXml(document.customer.title)}</Title>
  </Customer>
  <Lines>${lines}
  </Lines>
  <Totals>
    <SubTotal>${document.sub_total}</SubTotal>
    <TaxTotal>${document.tax_total}</TaxTotal>
    <GrandTotal>${document.grand_total}</GrandTotal>
  </Totals>
</ElectronicDocument>`;
}

module.exports = { buildUblLikeXml };
