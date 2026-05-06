const { randomUUID } = require('uuid');

const prefixByType = {
  E_FATURA: 'EF',
  E_ARSIV: 'EA',
  E_ADISYON: 'AD',
  E_SMM: 'SM',
  E_MM: 'MM'
};

function generateDocumentNo(type) {
  const prefix = prefixByType[type] || 'EB';
  const year = new Date().getFullYear();
  const randomPart = randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase();
  return `${prefix}${year}${randomPart}`;
}

module.exports = { generateDocumentNo };
