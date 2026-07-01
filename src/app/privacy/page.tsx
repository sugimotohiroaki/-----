import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1C153A] via-[#0A071A] to-[#0A071A] text-indigo-100 flex flex-col items-center py-12 px-4 sm:px-6 relative overflow-hidden">
      {/* Background ambient glows matching the main page */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-pink-600/5 rounded-full blur-[150px] pointer-events-none translate-x-1/3 translate-y-1/3" />
      
      <div className="w-full max-w-3xl relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        <div className="mb-12">
          <Link href="/" className="inline-flex items-center gap-2 text-pink-400 hover:text-pink-300 transition-colors text-sm font-light tracking-widest border border-pink-500/20 bg-pink-500/10 rounded-full px-4 py-2 hover:bg-pink-500/20">
            <span>←</span> TOPへ戻る
          </Link>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-light tracking-widest text-white mb-4">プライバシーポリシー</h1>
          <p className="text-indigo-100/40 text-sm tracking-widest uppercase">Privacy Policy</p>
        </div>

        <div className="glass-panel p-8 sm:p-12 rounded-3xl space-y-10 text-sm sm:text-base font-light leading-relaxed text-indigo-100/70 border border-white/5 bg-white/[0.02] shadow-[0_0_40px_rgba(0,0,0,0.5)]">
          
          <section className="space-y-4">
            <p className="text-indigo-100/90 leading-loose">
              KAUKAB（以下、「当サービス」といいます。）は、ユーザーの皆様の個人情報の取扱いについて、以下のとおりプライバシーポリシー（以下、「本ポリシー」といいます。）を定めます。
            </p>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg text-white font-medium tracking-widest border-b border-indigo-500/20 pb-3 flex items-center gap-3">
              <span className="text-pink-400 text-sm">01.</span> 取得する個人情報
            </h2>
            <p>当サービスは、事前登録およびサービス提供にあたり、以下の情報を取得します。</p>
            <ul className="list-disc pl-5 space-y-2 text-indigo-100/90">
              <li>メールアドレス</li>
              <li>ニックネーム</li>
            </ul>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg text-white font-medium tracking-widest border-b border-indigo-500/20 pb-3 flex items-center gap-3">
              <span className="text-pink-400 text-sm">02.</span> 利用目的
            </h2>
            <p>取得した個人情報は、以下の目的のために利用いたします。</p>
            <ul className="list-disc pl-5 space-y-2 text-indigo-100/90">
              <li>当サービスのクローズドベータ版、正式公開に関するご案内・招待状の送付のため</li>
              <li>当サービスに関する重要なお知らせ、アップデート情報の配信のため</li>
              <li>お問い合わせへの対応のため</li>
            </ul>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg text-white font-medium tracking-widest border-b border-indigo-500/20 pb-3 flex items-center gap-3">
              <span className="text-pink-400 text-sm">03.</span> 個人情報の第三者提供
            </h2>
            <p className="leading-loose">
              当サービスは、次に掲げる場合を除いて、あらかじめユーザーの同意を得ることなく、第三者に個人情報を提供することはありません。ただし、個人情報保護法その他の法令で認められる場合を除きます。
            </p>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg text-white font-medium tracking-widest border-b border-indigo-500/20 pb-3 flex items-center gap-3">
              <span className="text-pink-400 text-sm">04.</span> 個人情報の管理
            </h2>
            <p className="leading-loose">
              当サービスは、個人情報の漏洩、滅失またはき損の防止その他の個人情報の安全管理のために必要かつ適切な措置を講じます。また、スパムメールの送信やリストの転売等は一切行いません。
            </p>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg text-white font-medium tracking-widest border-b border-indigo-500/20 pb-3 flex items-center gap-3">
              <span className="text-pink-400 text-sm">05.</span> プライバシーポリシーの変更
            </h2>
            <p className="leading-loose">
              本ポリシーの内容は、法令その他本ポリシーに別段の定めのある事項を除いて、ユーザーに通知することなく変更することができるものとします。変更後のプライバシーポリシーは、本ウェブサイトに掲載したときから効力を生じるものとします。
            </p>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg text-white font-medium tracking-widest border-b border-indigo-500/20 pb-3 flex items-center gap-3">
              <span className="text-pink-400 text-sm">06.</span> お問い合わせ窓口
            </h2>
            <p className="leading-loose">
              本ポリシーに関するお問い合わせは、当サービスからの配信メールへのご返信、または別途ご案内する公式サポート窓口までお願いいたします。
            </p>
          </section>

        </div>
        
        <div className="text-center mt-12 pb-12">
          <p className="text-indigo-100/30 text-xs tracking-widest">© KAUKAB. All rights reserved.</p>
        </div>

      </div>
    </main>
  );
}
