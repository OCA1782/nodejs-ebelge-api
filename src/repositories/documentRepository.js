const { calculateLine } = require('../utils/money');

class DocumentRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create(input, totals, documentNo) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const documentResult = await client.query(`
        INSERT INTO documents(document_no, type, scenario, issue_date, currency, supplier, customer, notes, sub_total, tax_total, grand_total)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        RETURNING *
      `, [
        documentNo,
        input.type,
        input.scenario,
        input.issueDate,
        input.currency,
        input.supplier,
        input.customer,
        input.notes || null,
        totals.subTotal,
        totals.taxTotal,
        totals.grandTotal
      ]);

      const document = documentResult.rows[0];

      for (let i = 0; i < input.lines.length; i++) {
        const line = input.lines[i];
        const calculated = calculateLine(line);
        await client.query(`
          INSERT INTO document_lines(document_id, line_no, item_name, quantity, unit_code, unit_price, tax_percent, line_total, tax_amount, grand_total)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        `, [
          document.id,
          i + 1,
          line.itemName,
          line.quantity,
          line.unitCode,
          line.unitPrice,
          line.taxPercent,
          calculated.lineTotal,
          calculated.taxAmount,
          calculated.grandTotal
        ]);
      }

      await client.query(`
        INSERT INTO document_status_history(document_id, old_status, new_status, reason)
        VALUES($1, null, 'DRAFT', 'Document created')
      `, [document.id]);

      await client.query('COMMIT');
      return this.getById(document.id);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async list(filter) {
    const params = [];
    const where = [];

    if (filter.type) {
      params.push(filter.type);
      where.push(`type = $${params.length}`);
    }
    if (filter.status) {
      params.push(filter.status);
      where.push(`status = $${params.length}`);
    }

    params.push(filter.limit);
    const limitIndex = params.length;
    params.push(filter.offset);
    const offsetIndex = params.length;

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const result = await this.pool.query(`
      SELECT * FROM documents
      ${whereSql}
      ORDER BY created_at DESC
      LIMIT $${limitIndex} OFFSET $${offsetIndex}
    `, params);

    return result.rows;
  }

  async getById(id) {
    const documentResult = await this.pool.query('SELECT * FROM documents WHERE id = $1', [id]);
    if (documentResult.rowCount === 0) return null;

    const linesResult = await this.pool.query('SELECT * FROM document_lines WHERE document_id = $1 ORDER BY line_no', [id]);
    const historyResult = await this.pool.query('SELECT * FROM document_status_history WHERE document_id = $1 ORDER BY created_at', [id]);

    return {
      ...documentResult.rows[0],
      lines: linesResult.rows,
      status_history: historyResult.rows
    };
  }

  async markAsSent(id, integrationResult) {
    return this.changeStatus(id, 'SENT', 'Sent to integration adapter', {
      external_tracking_id: integrationResult.trackingId,
      external_response: integrationResult
    });
  }

  async markAsFailed(id, reason, integrationResult) {
    return this.changeStatus(id, 'FAILED', reason, { external_response: integrationResult || null });
  }

  async cancel(id, reason) {
    return this.changeStatus(id, 'CANCELLED', reason, { cancellation_reason: reason });
  }

  async changeStatus(id, newStatus, reason, extra = {}) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const currentResult = await client.query('SELECT status FROM documents WHERE id = $1 FOR UPDATE', [id]);
      if (currentResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return null;
      }
      const oldStatus = currentResult.rows[0].status;

      const fields = ['status = $2', 'updated_at = now()'];
      const values = [id, newStatus];
      let index = 3;

      if (extra.external_tracking_id !== undefined) {
        fields.push(`external_tracking_id = $${index++}`);
        values.push(extra.external_tracking_id);
      }
      if (extra.external_response !== undefined) {
        fields.push(`external_response = $${index++}`);
        values.push(extra.external_response);
      }
      if (extra.cancellation_reason !== undefined) {
        fields.push(`cancellation_reason = $${index++}`);
        values.push(extra.cancellation_reason);
      }

      await client.query(`UPDATE documents SET ${fields.join(', ')} WHERE id = $1`, values);
      await client.query(`
        INSERT INTO document_status_history(document_id, old_status, new_status, reason)
        VALUES($1,$2,$3,$4)
      `, [id, oldStatus, newStatus, reason]);

      await client.query('COMMIT');
      return this.getById(id);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = { DocumentRepository };
