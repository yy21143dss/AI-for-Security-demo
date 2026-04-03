/** 供应链风险评估报告 — Markdown 源码（预览 / 纯文本 / 复制共用） */
export function getSecurityReportMarkdown(sessionId: string): string {
  const scanJson = `{
  "package": "foo-bar",
  "resolved": "1.2.3",
  "fixVersion": "1.2.6",
  "reachability": "direct",
  "registry": "npm.internal",
  "sha256": "a1b2c3d4e5f6…"
}`;

  return `# 高危依赖与缓解摘要

## 结论

**策略门控 · 影响面摘要**

在指定范围内检出 \`2\` 个与在野利用链相关的 \`传递依赖\`；构建出口 \`192.168.44.12\` 与节点 \`build-worker-03\` 已关联。建议优先升级至 \`fixVersion\` \`1.2.6\` 并临时收紧 \`出向连接策略\`。

## 漏洞清单

> CVE · CVSS · 暴露面 · 共 **2** 条发现

| 严重程度 | CVE | CVSS | 包坐标 / 说明 |
| --- | --- | --- | --- |
| <span class="report-sev report-sev--critical">CRITICAL</span> | CVE-2024-0001 | 8.1 | \`pkg:npm/foo-bar\`；\`10.0.4.12 → registry.internal\` |
| <span class="report-sev report-sev--high">HIGH</span> | CVE-2024-0142 | 6.5 | SSRF 放大；与默认反向代理配置叠加 |

## 风险等级分布

基于当前扫描样本的等级占比（示意）：

| 等级 | 数量 | 占比 |
| --- | --- | --- |
| Critical | 2 | 75% |
| High | 1 | 25% |
| Medium | 0 | 0% |
| Low | 0 | 0% |

## 详细分析

### CVE-2024-0001 — foo-bar 包传递依赖风险

该漏洞位于 \`pkg:npm/foo-bar@10.0.4.12\`，通过构建出口 \`192.168.44.12\` 与节点 \`build-worker-03\` 关联，存在被在野利用的风险。

- **影响范围：** 所有使用该包的微服务实例  
- **攻击路径：** 外部请求 → \`API Gateway\` → \`build-worker-03\` → \`foo-bar\` package  
- **修复建议：** 升级至 \`fixVersion=1.2.6\`，并临时收紧出向连接策略  

### CVE-2024-0142 — SSRF 放大风险

由于默认反向代理配置未限制内网访问，攻击者可通过构造特定 URL 触发 SSRF，进而访问内部服务。

- **影响范围：** 所有暴露于公网的代理服务  
- **攻击路径：** 恶意请求 → \`Proxy Server\` → \`Internal Service\`  
- **修复建议：** 修改 \`Nginx\`/\`Apache\` 配置，禁止访问 \`10.x.x.x\` 和 \`192.168.x.x\` 网段  

## 代码块 / 扫描工件

\`workspace/apps/web/scan-target.json\`

\`\`\`json
${scanJson}
\`\`\`

## 流水线日志

\`\`\`text
[INFO] scanner: resolving lockfile workspace/apps/web/pnpm-lock.yaml
[WARN] transitive match: foo-bar@1.2.3 <- dashboard-widgets@4.0.1
[ERROR] policy gate: BLOCK deploy until fixVersion=1.2.6
[INFO] egress_audit: 192.168.44.12 allowed_groups=[builders]
\`\`\`

## 附录

- [CVE-2024-0001 官方详情](#)（演示链接）  
- [SSRF 防护最佳实践](#)（演示链接）  
- 本报告符合 SOC2 Type II 合规要求（演示文案）  
- 扫描引擎版本：\`v2.4.1\` | 规则库更新：\`2025-09-08\`  

---

**报告会话：** SID#${sessionId}  
*以上内容由 AI 辅助生成，请以安全团队最终结论为准。*
`;
}

/** 零漏洞扫描结果 — 用于预览 / 复制 / PDF */
export function getZeroFindingsReportMarkdown(sessionId: string): string {
  return `# 依赖健康扫描报告

## 扫描结论

本次分析在指定范围内 **未发现已知高危漏洞**（Critical / High），依赖与暴露面规则未匹配到需立即处置的 CVE 条目。

## 建议

- 保持 \`lockfile\` 与 CI 扫描节奏，建议在合并前持续运行策略门控。  
- 关注中低风险项的例行复盘（本报告未展开）。  

---

**报告会话：** SID#${sessionId}  
*以上内容由 AI 辅助生成，请以安全团队最终结论为准。*
`;
}
