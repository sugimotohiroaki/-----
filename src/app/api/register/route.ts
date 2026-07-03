import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Supabase client with Service Role Key to bypass RLS and insert/count
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function createToken(email: string, nickname: string, utm_source?: string | null, utm_campaign?: string | null) {
  const payload = JSON.stringify({ email, nickname, utm_source, utm_campaign });
  const data = Buffer.from(payload).toString('base64url');
  const hmac = crypto.createHmac('sha256', supabaseServiceKey).update(data).digest('base64url');
  return `${data}.${hmac}`;
}

export async function POST(request: Request) {
  try {
    const { email, nickname, utm_source, utm_campaign } = await request.json();

    if (!email || !nickname) {
      return NextResponse.json({ error: 'メールアドレスとニックネームは必須です。' }, { status: 400 });
    }

    // 1. Check if they are already fully verified
    const { data: existingUser, error: checkError } = await supabase
      .from('registrations')
      .select('id')
      .eq('email', email)
      .eq('is_verified', true)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({ error: 'このメールアドレスは既に登録されています。' }, { status: 400 });
    }

    // 2. データベースには保存せず、メールアドレス等の情報を含むトークンを生成
    const token = createToken(email, nickname, utm_source, utm_campaign);

    // 2. Send Email via nodemailer
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    const siteUrl = request.headers.get('origin') || 'http://localhost:3000';

    const mailOptions = {
      from: `"KAUKAB" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: '【KAUKAB】先行利用枠のご案内 - 枠の確定はこちら',
      html: `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0A071A; color: #ffffff; border-radius: 16px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.05);">
          <h1 style="margin: 0; font-size: 28px; font-weight: 300; letter-spacing: 6px; color: #ffffff;">KAUKAB</h1>
          <p style="margin: 8px 0 0; font-size: 10px; letter-spacing: 2px; color: #a5b4fc; text-transform: uppercase;">Advanced Multi-Factor Screener</p>
        </div>
        
        <div style="padding: 40px 30px; background-color: #13102b;">
          <h2 style="margin: 0 0 24px; font-size: 18px; font-weight: 400; letter-spacing: 2px; color: #ffffff; text-align: center;">特別な先行ご案内</h2>
          
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.8; color: #cbd5e1;">この度はご登録いただき誠にありがとうございます。</p>
          
          <p style="margin: 0 0 40px; font-size: 14px; line-height: 1.8; color: #cbd5e1;">
            現在SNSでのみ断片的に発信している「多因子高機能スクリーナー」の全貌を、一般公開に先駆けてお届けする先行利用枠のインビテーション（招待状）をお送りいたしました。<br><br>
            以下のボタンをクリックして、<strong style="color: #ffffff; border-bottom: 1px solid #ec4899;">最大6ヶ月完全無料</strong>となる先着100名限定の招待枠を確定させてください。
          </p>
          
          <div style="text-align: center; margin-bottom: 40px;">
            <a href="${siteUrl}?token=${token}" style="display: inline-block; padding: 18px 40px; background: linear-gradient(90deg, #ec4899 0%, #9333ea 100%); background-color: #d946ef; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; letter-spacing: 2px; box-shadow: 0 4px 15px rgba(236, 72, 153, 0.3);">
              枠を確定する
            </a>
          </div>
          
          <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 24px; text-align: center;">
            <p style="margin: 0; font-size: 11px; line-height: 1.6; color: #64748b;">
              ※このリンクは一度のみ有効です。<br>
              ※本メールに心当たりがない場合は、破棄していただいて構いません。
            </p>
          </div>
        </div>
      </div>
      `
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { count, error } = await supabase
      .from('registrations')
      .select('*', { count: 'exact', head: true })
      .eq('is_verified', true);

    if (error) {
      throw error;
    }

    return NextResponse.json({ count: count || 0 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch count' }, { status: 500 });
  }
}
