import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

function verifyToken(token: string) {
  try {
    const [data, hmac] = token.split('.');
    if (!data || !hmac) return null;
    const expectedHmac = crypto.createHmac('sha256', supabaseServiceKey).update(data).digest('base64url');
    if (hmac === expectedHmac) {
      return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    }
    return null;
  } catch (e) {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'トークンが見つかりません。' }, { status: 400 });
    }

    const payload = verifyToken(token);
    if (!payload || !payload.email || !payload.nickname) {
      return NextResponse.json({ error: '無効または期限切れの認証リンクです。' }, { status: 400 });
    }

    const { email, nickname, utm_source, utm_campaign } = payload;

    // Check if already registered
    const { data: existingUser } = await supabase
      .from('registrations')
      .select('id, is_verified')
      .eq('email', email)
      .maybeSingle();

    if (!existingUser) {
      // 認証に成功したこのタイミングで、初めてデータベースに登録（Insert）する
      const { error: insertError } = await supabase
        .from('registrations')
        .insert([{ 
          email, 
          nickname, 
          is_verified: true,
          utm_source: utm_source || null,
          utm_campaign: utm_campaign || null
        }]);
        
      if (insertError) {
        console.error('Insert Error:', insertError);
        return NextResponse.json({ error: '枠の確保に失敗しました。' }, { status: 500 });
      }
    } else if (!existingUser.is_verified) {
      // 古い仕様で登録された未認証ユーザーがいた場合の救済処置
      await supabase
        .from('registrations')
        .update({ 
          is_verified: true, 
          nickname,
          utm_source: utm_source || null,
          utm_campaign: utm_campaign || null
        })
        .eq('email', email);
    }

    // Return the new count
    const { count, error: countError } = await supabase
      .from('registrations')
      .select('*', { count: 'exact', head: true })
      .eq('is_verified', true);

    // 管理者への通知メール送信
    if (!existingUser || !existingUser.is_verified) {
      try {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD,
          },
        });

        await transporter.sendMail({
          from: `"KAUKAB System" <${process.env.GMAIL_USER}>`,
          to: 'kaukab2612@gmail.com',
          subject: `【KAUKAB】新規の枠確定がありました！（${count || 1}名目）`,
          text: `KAUKABの先行利用枠が新たに1名確定されました。\n\n【登録者情報】\nニックネーム: ${nickname}\nメールアドレス: ${email}\n現在の確定枠数: ${count || 1} / 100 名\n\n▼Supabaseでリストを確認する\nhttps://supabase.com/dashboard/project/dqsybviokeucmpugsgqd/editor/17635?schema=public`
        });
      } catch (adminMailError) {
        console.error('Admin Notification Error:', adminMailError);
        // 管理者メールの送信に失敗しても、ユーザーには成功を返す
      }
    }

    return NextResponse.json({ success: true, count: count || 0 });

  } catch (error: any) {
    console.error('Verify API Error:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
