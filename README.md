# AA一下

一个面向聚餐、旅行和合租场景的轻量级 AA 分账助手。支持自由添加参与成员、按消费项目选择参与人，并自动计算每个人的应付金额和转账关系。

## 在线体验

https://yuanruoyou1221-droid.github.io/aa-yixia-split-bill/

## 核心功能

- 真实的首页、新建账单和继续编辑流程
- 不限制人数，可随时添加或调整参与成员
- 记录消费名称、金额、付款人和参与人
- 按项目参与情况自动分摊费用
- 支持按消费占比分摊服务费
- 自动汇总个人应付金额和转账建议
- 一键复制结算结果，方便发送给朋友
- 移动端优先设计，同时适配桌面浏览器

## 技术栈

- React 19
- Vite 6
- Phosphor Icons
- Node.js 原生测试工具
- GitHub Pages

## 本地运行

需要 Node.js 20 或更高版本。

```bash
git clone https://github.com/yuanruoyou1221-droid/aa-yixia-split-bill.git
cd aa-yixia-split-bill
npm install
npm run dev
```

## 构建与测试

```bash
npm test
npm run pages:build
```

构建产物会生成在 `dist/` 目录，可直接部署到 GitHub Pages 或其他静态托管平台。

## 项目结构

```text
src/App.jsx          页面、组件和交互流程
src/billing.js      分账与金额舍入逻辑
src/styles.css      移动端界面样式
tests/              核心分账逻辑测试
scripts/            GitHub Pages 与托管构建脚本
```

## 当前说明

这是一个纯前端版本，账单数据仅保存在当前页面状态中，刷新页面后会恢复示例数据。正式用于长期记账前，建议继续增加本地持久化、账单导入导出和多人协作能力。

## 后续计划

- 本地保存与历史账单管理
- 自定义付款人与多付款人场景
- 账单链接或二维码分享
- 数据导入、导出与备份
- 更完整的无障碍和多端体验

## 参与贡献

欢迎提交 Issue 反馈使用问题，也欢迎通过 Pull Request 改进功能、交互、测试和文档。

## 开源许可

本项目基于 [MIT License](./LICENSE) 开源。

