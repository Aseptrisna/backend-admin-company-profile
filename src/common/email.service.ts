import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get<string>('GMAIL_USER'),
        pass: this.configService.get<string>('GMAIL_APP_PASSWORD'),
      },
    });
  }

  private getEmailTemplate(content: string): string {
    return `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Notification</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 40px 20px;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto;">
          <tr>
            <td>
              <div style="background: white; border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    🏢 Company Profile Admin
                  </h1>
                </div>
                <div style="padding: 40px 30px;">
                  ${content}
                </div>
                <div style="background: #f8f9fa; padding: 30px; text-align: center; border-top: 3px solid #667eea;">
                  <p style="margin: 0 0 10px 0; color: #6c757d; font-size: 14px;">
                    📧 Email ini dikirim secara otomatis, mohon tidak membalas.
                  </p>
                  <p style="margin: 0; color: #6c757d; font-size: 14px;">
                    © ${new Date().getFullYear()} Company Profile Admin. All rights reserved.
                  </p>
                </div>
              </div>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  private getVerificationEmailContent(name: string, verificationLink: string): string {
    return `
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="font-size: 60px; margin-bottom: 20px;">✅</div>
        <h2 style="color: #333; margin: 0 0 10px 0; font-size: 24px;">Verifikasi Email Anda</h2>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Halo <strong>${name}</strong>,
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Terima kasih telah mendaftar! Silakan klik tombol di bawah ini untuk memverifikasi alamat email Anda dan mengaktifkan akun Anda.
      </p>
      <div style="text-align: center; margin: 40px 0;">
        <a href="${verificationLink}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); transition: all 0.3s;">
          🔓 Verifikasi Email
        </a>
      </div>
      <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; border-radius: 8px; margin-top: 30px;">
        <p style="margin: 0; color: #856404; font-size: 14px;">
          ⚠️ <strong>Catatan:</strong> Link verifikasi ini akan kedaluwarsa dalam 24 jam.
        </p>
      </div>
    `;
  }

  private getPasswordResetEmailContent(name: string, resetLink: string): string {
    return `
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="font-size: 60px; margin-bottom: 20px;">🔐</div>
        <h2 style="color: #333; margin: 0 0 10px 0; font-size: 24px;">Reset Password Anda</h2>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Halo <strong>${name}</strong>,
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Kami menerima permintaan untuk mereset password akun Anda. Jika Anda tidak melakukan permintaan ini, abaikan email ini.
      </p>
      <div style="text-align: center; margin: 40px 0;">
        <a href="${resetLink}" style="display: inline-block; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(245, 87, 108, 0.4); transition: all 0.3s;">
          🔑 Reset Password
        </a>
      </div>
      <div style="background: #f8d7da; border-left: 4px solid #dc3545; padding: 15px; border-radius: 8px; margin-top: 30px;">
        <p style="margin: 0; color: #721c24; font-size: 14px;">
          ⏰ <strong>Penting:</strong> Link reset password ini akan kedaluwarsa dalam 1 jam demi keamanan akun Anda.
        </p>
      </div>
    `;
  }

  private getWelcomeEmailContent(name: string, companyName: string): string {
    return `
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
        <h2 style="color: #333; margin: 0 0 10px 0; font-size: 24px;">Selamat Datang!</h2>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Halo <strong>${name}</strong>,
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Selamat datang di <strong>${companyName}</strong>! Akun Anda telah berhasil dibuat dan diverifikasi. Anda sekarang dapat mengakses semua fitur yang tersedia.
      </p>
      <div style="background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h3 style="color: #333; margin: 0 0 15px 0; font-size: 18px;">✨ Apa yang bisa Anda lakukan?</h3>
        <ul style="color: #555; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px;">
          <li>📝 Kelola konten website perusahaan</li>
          <li>🎨 Kustomisasi tema dan tampilan</li>
          <li>📊 Lihat statistik dan analytics</li>
          <li>👥 Kelola tim dan anggota</li>
          <li>💼 Upload portfolio dan project</li>
        </ul>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="${this.configService.get<string>('FRONTEND_URL')}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
          🚀 Mulai Sekarang
        </a>
      </div>
    `;
  }

  private getPaymentApprovalEmailContent(name: string, amount: string, subscriptionType: string): string {
    return `
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="font-size: 60px; margin-bottom: 20px;">✅</div>
        <h2 style="color: #28a745; margin: 0 0 10px 0; font-size: 24px;">Pembayaran Disetujui!</h2>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Halo <strong>${name}</strong>,
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Selamat! Pembayaran Anda telah berhasil diverifikasi dan disetujui. 🎊
      </p>
      <div style="background: linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h3 style="color: #333; margin: 0 0 20px 0; font-size: 18px; text-align: center;">💳 Detail Pembayaran</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px; border-bottom: 1px solid rgba(0,0,0,0.1);">
              <strong>Paket Langganan:</strong>
            </td>
            <td style="padding: 10px 0; color: #333; font-size: 15px; text-align: right; border-bottom: 1px solid rgba(0,0,0,0.1);">
              ${subscriptionType}
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px;">
              <strong>Jumlah Pembayaran:</strong>
            </td>
            <td style="padding: 10px 0; color: #28a745; font-size: 18px; font-weight: 700; text-align: right;">
              ${amount}
            </td>
          </tr>
        </table>
      </div>
      <div style="background: #d1ecf1; border-left: 4px solid #17a2b8; padding: 15px; border-radius: 8px; margin-top: 30px;">
        <p style="margin: 0; color: #0c5460; font-size: 14px;">
          ℹ️ <strong>Info:</strong> Langganan Anda sekarang aktif dan Anda dapat menikmati semua fitur premium!
        </p>
      </div>
    `;
  }

  private getPaymentRejectionEmailContent(name: string, amount: string, reason: string): string {
    return `
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="font-size: 60px; margin-bottom: 20px;">❌</div>
        <h2 style="color: #dc3545; margin: 0 0 10px 0; font-size: 24px;">Pembayaran Ditolak</h2>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Halo <strong>${name}</strong>,
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Mohon maaf, pembayaran Anda tidak dapat kami verifikasi dan telah ditolak.
      </p>
      <div style="background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h3 style="color: #333; margin: 0 0 20px 0; font-size: 18px; text-align: center;">📋 Detail Pembayaran</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px; border-bottom: 1px solid rgba(0,0,0,0.1);">
              <strong>Jumlah:</strong>
            </td>
            <td style="padding: 10px 0; color: #333; font-size: 15px; text-align: right; border-bottom: 1px solid rgba(0,0,0,0.1);">
              ${amount}
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px;" colspan="2">
              <strong>Alasan Penolakan:</strong>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #dc3545; font-size: 15px;" colspan="2">
              ${reason}
            </td>
          </tr>
        </table>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Silakan periksa kembali informasi pembayaran Anda dan coba lagi. Jika Anda memerlukan bantuan, jangan ragu untuk menghubungi tim support kami.
      </p>
      <div style="text-align: center; margin: 40px 0;">
        <a href="${this.configService.get<string>('FRONTEND_URL')}/payments" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
          🔄 Coba Lagi
        </a>
      </div>
    `;
  }

  private getSubscriptionNotificationEmailContent(
    name: string,
    subscriptionType: string,
    expiryDate: string,
    daysRemaining: number,
  ): string {
    const isExpired = daysRemaining <= 0;
    const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 7;

    return `
      <div style="text-align: center; margin-bottom: 30px;">
        <div style="font-size: 60px; margin-bottom: 20px;">${isExpired ? '⚠️' : '⏰'}</div>
        <h2 style="color: ${isExpired ? '#dc3545' : '#ffc107'}; margin: 0 0 10px 0; font-size: 24px;">
          ${isExpired ? 'Langganan Telah Berakhir' : 'Pengingat Langganan'}
        </h2>
      </div>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Halo <strong>${name}</strong>,
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        ${
          isExpired
            ? 'Langganan Anda telah berakhir. Silakan perpanjang langganan Anda untuk terus menggunakan layanan kami.'
            : isExpiringSoon
            ? `Langganan Anda akan berakhir dalam ${daysRemaining} hari. Jangan sampai terputus, perpanjang sekarang!`
            : `Ini adalah pengingat bahwa langganan Anda akan berakhir pada tanggal ${expiryDate}.`
        }
      </p>
      <div style="background: linear-gradient(135deg, ${isExpired ? '#ff6b6b 0%, #ee5a6f 100%' : '#ffeaa7 0%, #fdcb6e 100%'}); padding: 25px; border-radius: 12px; margin: 30px 0;">
        <h3 style="color: #333; margin: 0 0 20px 0; font-size: 18px; text-align: center;">📦 Detail Langganan</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px; border-bottom: 1px solid rgba(0,0,0,0.1);">
              <strong>Paket:</strong>
            </td>
            <td style="padding: 10px 0; color: #333; font-size: 15px; text-align: right; border-bottom: 1px solid rgba(0,0,0,0.1);">
              ${subscriptionType}
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px; border-bottom: 1px solid rgba(0,0,0,0.1);">
              <strong>Tanggal Berakhir:</strong>
            </td>
            <td style="padding: 10px 0; color: #333; font-size: 15px; text-align: right; border-bottom: 1px solid rgba(0,0,0,0.1);">
              ${expiryDate}
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #555; font-size: 15px;">
              <strong>Status:</strong>
            </td>
            <td style="padding: 10px 0; color: ${isExpired ? '#dc3545' : '#ffc107'}; font-size: 15px; font-weight: 700; text-align: right;">
              ${isExpired ? '❌ Berakhir' : isExpiringSoon ? '⚠️ Segera Berakhir' : '✅ Aktif'}
            </td>
          </tr>
        </table>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="${this.configService.get<string>('FRONTEND_URL')}/subscriptions/renew" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
          🔄 Perpanjang Sekarang
        </a>
      </div>
      <div style="background: ${isExpired ? '#f8d7da' : '#fff3cd'}; border-left: 4px solid ${isExpired ? '#dc3545' : '#ffc107'}; padding: 15px; border-radius: 8px; margin-top: 30px;">
        <p style="margin: 0; color: ${isExpired ? '#721c24' : '#856404'}; font-size: 14px;">
          💡 <strong>Tips:</strong> Perpanjang langganan sebelum berakhir untuk menghindari gangguan layanan.
        </p>
      </div>
    `;
  }

  async sendVerificationEmail(email: string, name: string, verificationLink: string): Promise<void> {
    try {
      const content = this.getVerificationEmailContent(name, verificationLink);
      const htmlContent = this.getEmailTemplate(content);

      await this.transporter.sendMail({
        from: `"Company Profile Admin" <${this.configService.get<string>('GMAIL_USER')}>`,
        to: email,
        subject: '✅ Verifikasi Email Anda - Company Profile Admin',
        html: htmlContent,
      });

      this.logger.log(`Verification email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send verification email to ${email}:`, error);
      throw error;
    }
  }

  async sendPasswordResetEmail(email: string, name: string, resetLink: string): Promise<void> {
    try {
      const content = this.getPasswordResetEmailContent(name, resetLink);
      const htmlContent = this.getEmailTemplate(content);

      await this.transporter.sendMail({
        from: `"Company Profile Admin" <${this.configService.get<string>('GMAIL_USER')}>`,
        to: email,
        subject: '🔐 Reset Password Anda - Company Profile Admin',
        html: htmlContent,
      });

      this.logger.log(`Password reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${email}:`, error);
      throw error;
    }
  }

  async sendWelcomeEmail(email: string, name: string, companyName: string): Promise<void> {
    try {
      const content = this.getWelcomeEmailContent(name, companyName);
      const htmlContent = this.getEmailTemplate(content);

      await this.transporter.sendMail({
        from: `"Company Profile Admin" <${this.configService.get<string>('GMAIL_USER')}>`,
        to: email,
        subject: '🎉 Selamat Datang di Company Profile Admin!',
        html: htmlContent,
      });

      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}:`, error);
      throw error;
    }
  }

  async sendPaymentApprovalEmail(
    email: string,
    name: string,
    amount: string,
    subscriptionType: string,
  ): Promise<void> {
    try {
      const content = this.getPaymentApprovalEmailContent(name, amount, subscriptionType);
      const htmlContent = this.getEmailTemplate(content);

      await this.transporter.sendMail({
        from: `"Company Profile Admin" <${this.configService.get<string>('GMAIL_USER')}>`,
        to: email,
        subject: '✅ Pembayaran Disetujui - Company Profile Admin',
        html: htmlContent,
      });

      this.logger.log(`Payment approval email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send payment approval email to ${email}:`, error);
      throw error;
    }
  }

  async sendPaymentRejectionEmail(email: string, name: string, amount: string, reason: string): Promise<void> {
    try {
      const content = this.getPaymentRejectionEmailContent(name, amount, reason);
      const htmlContent = this.getEmailTemplate(content);

      await this.transporter.sendMail({
        from: `"Company Profile Admin" <${this.configService.get<string>('GMAIL_USER')}>`,
        to: email,
        subject: '❌ Pembayaran Ditolak - Company Profile Admin',
        html: htmlContent,
      });

      this.logger.log(`Payment rejection email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send payment rejection email to ${email}:`, error);
      throw error;
    }
  }

  async sendSubscriptionNotificationEmail(
    email: string,
    name: string,
    subscriptionType: string,
    expiryDate: string,
    daysRemaining: number,
  ): Promise<void> {
    try {
      const content = this.getSubscriptionNotificationEmailContent(name, subscriptionType, expiryDate, daysRemaining);
      const htmlContent = this.getEmailTemplate(content);

      const subject =
        daysRemaining <= 0
          ? '⚠️ Langganan Berakhir - Company Profile Admin'
          : daysRemaining <= 7
          ? '⏰ Langganan Segera Berakhir - Company Profile Admin'
          : '📅 Pengingat Langganan - Company Profile Admin';

      await this.transporter.sendMail({
        from: `"Company Profile Admin" <${this.configService.get<string>('GMAIL_USER')}>`,
        to: email,
        subject: subject,
        html: htmlContent,
      });

      this.logger.log(`Subscription notification email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send subscription notification email to ${email}:`, error);
      throw error;
    }
  }
}
