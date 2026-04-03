import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm text-slate-100 placeholder:text-slate-500 " +
  "transition-[box-shadow,border-color,ring] duration-200 " +
  "focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/20";

/** GitHub：官方标志惯用单色（深色底上浅色呈现） */
function GithubMarkLight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Google「G」四色标志（#4285F4 / #34A853 / #FBBC05 / #EA4335） */
function GoogleLogoColored({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

/** 微信：品牌主色 #07C160 */
function WeChatLogoColored({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#07C160"
        d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-5.054 2.663-6.793 1.53-1.062 3.486-1.623 5.49-1.623.321 0 .637.016.951.043C19.502 4.96 14.51 2.188 8.691 2.188zm-2.47 5.672a.79.79 0 1 1 0-1.58.79.79 0 0 1 0 1.58zm4.935 0a.79.79 0 1 1 0-1.58.79.79 0 0 1 0 1.58z"
      />
      <path
        fill="#07C160"
        d="M23.994 14.527c0-3.365-3.191-6.099-7.122-6.099-3.93 0-7.122 2.734-7.122 6.099 0 3.364 3.192 6.098 7.122 6.098.869 0 1.705-.118 2.495-.334a.64.64 0 0 1 .524.077l1.587.926a.243.243 0 0 0 .126.039.22.22 0 0 0 .22-.22c0-.054-.02-.108-.039-.156l-.326-1.233a.49.49 0 0 1 .175-.553c1.532-1.03 2.405-2.524 2.405-4.075zM15.48 13.06a.64.64 0 1 1 0-1.28.64.64 0 0 1 0 1.28zm3.211 0a.64.64 0 1 1 0-1.28.64.64 0 0 1 0 1.28z"
      />
    </svg>
  );
}

const oauthBtnClass =
  "flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-200 transition duration-200 hover:border-white/20 hover:bg-white/10 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60";

export function LoginLanding() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* 全屏固定流光背景 */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url(/hero-tech-bg.png)",
          backgroundAttachment: "fixed",
        }}
        aria-hidden
      />
      {/* 深色渐变遮罩（保证可读 + 保留背景层次） */}
      <div
        className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-br from-[#020617]/90 via-[#0B1120]/80 to-[#020617]/90"
        aria-hidden
      />

      <nav
        className="pointer-events-auto fixed right-4 top-4 z-50 sm:right-6 sm:top-6"
        aria-label="页面导航"
      >
        <a
          href="#/dashboard"
          className="inline-flex items-center rounded-lg border border-white/10 bg-[#0B1120]/80 px-3 py-2 text-xs font-medium text-slate-200 shadow-lg shadow-black/25 backdrop-blur-md transition hover:border-cyan-400/35 hover:text-white"
        >
          工作台
        </a>
      </nav>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-10 px-4 py-12 sm:px-6 md:flex-row md:items-center md:gap-14 md:px-8 md:py-12 lg:items-stretch lg:gap-16 lg:py-14">
        {/* 左栏：去框化文案（<768px 隐藏以保证表单聚焦） */}
        <motion.div
          className="hidden min-w-0 flex-1 flex-col justify-center md:flex md:pr-4"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mx-auto flex w-full max-w-xl flex-col pl-20 md:mx-0 md:-mt-[5%] lg:max-w-[28rem] lg:pl-24">
            <span
              className="mb-8 inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border border-cyan-500/30 bg-cyan-500/20 px-3 py-1 text-xs font-medium tracking-widest text-cyan-300 ring-1 ring-cyan-400/30 shadow-[inset_0_1px_0_rgba(34,211,238,0.18),inset_0_0_20px_rgba(6,182,212,0.05)]"
            >
              AI FOR SECURITY
            </span>
            <h1 className="font-display mb-6 text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.15] tracking-tight text-white [filter:drop-shadow(0_4px_10px_rgba(0,0,0,0.5))_drop-shadow(0_0_12px_rgba(6,182,212,0.22))] md:text-[56px] md:leading-tight md:whitespace-nowrap">
              让威胁无所遁形
            </h1>
            <p className="max-w-xl space-y-1 text-pretty text-lg leading-[1.75] text-slate-300 drop-shadow-sm md:max-w-[min(100%,36rem)] md:text-[18px] md:leading-[1.8]">
              <span className="block">
                您的专属 AI 安全专家，深度分析威胁情报
              </span>
              <span className="block">一键生成专业咨询报告</span>
            </p>
            <div
              className="mt-7 h-0.5 w-[60px] shrink-0 bg-gradient-to-r from-cyan-400 to-transparent opacity-90"
              aria-hidden
            />
          </div>
        </motion.div>

        {/* 右栏：悬浮毛玻璃登录卡 */}
        <motion.div
          className="flex w-full flex-1 justify-center md:mx-0 md:max-w-md md:justify-end lg:max-w-none lg:flex-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="w-full max-w-full scroll-mt-24 rounded-2xl bg-gradient-to-br from-[rgba(0,240,255,0.5)] to-[rgba(37,99,235,0.5)] p-px shadow-[0_0_40px_-10px_rgba(6,182,212,0.3)] transition-shadow duration-300 ease-out hover:shadow-[0_0_56px_-6px_rgba(6,182,212,0.45)] md:max-w-md">
            <div
              id="login-workspace-card"
              className="h-full rounded-[calc(1rem-1px)] bg-[#0B1120]/80 p-6 backdrop-blur-xl md:p-8"
            >
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-white">
                  {mode === "login" ? "登录工作区" : "创建账号"}
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm leading-relaxed text-slate-400">
                  <Sparkles
                    className="h-4 w-4 shrink-0 text-cyan-400/80"
                    aria-hidden
                  />
                  <span>快捷登录，体验更流畅</span>
                </p>
              </div>
              <div className="relative flex w-fit shrink-0 rounded-lg bg-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    mode === "login"
                      ? "text-cyan-300"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {mode === "login" && (
                    <motion.span
                      layoutId="auth-mode-segment"
                      className="absolute inset-0 z-0 rounded-md bg-cyan-500/20"
                      transition={{
                        type: "tween",
                        duration: 0.2,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                  <span className="relative z-[1]">登录</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    mode === "register"
                      ? "text-cyan-300"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {mode === "register" && (
                    <motion.span
                      layoutId="auth-mode-segment"
                      className="absolute inset-0 z-0 rounded-md bg-cyan-500/20"
                      transition={{
                        type: "tween",
                        duration: 0.2,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                  <span className="relative z-[1]">注册</span>
                </button>
              </div>
            </div>

            <form className="space-y-4" onSubmit={onSubmit} noValidate>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500"
                >
                  电子邮件
                </label>
                <div className="group relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    className={`${inputBase} pl-4 pr-11`}
                    required
                  />
                  <Mail
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-slate-200"
                    aria-hidden
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-end justify-between gap-2">
                  <label
                    htmlFor="password"
                    className="block text-xs font-medium uppercase tracking-wider text-slate-500"
                  >
                    密码
                  </label>
                  {mode === "login" && (
                    <a
                      href="#"
                      className="text-xs text-slate-500 transition hover:text-cyan-400"
                    >
                      忘记密码？
                    </a>
                  )}
                </div>
                <div className="group relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    placeholder="••••••••"
                    className={`${inputBase} pl-4 pr-11`}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition-colors duration-200 hover:bg-white/5 hover:text-cyan-400 group-focus-within:text-slate-200"
                    aria-label={showPassword ? "隐藏密码" : "显示密码"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden />
                    )}
                  </button>
                </div>
              </div>

              {mode === "login" && (
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-slate-950/60 text-cyan-500 focus:ring-2 focus:ring-cyan-500"
                  />
                  <span>在此设备上记住我（共用电脑请勿勾选）</span>
                </label>
              )}

              {mode === "login" && (
                <p className="text-center text-xs text-slate-500">
                  新用户？
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className="ml-1 font-medium text-cyan-400 underline underline-offset-2 transition hover:text-cyan-300"
                  >
                    点击此处创建账户
                  </button>
                </p>
              )}

              <button
                type="submit"
                className="group relative mt-2 w-full overflow-hidden rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:scale-[1.01] hover:brightness-110 hover:shadow-lg hover:shadow-cyan-500/25"
              >
                <span className="relative z-10">
                  {mode === "login" ? "🔐 登录" : "✅ 创建账户"}
                </span>
                <span className="absolute inset-0 bg-white/10 opacity-0 transition duration-200 group-hover:opacity-100" />
              </button>
              <p className="text-center text-xs leading-relaxed text-slate-500">
                我已阅读并同意我们的
                <a
                  href="#"
                  className="mx-1 text-cyan-400 underline underline-offset-2 transition hover:text-cyan-300"
                >
                  服务条款
                </a>
                和
                <a
                  href="#"
                  className="mx-1 text-cyan-400 underline underline-offset-2 transition hover:text-cyan-300"
                >
                  隐私政策
                </a>
              </p>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center" aria-hidden>
                <div className="h-px w-full bg-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-wider text-slate-500">
                <span className="bg-[#0B1120] px-3">或</span>
              </div>
            </div>

            <div
              className="flex flex-col gap-2 lg:grid lg:grid-cols-3 lg:gap-3"
              role="group"
              aria-label="第三方账号登录"
            >
              <button type="button" className={oauthBtnClass} aria-label="使用 Google 登录">
                <GoogleLogoColored className="h-5 w-5 shrink-0" />
                <span className="truncate">Google</span>
              </button>
              <button type="button" className={oauthBtnClass} aria-label="使用微信登录">
                <WeChatLogoColored className="h-5 w-5 shrink-0" />
                <span className="truncate">微信</span>
              </button>
              <button type="button" className={oauthBtnClass} aria-label="使用 GitHub 登录">
                <GithubMarkLight className="h-5 w-5 shrink-0 text-slate-100" />
                <span className="truncate">GitHub</span>
              </button>
            </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
