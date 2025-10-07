import { Injectable, InternalServerErrorException } from '@nestjs/common';
import puppeteer from 'puppeteer';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

function required(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

const BUCKET = required('S3_BUCKET');

const s3 = new S3Client({
  endpoint: required('S3_ENDPOINT'), // без /bucket накрая
  region: process.env.S3_REGION ?? 'auto',
  credentials: {
    accessKeyId: required('S3_ACCESS_KEY_ID'),
    secretAccessKey: required('S3_SECRET_ACCESS_KEY'),
  },
  forcePathStyle: true, // важно за R2
});

@Injectable()
export class ContractsService {
  async generateHTML(data: any) {
    const date = new Date().toLocaleDateString('bg-BG');
    return `
      <html><head><meta charset="utf-8"><style>
        body{font-family: Arial, sans-serif; line-height:1.5; padding:32px;}
        h1{text-align:center;}
        .row{margin:8px 0;}
      </style></head><body>
      <h1>ГРАЖДАНСКИ ДОГОВОР</h1>
      <div class="row">Дата: ${date}</div>
      <div class="row">Възложител: ${data.employerName}</div>
      <div class="row">Изпълнител: ${data.candidateName}</div>
      <div class="row">Предмет: ${data.jobTitle}</div>
      <div class="row">Възнаграждение (брутно): ${data.gross} лв.</div>
      <div class="row">Нетно (информативно): ${data.net} лв. (НПР ${Math.round(
        data.npr * 100,
      )}%, данък ${Math.round((data.taxRate || 0.1) * 100)}%)</div>
      <hr/><small>Шаблон v1.0 • Съгласия и политика за лични данни според T&C.</small>
      </body></html>
    `;
  }

  async htmlToPdfBuffer(html: string) {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      return pdf;
    } finally {
      await browser.close();
    }
  }

  private async uploadBuffer(key: string, buffer: Buffer) {
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: 'application/pdf',
        // По желание:
        // Metadata: { application: 'jobhop' },
        // ContentDisposition: `inline; filename="${key.split('/').pop()}"`
      }),
    );
  }

  private async getDownloadUrl(key: string, expiresInSeconds = 3600) {
    // подписан URL за сваляне (GET)
    return await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: BUCKET,
        Key: key,
      }),
      { expiresIn: expiresInSeconds },
    );
  }

  /**
   * Генерира PDF, качва в R2 и връща:
   *  - key (s3 ключ)
   *  - url (подписан download линк)
   */
  async generateAndStore(data: {
    applicationId: string;
    employerName: string;
    candidateName: string;
    jobTitle: string;
    gross: number;
    net?: number;
    npr: number; // 0.25 / 0.4 / 0.6
    taxRate?: number; // напр. 0.1
  }) {
    try {
      const html = await this.generateHTML(data);
      const pdfUint8 = await this.htmlToPdfBuffer(html);
      const pdf = Buffer.from(pdfUint8);

      const filename = `contract-${data.applicationId}-${Date.now()}.pdf`;
      const key = `contracts/${filename}`;

      await this.uploadBuffer(key, pdf);
      const url = await this.getDownloadUrl(key, 3600); // 1 час

      return { key, url };
    } catch (e) {
      throw new InternalServerErrorException(
        'Грешка при генерирането/качването на договора',
      );
    }
  }
}
