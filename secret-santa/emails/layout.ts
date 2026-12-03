export const emailLayout = (title: string, body: string, cta?: { href: string; label: string }) => `<!doctype html>
<html lang="ru"><body style="margin:0;background:#5A1014;padding:32px 12px;font-family:Georgia,serif;">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#EFE3C8;border-radius:20px;border:2px solid #C9A04E;">
<tr><td style="padding:36px 32px;color:#5A1014;">
<p style="margin:0 0 8px;color:#C9A04E;font-size:14px;">Ъ · театральная студия · Тайный Санта</p>
<h1 style="margin:0 0 16px;font-size:28px;font-weight:600;">${title}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.6;">${body}</p>
${cta ? `<a href="${cta.href}" style="display:inline-block;background:#B5141B;color:#EFE3C8;padding:14px 28px;border-radius:999px;text-decoration:none;">${cta.label}</a>` : ""}
</td></tr></table></body></html>`;
