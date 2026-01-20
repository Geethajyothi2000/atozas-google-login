import express from 'express';

export interface SMTPConfig {
  name?: string;
  server?: string;
  port?: number | string;
  secure?: boolean | string;
  email?: string;
  password?: string;
}

export interface AuthServerOptions {
  smtpConfig?: SMTPConfig;
  googleClientId?: string;
  googleClientSecret?: string;
  otpStore?: Map<string, { otp: string; expiresAt: number }>;
  otpExpiryMinutes?: number;
}

export function createAuthServer(options?: AuthServerOptions): express.Application;
export function startAuthServer(options?: AuthServerOptions, port?: number): any;
export function generateOTP(length?: number): string;
export function createSMTPTransporter(smtpConfig?: SMTPConfig): any;
export function createOTPStore(options?: any): Map<string, { otp: string; expiresAt: number }>;

