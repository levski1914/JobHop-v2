import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import puppeteer from 'puppeteer';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const BUCKET = process.env.S3_BUCKET!;
const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION ?? 'auto',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

@Injectable()
export class ContractsService {
  async generateHTML(data: any) {
    // прост инлайн шаблон; можеш да преместиш в файл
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
      <div class="row">Нетно (информативно): ${data.net} лв. (НПР ${Math.round(data.npr * 100)}%, данък ${Math.round((data.taxRate || 0.1) * 100)}%)</div>
      <hr/><small>Шаблон v1.0 • Съгласия и политика за лични данни според T&C.</small>
      </body></html>
    `;
  }

  async htmlToPdfBuffer(html: string) {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();
    return pdf;
  }

  async uploadToS3(key: string, buffer: Buffer) {
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: 'application/pdf',
      }),
    );
    const url = await getSignedUrl(
      s3,
      new PutObjectCommand({ Bucket: BUCKET, Key: key }),
      { expiresIn: 1 },
    ); // presign PUT to assert
    const downloadUrl = `${process.env.S3_PUBLIC_BASE ?? ''}/${key}`; // ако R2 има публичен домейн
    return { key, downloadUrl };
  }

  async generateAndStore(data: any) {
    const html = await this.generateHTML(data);
    const pdf = await this.htmlToPdfBuffer(html);
    const key = `contracts/${data.applicationId}-${Date.now()}.pdf`;
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: pdf,
        ContentType: 'application/pdf',
      }),
    );
    return {
      key,
      url: process.env.S3_PUBLIC_BASE
        ? `${process.env.S3_PUBLIC_BASE}/${key}`
        : null,
    };
  }
}
