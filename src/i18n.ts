export type Lang = 'th' | 'en';

export interface Translations {
  countdownTitle: string;
  countdownSubtitle: string;
  units: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  adminTrigger: string;
  adminModalTitle: string;
  adminModalSubtitle: string;
  adminEmailLabel: string;
  adminEmailPlaceholder: string;
  adminPasswordLabel: string;
  adminPasswordPlaceholder: string;
  adminSubmit: string;
  adminInvalidEmail: string;
  adminMissingPassword: string;
  adminDenied: string;
  adminCloseLabel: string;
  editionsHint: string;
  langLabel: string;
}

export const COPY: Record<Lang, Translations> = {
  th: {
    countdownTitle: 'Official Launch Countdown',
    countdownSubtitle: 'นับถอยหลังสู่การเปิดตัวอย่างเป็นทางการ',
    units: {
      days: 'วัน',
      hours: 'ชั่วโมง',
      minutes: 'นาที',
      seconds: 'วินาที',
    },
    adminTrigger: 'Admin',
    adminModalTitle: 'เข้าสู่ระบบผู้ดูแล',
    adminModalSubtitle: 'เฉพาะผู้ดูแลระบบ (Administrator) เท่านั้น',
    adminEmailLabel: 'อีเมล',
    adminEmailPlaceholder: 'admin@prizefordice.com',
    adminPasswordLabel: 'รหัสผ่าน',
    adminPasswordPlaceholder: '••••••••',
    adminSubmit: 'เข้าสู่ระบบ',
    adminInvalidEmail: 'กรุณากรอกรูปแบบอีเมลให้ถูกต้อง',
    adminMissingPassword: 'กรุณากรอกรหัสผ่าน',
    adminDenied:
      'อีเมลหรือรหัสผ่านไม่ถูกต้อง — สงวนสิทธิ์เฉพาะผู้ดูแลระบบเท่านั้น',
    adminCloseLabel: 'ปิดหน้าต่างเข้าสู่ระบบ',
    editionsHint: 'ลองกดดูสิ',
    langLabel: 'เปลี่ยนภาษา',
  },
  en: {
    countdownTitle: 'Official Launch Countdown',
    countdownSubtitle: 'Counting down to official launch',
    units: {
      days: 'DAYS',
      hours: 'HOURS',
      minutes: 'MIN',
      seconds: 'SEC',
    },
    adminTrigger: 'Admin',
    adminModalTitle: 'Administrator Sign In',
    adminModalSubtitle: 'Authorized administrators only',
    adminEmailLabel: 'Email',
    adminEmailPlaceholder: 'admin@prizefordice.com',
    adminPasswordLabel: 'Password',
    adminPasswordPlaceholder: '••••••••',
    adminSubmit: 'Sign In',
    adminInvalidEmail: 'Please enter a valid email address.',
    adminMissingPassword: 'Please enter your password.',
    adminDenied:
      'Invalid credentials — access is restricted to administrators only.',
    adminCloseLabel: 'Close sign in dialog',
    editionsHint: 'Try clicking one',
    langLabel: 'Switch language',
  },
};
