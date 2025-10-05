import { Injectable } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ContractsService {
  async generateContract(data: {
    candidateName: string;
    employerName: string;
    jobTitle: string;
    gross: number;
    net: number;
  }) {
    const doc = new PDFDocument();
    const filePath = path.join(
      __dirname,
      `../../tmp/contract-${Date.now()}.pdf`,
    );
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(14).text('ГРАЖДАНСКИ ДОГОВОР', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Между ${data.employerName} и ${data.candidateName}`);
    doc.text(`Позиция: ${data.jobTitle}`);
    doc.text(`Брутно възнаграждение: ${data.gross} лв.`);
    doc.text(`Нетно възнаграждение: ${data.net} лв.`);
    doc.text(`Дата: ${new Date().toLocaleDateString('bg-BG')}`);
    doc.end();

    await new Promise((r) => stream.on('finish', r));
    return { pdfUrl: filePath };
  }
}
