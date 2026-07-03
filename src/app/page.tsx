'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Sparkles, Mail } from 'lucide-react';

function HomeContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestedDomain, setSuggestedDomain] = useState<string | null>(null);
  const [remainingSpots, setRemainingSpots] = useState(100);
  const [mySpotNumber, setMySpotNumber] = useState<number | null>(null);
  const [verificationStep, setVerificationStep] = useState<'idle' | 'verifying' | 'animating' | 'done'>('idle');

  useEffect(() => {
    if (email.includes('@')) {
      const parts = email.split('@');
      if (parts.length === 2) {
        const domain = parts[1];
        if (domain === 'gmai.com' || domain === 'gmail.co' || domain === 'gamil.com') {
          setSuggestedDomain('gmail.com');
        } else if (domain === 'yaho.co.jp' || domain === 'yahoo.co.j') {
          setSuggestedDomain('yahoo.co.jp');
        } else {
          setSuggestedDomain(null);
        }
      }
    } else {
      setSuggestedDomain(null);
    }
  }, [email]);

  const applySuggestion = () => {
    if (suggestedDomain && email.includes('@')) {
      const parts = email.split('@');
      setEmail(`${parts[0]}@${suggestedDomain}`);
      setSuggestedDomain(null);
    }
  };

  useEffect(() => {
    async function fetchSpots() {
      try {
        const res = await fetch('/api/register');
        const data = await res.json();
        const currentCount = data.count || 0;
        setRemainingSpots(Math.max(0, 100 - currentCount));
      } catch (e) {
        console.error('Failed to fetch count', e);
        setRemainingSpots(100);
      }
    }
    fetchSpots();
  }, []);

  useEffect(() => {
    const token = searchParams.get('token');

    if (token && verificationStep === 'idle') {
      setVerificationStep('verifying');
      
      const verifyEmail = async () => {
        try {
          const res = await fetch('/api/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
          });
          const data = await res.json();
          if (res.ok) {
            const newCount = data.count || 0;
            const newRemaining = Math.max(0, 100 - newCount);
            
            setMySpotNumber(newCount);
            
            // Force the number to be 1 higher just before the animation
            setRemainingSpots(newRemaining + 1);
            setVerificationStep('animating');
            
            // Wait 1 second, then tick down the number
            setTimeout(() => {
              setRemainingSpots(newRemaining);
              
              // Wait 2 seconds after the number changes, then show success screen
              setTimeout(() => {
                setVerificationStep('done');
              }, 2000);
            }, 1000);
            
          } else {
            setError(data.error || '認証に失敗しました。');
            setVerificationStep('idle');
          }
        } catch (e) {
          setError('認証エラーが発生しました。');
          setVerificationStep('idle');
        }
      };
      
      verifyEmail();
    }

    if (searchParams.get('error') === 'auth') {
      setError('認証に失敗しました。リンクの有効期限が切れている可能性があります。再度お試しください。');
    }
  }, [searchParams, verificationStep]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const utm_source = searchParams.get('utm_source');
      const utm_campaign = searchParams.get('utm_campaign');

      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          nickname,
          utm_source: utm_source || null,
          utm_campaign: utm_campaign || null
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'エラーが発生しました。');
      }

      setSuccess(true);
      // We DO NOT update the remaining spots locally here anymore, because it hasn't been verified yet!
    } catch (err: any) {
      // 開発モードでの全画面エラー表示を防ぐため、console.errorをコメントアウト
      // console.error('Registration error:', err);
      const errorMsg = err?.message || JSON.stringify(err);
      if (errorMsg === '{}') {
        setError('【SMTP設定エラー】Supabaseのメール設定（パスワード等）が間違っている可能性があります。');
      } else {
        setError(`エラー: ${errorMsg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (verificationStep === 'done') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-24 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1C153A] via-[#0A071A] to-[#0A071A]">
        <div className="max-w-md w-full glass-panel rounded-3xl p-8 sm:p-12 text-center animate-in fade-in zoom-in duration-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent pointer-events-none" />
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping" />
            <Sparkles className="w-10 h-10 text-green-400 relative z-10" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-light mb-6 tracking-widest text-white">
            枠の確保が<br className="sm:hidden"/>完了しました
          </h2>

          {mySpotNumber !== null && (
            <div className="mb-8 inline-block px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/20 shadow-[0_0_20px_rgba(236,72,153,0.15)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] animate-[shimmer_3s_infinite]" />
              <p className="text-xs text-indigo-100/80 mb-2 font-light tracking-widest">あなたの確保番号</p>
              <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 tracking-wider drop-shadow-sm flex items-baseline justify-center gap-2">
                <span>{mySpotNumber.toString().padStart(3, '0')}</span>
                <span className="text-xl text-indigo-100/40 font-light tracking-normal">/ 100</span>
              </p>
            </div>
          )}

          <p className="text-white/70 font-light leading-relaxed mb-8">
            見事、先着100名の招待枠を<br className="sm:hidden"/>確保いたしました。<br/><br/>
            最大6ヶ月間、完全無料で<br className="sm:hidden"/>全機能をご利用いただけます。<br/><br/>
            システムの正式公開をお待ちください。
          </p>
        </div>
      </main>
    );
  }

  if (success) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-24 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1C153A] via-[#0A071A] to-[#0A071A]">
        <div className="max-w-md w-full glass-panel rounded-3xl p-8 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-white/80" />
          </div>
          <h2 className="text-2xl font-light tracking-widest mb-6">送信完了</h2>
          <p className="text-white/60 font-light leading-relaxed">
            <span className="text-white font-bold">{email}</span> 宛に、<br className="md:hidden" />招待状を送信いたしました。<br/><br/>
            メール内のリンクをクリックして、<br/>枠を確定させてください。
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-24 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1C153A] via-[#0A071A] to-[#0A071A]">
      {/* Verification Overlay */}
      {verificationStep === 'verifying' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="w-10 h-10 text-pink-400 animate-spin" />
            <p className="text-white tracking-widest font-light">認証中...</p>
          </div>
        </div>
      )}
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-pink-600/10 rounded-full blur-[150px] pointer-events-none translate-x-1/3 translate-y-1/3" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/[0.04] rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-2xl w-full z-10 flex flex-col items-center">
        
        {/* Header Section */}
        <div className="text-center space-y-6 mb-12 flex flex-col items-center">
          
          {/* Logo Section */}
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Logo Glow */}
            <div className="absolute inset-0 bg-pink-500/20 blur-[50px] rounded-full" />
            <img 
              src="/logo.png" 
              alt="KAUKAB Logo" 
              className="relative w-full h-full object-contain"
            />
          </div>

          <p className="text-sm tracking-[0.3em] uppercase text-indigo-100/50 font-light">
            Advanced Multi-Factor Screener
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wider leading-tight text-white">
            多因子高機能スクリーナー
          </h1>
          <p className="text-indigo-100/60 font-light leading-relaxed max-w-lg mx-auto">
            現在SNSでのみ断片的に発信している「多因子高機能スクリーナー」。<br />
            その全貌を一般公開に先駆けてお届けする、先行利用枠のご案内です。
          </p>
        </div>

        {/* Pricing Anchor */}
        <div className="w-full glass-panel rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-200/20 to-transparent" />
          
          <p className="text-center text-sm text-indigo-100/60 mb-6 font-light">
            正式リリース時は以下の料金での提供を予定しております。
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-12 mb-8">
            <div className="text-center">
              <span className="block text-indigo-100/40 text-sm mb-1 line-through">Proプラン</span>
              <span className="text-lg font-light text-indigo-100/40 line-through">月額 1,490円</span>
            </div>
            <div className="text-center">
              <span className="block text-indigo-100/40 text-sm mb-1 line-through">Pro+プラン</span>
              <span className="text-lg font-light text-indigo-100/40 line-through">月額 5,000円</span>
            </div>
          </div>
          
          <div className="text-center space-y-4 mb-8">
            <p className="text-indigo-100/80 font-light leading-relaxed">
              しかし今回、テストマーケティングの特別キャンペーンとして、<br className="hidden sm:block" />
              事前に「公開お知らせメール」の受信設定をしていただいた方に限り、<br className="hidden sm:block" />
              有料プランを<span className="font-medium text-white">【 最大6ヶ月間、完全無料 】</span>でご提供いたします。
            </p>
          </div>

          <div className="w-full max-w-md mx-auto mb-4 mt-2 relative">
            {/* Time Axis (Top) */}
            <div className="flex justify-between text-[11px] font-medium tracking-widest text-indigo-100/40 mb-3 px-1">
              <span>START</span>
              <span className="text-pink-400/80">3ヶ月</span>
              <span className="text-indigo-400/80">6ヶ月</span>
            </div>
            
            <div className="relative space-y-4 pb-2">
              {/* Vertical Guide Lines */}
              <div className="absolute inset-y-0 left-0 w-px bg-indigo-100/10" />
              <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-indigo-100/20" />
              <div className="absolute inset-y-0 right-0 w-px bg-indigo-100/10" />

              {/* Pro+ Plan Bar (Top) */}
              <div className="relative h-12 w-full flex items-center">
                {/* Background track (empty part) */}
                <div className="absolute left-0 w-full h-full bg-white/[0.02] border border-white/[0.05] rounded-r-xl" />
                {/* Filled Bar */}
                <div className="absolute left-0 h-full w-1/2 bg-gradient-to-r from-pink-600/40 to-pink-500/80 border border-pink-400/50 rounded-r-xl flex items-center px-4 shadow-[0_0_20px_rgba(236,72,153,0.3)] z-10 transition-all">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-pink-100/70 leading-none mb-1">最上位</span>
                    <span className="text-sm font-bold tracking-wider text-white leading-none">Pro+</span>
                  </div>
                </div>
                {/* Status Text outside the bar */}
                <div className="absolute left-1/2 ml-4 text-xs font-medium tracking-widest text-pink-300">
                  3ヶ月無料 <span className="text-[10px] opacity-60">→ 以降Pro</span>
                </div>
              </div>

              {/* Pro Plan Bar (Bottom) */}
              <div className="relative h-12 w-full flex items-center">
                {/* Filled Bar */}
                <div className="absolute left-0 h-full w-full bg-gradient-to-r from-indigo-600/40 to-indigo-500/60 border border-indigo-400/40 rounded-r-xl flex items-center px-4 shadow-[0_0_15px_rgba(99,102,241,0.2)] z-10 transition-all">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-indigo-100/70 leading-none mb-1">標準</span>
                    <span className="text-sm font-bold tracking-wider text-white leading-none">Pro</span>
                  </div>
                  <span className="ml-auto text-xs font-medium tracking-widest text-indigo-100">6ヶ月無料</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scarcity Counter */}
        <div className="flex items-center gap-4 mb-8">
          <div className="h-[1px] w-12 bg-indigo-200/20" />
          <p className="text-sm tracking-widest text-indigo-100/80 font-light">
            先着 100名様限定 <span className="text-indigo-100/40 ml-2">[ Remaining Spots: <span className={`inline-block font-medium transition-all duration-700 ease-out ${verificationStep === 'animating' ? 'text-pink-400 scale-150 drop-shadow-[0_0_15px_rgba(236,72,153,0.8)] -translate-y-1' : 'text-white'}`}>{remainingSpots}</span> / 100 ]</span>
          </p>
          <div className="h-[1px] w-12 bg-indigo-200/20" />
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5">
          <div>
            <input
              type="text"
              required
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="ニックネームを入力"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/30 focus:outline-none input-glow transition-all font-light"
            />
          </div>
          <div className="relative">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="メールアドレスを入力"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-white/30 focus:outline-none input-glow transition-all font-light"
            />
            {suggestedDomain && (
              <div 
                className="absolute -bottom-8 left-0 text-sm text-white/60 cursor-pointer hover:text-white transition-colors flex items-center gap-1"
                onClick={applySuggestion}
              >
                もしかして: <span className="underline decoration-white/30 underline-offset-4">@{suggestedDomain}</span> ですか？
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-light leading-relaxed animate-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-medium tracking-widest py-4 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative flex items-center justify-center gap-2">
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  無料でお知らせを受け取る
                  <Sparkles className="w-4 h-4 opacity-50" />
                </>
              )}
            </span>
          </button>
          
          <div className="space-y-3 pt-4 text-center">
            <p className="text-[12px] text-yellow-500/90 leading-relaxed font-bold pb-1">
              ※送信後、ご入力いただいたアドレス宛に招待状が届きます。<br/>
              メール内の「枠を確定する」ボタンを押した時点で<br className="md:hidden"/>100名の枠が本確定となりますのでご注意ください。
            </p>
            <p className="text-[11px] text-white/40 leading-relaxed font-light">
              ※システムの正式な公開日は決まり次第、登録いただいたメールアドレス宛へお知らせいたします。<br/>
              ※お支払いや本登録は後日ご案内するメール内で行います。<br/>
              現在の登録で課金されることは一切ありませんのでご安心ください。
            </p>
            <p className="text-[11px] text-white/40 leading-relaxed font-light">
              ※ご登録をもって<Link href="/privacy" className="underline decoration-white/20 hover:text-white/60 transition-colors">プライバシーポリシー</Link>に同意したものとみなされます。<br/>
              不要なスパムはお送りいたしません。
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0A071A] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin" />
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
